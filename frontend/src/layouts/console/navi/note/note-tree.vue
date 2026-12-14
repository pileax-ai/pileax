<template>
  <q-tree ref="tree"
          :nodes="noteTree"
          :class="{'empty': noteTree.length === 0}"
          icon="arrow_forward_ios"
          node-key="key"
          v-model:selected="selected"
          @update:selected="onSelected"
          no-connectors
          no-selection-unset>
    <template v-slot:default-header="prop">
      <section class="row justify-between items-center full-width note-item"
               :class="{'allow-drop': prop.node.allowDrop}"
               :data-scope="prop.node.data.scope"
               :draggable="prop.node.type === 'note'"
               @dragstart="onDragStart($event, prop.node)"
               @dragend="onDragEnd"
               @dragenter="onDragEnter($event, prop.node)"
               @dragleave="onDragLeave"
               @dragover="onDragOver($event, prop.node)"
               @drop="onDrop($event, prop.node)"
               @click.stop="onOpenNote(prop.node.data)">
        <section class="none-pointer-events note-title" v-if="prop.node.type === 'note'">
          <q-item>
            <q-item-section avatar>
              <o-icon :name="prop.node.icon || prop.node.data.icon || NoteDefaultIcon"
                      size="1.2rem" />
            </q-item-section>
            <q-item-section class="label">
              <q-item-label lines="1">
                {{prop.node.label}}
              </q-item-label>
            </q-item-section>
          </q-item>
        </section>
        <section class="none-pointer-events cursor-pointer note-title" v-else>
          <q-item v-if="prop.node.parent">
            <q-item-section class="text-tips" avatar>
              <q-icon :name="prop.node.icon" size="1.2rem" v-if="prop.node.icon" />
              <span v-else-if="prop.node.data.icon">{{prop.node.data.icon}}</span>
            </q-item-section>
            <q-item-section class="label">
              <q-item-label class="text-tips" lines="1">
                {{prop.node.label}}
              </q-item-label>
            </q-item-section>
          </q-item>
          <q-btn icon="add"
                 class="bg-dark full-width text-bold"
                 @click="addNote({ scope: scope === 'team' ? 2 : 1 })"
                 flat v-else>
            {{ $t('note.add') }}
          </q-btn>
        </section>
      </section>

      <!--Actions-->
      <section class="row justify-end text-tips actions" v-if="prop.node.type==='note'">
        <q-btn icon="add" class="action" flat
               @click.stop="addNote({ parent: prop.node.key, scope: prop.node.data.scope || 1 })"
               v-permission="['owner', 'admin', 'editor']" />
        <o-menu-btn icon="more_horiz" class="action"
                    min-width="280px"
                    :actions="noteCommands(prop.node.data)"
                    @action="onCommand($event, prop.node.data as Indexable)"
                    @click.stop="() => {}"
                    flat icon-only>
          <template #menu>
            <q-separator class="bg-accent" />
            <o-common-item icon="schedule" class="text-tips"
                           :label="timeMulti(prop.node.data.updateTime).timestamp" />
          </template>
        </o-menu-btn>
      </section>
    </template>
  </q-tree>
</template>

<script setup lang="ts">
import {computed, ref, watch} from 'vue'
import { timeMulti } from 'core/utils/format'
import { NoteDefaultIcon } from 'core/constants/constant'
import OContextMenu from 'core/components/menu/OContextMenu.vue'
import useNavi from 'src/hooks/useNavi'
import useNote from 'src/hooks/useNote'
import useCommon from 'core/hooks/useCommon'
import useShortcut from 'core/hooks/useShortcut'
import OMenuBtn from 'core/components/menu/OMenuBtn.vue'

const props = defineProps({
  scope: {
    type: String,
    default: 'personal' // favorite, personal, team
  },
})

