<template>
  <section class="note-list fit" :style="`max-width: ${maxWidth}px`">
    <q-expansion-item class="panel favorite"
                      header-class="panel-header text-tips"
                      default-opened>
      <template #header>
        <div class="row items-center">
          {{ $t('favorite') }}
        </div>
        <div class="row items-center panel-actions">
          <o-menu-btn icon="more_horiz" class="action"
                      min-width="200px"
                      :actions="panelCommands"
                      @action="onCommand"
                      @click.stop="() => {}"
                      flat icon-only />
        </div>
      </template>

      <section class="note-tree-panel">
        <note-tree scope="favorite" />
      </section>
    </q-expansion-item>

    <q-expansion-item class="panel"
                      header-class="panel-header text-tips"
                      default-opened>
      <template #header>
        <div class="row items-center">
          {{ $t('workspace.types.personal') }}
        </div>
        <div class="row items-center panel-actions">
          <q-btn icon="search" class="action" flat
                 @click.stop="onSearch">
            <o-tooltip :message="$t('note.search')" :caption="nativeShortcut('mod + P')" />
          </q-btn>
          <q-btn icon="add" class="action" flat
                 @click.stop="addNote({ scope: 1 })">
            <o-tooltip :message="$t('note.add')" />
          </q-btn>
        </div>
      </template>

      <section class="note-tree-panel">
        <note-tree scope="personal" />
      </section>
    </q-expansion-item>

    <q-expansion-item class="panel"
                      header-class="panel-header text-tips"
                      default-opened v-if="workspace.type === 'team'">
      <template #header>
        <div class="row items-center">
          {{ $t('workspace.types.team') }}
        </div>
        <div class="row items-center panel-actions">
          <q-btn icon="add" class="action" flat
                 @click.stop="addNote({ scope: 2 })"
                 v-permission="['owner', 'admin', 'editor']">
            <o-tooltip :message="$t('note.add')" />
          </q-btn>
        </div>
      </template>

      <section class="note-tree-panel">
        <note-tree scope="team" />
      </section>
    </q-expansion-item>

    <q-expansion-item class="panel"
                      header-class="panel-header text-tips"
                      default-opened>
      <template #header>
        <div class="row items-center">
          {{ $t('more') }}
        </div>
        <div class="row items-center panel-actions">
          <o-menu-btn icon="more_horiz" class="action"
                      min-width="200px"
                      :actions="panelCommands"
                      @action="onCommand"
                      @click.stop="() => {}"
                      flat icon-only />
        </div>
      </template>

      <template v-for="(item, index) in noteMenus.children" :key="index">
        <o-navi-item :item="item"
                     class="data-item"
                     :class="{'active': isActive(item)}"
                     show-item-icon />
      </template>
    </q-expansion-item>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeMount, ref } from 'vue'
import type { MenuItem } from 'core/types/menu'
import useCommon from 'core/hooks/useCommon'
import useDialog from 'core/hooks/useDialog'
import useShortcut from 'core/hooks/useShortcut'
import useNavi from 'src/hooks/useNavi'
import useNote from 'src/hooks/useNote'
import useWorkspace from 'src/hooks/useWorkspace'

import NoteTree from './note-tree.vue'
import OContextMenu from 'core/components/menu/OContextMenu.vue'
import ONaviItem from 'core/components/navi/ONaviItem.vue'

import { defaultConsoleMenus } from 'src/app/default-menu'
import OMenuBtn from 'core/components/menu/OMenuBtn.vue'

defineProps({
  maxWidth: {
    type: Number,
    default: 300
  },
})

const { t } = useCommon()
const { openDialog } = useDialog()
const { nativeShortcut } = useShortcut()
const { isActive } = useNavi()
const { noteStore, addNote, } = useNote()
const { workspace } = useWorkspace()

const favoriteTop = ref(true)

const noteMenus = computed<MenuItem>(() => {
  return defaultConsoleMenus.find(item => item.id === 'note-group') || {} as MenuItem
})

const panelCommands = computed(() => {
  return [
    {
      label: t('moveUp'),
      value: 'moveUp',
      icon: 'north',
      clickable: !favoriteTop.value,
      class: favoriteTop.value ? 'text-tips' : ''
    },
    {
      label: t('moveDown'),
      value: 'moveDown',
      icon: 'south',
      clickable: favoriteTop.value,
      class: !favoriteTop.value ? 'text-tips' : ''
    },
  ]
})

function onCommand (command: Indexable) {
  switch (command.value) {
    case 'moveUp':
      favoriteTop.value = true
      break
    case 'moveDown':
      favoriteTop.value = false
      break
  }
  noteStore.value.setFavoriteTop(favoriteTop.value)
}

function onSearch () {
  openDialog({
    type: 'note-search'
  })
}

onBeforeMount(() => {
  favoriteTop.value = noteStore.value.favoriteTop
})

</script>

<style lang="scss">
.note-list {
  display: flex;
  flex-direction: column;

  .panel {
    order: 0;

    &:not(:first-child) {
      margin-top: 2px;
    }

    &.top {
      order: 0;
    }
    &.bottom {
      order: 2;
    }

    &.favorite {
      &:has(.empty) {
        display: none;
      }
    }

    .q-item {
      padding: 0 4px;
      min-height: 30px;
      border-radius: 4px;

      &.o-navi-item {
        padding: 0 4px;
        margin: 2px 8px;
      }

      &.panel-header {
        margin: 0 4px;

        .q-item__section--side {
          .q-icon {
            font-size: 1.2rem;
          }
        }

        &:hover {
          .panel-actions .action {
            visibility: visible;
          }
        }
      }
    }

    .q-expansion-item__content {
      padding: 1px 0;
      .q-item {
        .q-avatar {
          font-size: 2rem !important;
        }
      }
    }

    .panel-actions {
      position: absolute;
      right: 8px;
      height: 100%;
    }
  }

  .action {
    visibility: hidden;
    min-width: 24px;
    min-height: 24px;
    padding: 0;

    &.menu-shown {
      visibility: visible !important;
    }

    .q-icon {
      font-size: 20px;
    }
  }

  .note-tree-panel {
  }
}
</style>