const { t, confirm } = useCommon()
const { nativeShortcut } = useShortcut()
const { currentMenu } = useNavi()
const {
  notes,
  pageyNotes,
  currentNote,
  addNote,
  openNote,
  beforeDeleteNote,
  buildNoteTree,
  buildFavoriteTree,
  setParent,
  toggleFavorite,
  duplicateNote,
  newTab,
  newWindow,
  canEdit,
  canAdmin
} = useNote()
const draggingNode = ref<Indexable>({})
const selected = ref('')

const noteTree = computed(() => {
  switch (props.scope) {
    case 'personal': {
      const personalNotes = pageyNotes.value.filter(item => item.scope === 1)
      return buildNoteTree(personalNotes, null, true)
    }
    case 'team': {
      const teamNotes = pageyNotes.value.filter(item => item.scope === 2)
      return buildNoteTree(teamNotes, null, true)
    }
    case 'favorite':
      return buildFavoriteTree(notes.value,  true)
    default:
      return buildNoteTree(pageyNotes.value, null, true)
  }
})

function noteCommands(note: Indexable) {
  return [
    {
      label: note.favorite === 1 ? t('note.favoriteRemove'): t('note.favoriteAdd'),
      value: 'favorite',
      icon: note.favorite === 1 ? 'star' : 'star_outline',
    },
    {
      label: t('note.duplicate'),
      value: 'duplicate',
      icon: 'copy_all',
      separator: canEdit(note),
      hidden: !canEdit(note)
    },
    // {
    //   label: t('note.moveTo'),
    //   value: 'moveTo',
    //   icon: 'keyboard_return',
    //   iconClass: 'rotate-180',
    //   sideLabel: nativeShortcut('mod + shift + P')
    // },
    {
      label: t('delete'),
      value: 'delete',
      icon: 'delete_outline',
      class: 'text-red',
      hidden: !canAdmin(note)
    },
    {
      label: t('note.newTab'),
      value: 'newTab',
      icon: 'open_in_new',
      // sideLabel: '⌘⇧',
      separator: true
    },
    {
      label: t('note.newWindow'),
      value: 'newWindow',
      icon: 'open_in_browser'
    },
  ]
}

function onCommand (command: Indexable, data: Indexable) {
  switch (command.value) {
    case 'duplicate':
      duplicateNote(data)
      break
    case 'favorite':
      toggleFavorite(data)
      break
    case 'delete':
      beforeDeleteNote(data)
      break
    case 'newTab':
      newTab(data)
      break
    case 'newWindow':
      newWindow(data)
      break
  }
}

function onSelected(key: string) {
  const note = notes.value.find((item) => item.id === key)
  if (note) {
    onOpenNote(note)
  }
}

function onOpenNote (note: Indexable) {
  const id = note.id
  if (id) {
    selected.value = id
    openNote(note)
  }
}

function onDragStart (e: DragEvent, node: Indexable) {
  const target = e.target as HTMLElement
  const data = node.data
  data.contentType = 'note'
  e.dataTransfer?.setData('text', JSON.stringify(data))
  // e.dataTransfer?.dropEffect = 'move';
  target.classList.add('dragging')
  draggingNode.value = node
}

function onDragEnd (e: DragEvent) {
  const target = e.target as HTMLElement
  target.classList.remove('dragging')
  draggingNode.value = {}
}

function onDragEnter (e: DragEvent, node: Indexable) {
  const target = e.target as HTMLElement
  const sameScope = draggingNode.value.data.scope === node.data.scope
  if (target.classList.contains('allow-drop') && sameScope) {
    e.preventDefault()
    target.classList.add('drag-enter')
  }
}

function onDragLeave (e: DragEvent) {
  const target = e.target as HTMLElement
  if (target.classList.contains('allow-drop')) {
    target.classList.remove('drag-enter')
  }
}

function onDragOver (e: DragEvent, node: Indexable) {
  const target = e.target as HTMLElement
  const sameScope = draggingNode.value.data.scope === node.data.scope
  if (target.classList.contains('allow-drop') && sameScope) {
    e.preventDefault()
  }
}

function onDrop (e: DragEvent, node: Indexable) {
  e.preventDefault()
  const data = JSON.parse(e.dataTransfer?.getData('text') || '{}')
  if (data.contentType === 'note') {
    const note = node.data

    // Save scope
    if (data.scope !== note.scope) {
      return
    }

    // console.log('drop', data.id, note.id)
    if ((data.id !== note.id) && (data.parent !== note.id)) {
      setParent(data.id, note.id)
    }
  }

  const target = e.target as HTMLElement
  e.dataTransfer?.clearData()
  target.classList.remove('drag-enter')
}

watch(() => currentMenu.value, (newValue) => {
  selected.value = newValue.id
})

</script>

<style lang="scss">
.note-list {
  .note-tree-panel {
    .q-tree {
      .drag-enter {
        background: rgba(blue, 0.3);
        border-radius: 4px;
      }
      .allow-drop .none-pointer-events {
        pointer-events: none;
      }

      .note-item {
        height: 30px;
        padding: 0 4px;
        border-radius: 4px;

        &.dragging {
          background: var(--q-dark) !important;
          border-radius: 4px;
          & + .actions {
            display: none;
          }
        }
      }

      .actions {
        position: absolute;
        right: 0;
        width: 56px;
        padding-right: 4px;
        border-radius: 4px;
      }
      .q-tree__node {
        padding: 0;

        .q-focus-helper {
          border-radius: 4px;
          transition: none;
        }
      }
      .q-tree__node--selected {
        &:hover {
          .q-focus-helper {
            background: transparent;
          }
          .q-btn .q-focus-helper {
            background: rgba(#000000, 0.5);
          }
        }
        &::after {
          content: "";
          width: 100%;
          height: 100%;
          position: absolute;
          left: 0;
          top: 0;
          background-color: #000000;
          opacity: 0.08;
          border-radius: 4px;
          z-index: -1;
        }

        .q-tree__node-header-content {
          color: var(--q-primary);
        }
      }

      .q-tree__node-header {
        height: 30px;
        padding: 0;
        margin: 2px 8px 0 8px;
        border-radius: 2px;
        &:hover {
          border-radius: 2px;
          .actions {
            visibility: visible;
          }
          .action {
            visibility: visible;
          }
        }

        .q-tree__arrow {
          font-size: 10px;
          width: 18px;
          height: 24px;
          margin-right: 0;
        }

        .q-tree__arrow:hover {
          //background: rgba(#000000, 0.05);
          //border-radius: 2px;
        }
      }
    }

    .q-tree > .q-tree__node {
      padding: 0;
    }
    .q-tree > .q-tree__node > .q-tree__node-header {
      border-radius: 0;
    }

    .note-title {
      width: 100%;

      .q-item {
        padding: 0;
        min-height: unset;
        .q-item__section--avatar {
          min-width: unset;
          padding-right: 4px;
        }
      }

      .q-btn {
        min-height: 30px;
        padding: 0;
      }
    }

    // TODO: :-(
    .q-tree {
      .q-tree__children {
        padding-left: 0;
        .q-tree__node-header {
          padding-left: 16px; // 1
        }

        .q-tree__children {
          .q-tree__node-header {
            padding-left: 32px; // 2
          }
          .q-tree__children {
            .q-tree__node-header {
              padding-left: 48px; // 3
            }
            .q-tree__children {
              .q-tree__node-header {
                padding-left: 64px; // 4
              }
              .q-tree__children {
                .q-tree__node-header {
                  padding-left: 80px; // 5
                }
                .q-tree__children {
                  .q-tree__node-header {
                    padding-left: 96px; // 6
                  }
                  .q-tree__children {
                    .q-tree__node-header {
                      padding-left: 112px; // 7
                    }
                    .q-tree__children {
                      .q-tree__node-header {
                        padding-left: 128px; // 8
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
}

.body--dark {
  .note-tree-panel {
    .q-tree {
      .q-tree__node--selected {
        &:after {
          background: #ffffff;
        }
      }
    }
  }
}
</style>
