<template>
  <section ref="notePage"
           class="pi-note inside"
           :class="`role-${currentNote?.role}`"
           :style="`--note-font: ${font}; --note-font-size: ${ styles.smallText ? '85%' : '100%' }`">
    <q-scroll-area class="o-scroll-wrapper" @scroll="onScroll">
      <section class="layout" :class="[pageView, currentNote.role]">
        <note-cover :note-hook="useRowNote" :key="currentNote.id"
                    class="layout-full col-12" @cover="setCover($event)">
        </note-cover>

        <section class="layout-content note-meta"
                :class="`${pageView} ${currentNote.cover && currentNote.icon ? 'with-cover' : ''}`">
          <section class="note-meta-wrapper">
            <div class="note-icon text-readable" v-if="currentNote.icon">
              <o-icon :name="currentNote.icon" />
              <o-general-icon-menu anchor="bottom left"
                                   self="top left"
                                   :offset="[0, 8]"
                                   @select="updateIcon"
                                   v-if="editable" />
            </div>
          </section>
          <section class="text-readable note-meta-wrapper note-meta-actions" v-if="editable">
            <q-btn icon="sentiment_satisfied_alt"
                   :label="$t('note.addIcon')"
                   flat
                   @click="addIcon(true)"
                   v-if="!currentNote.icon" />
            <q-btn icon="image"
                   :label="$t('note.cover.add')"
                   flat
                   @click="setCover('random')"
                   v-if="!currentNote.cover" />
          </section>

          <section class="row items-center note-title">
            <div class="col-auto note-icon" v-if="currentNote.icon">
              <o-icon :name="currentNote.icon" />
              <o-general-icon-menu anchor="bottom left"
                                   self="top left"
                                   :offset="[0, 8]"
                                   @select="updateIcon"
                                   v-if="editable" />
            </div>
            <q-input ref="title"
                     :model-value="currentNote.title"
                     debounce="100"
                     :placeholder="$t('data.database.newPage')"
                     class=""
                     borderless
                     :readonly="!editable"
                     @update:modelValue="setTitle"
                     @keyup.enter="onTitleEnter" />
          </section>
        </section>

        <note-properties :note-id="noteId"
                         :data-source-id="dataSourceId"
                         :note-hook="useRowNote"
                         :note-collab-hook="useRowNoteCollab"
                         class="layout-content note-properties"
                         @property-changed="emit('propertyChanged', $event)"
                         @property-values="setProperties($event)" />

        <YiiEditor ref="yiiEditor"
                   class="layout-content"
                   :class="{ 'auto-numbering': styles.autoNumbering }"
                   v-bind="options"
                   :key="editorKey"
                   @create="onCreate"
                   v-if="!collab.collabEnabled || collab.collabReady" />

        <row-note-guide class="layout-content"
                        :editor="editor"
                        @template="onCreateFromTemplate($event, currentNote.title)"
                        v-if="editor?.isEmpty && role === 'data_row'" />

        <aside class="layout-right">
          <div class="sticky-top">
            <o-doc-toc ref="tocRef"
                       :editor="yiiEditor?.editor"
                       :max-level="3"
                       v-show="styles.toc" />
          </div>
        </aside>
      </section>
    </q-scroll-area>
  </section>
</template>

<script setup lang="ts">
import { QInput } from 'quasar'
import { useRoute } from 'vue-router'
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue'
import { Editor } from '@tiptap/core'
import {
  YiiEditor,
  ODocToc,
  OStarterKit,
  OAiBlock,
  OUploadManager,
  DefaultBlockMenuOptions,
  type SideMenuAddType,
} from '@yiitap/vue'
import 'katex/dist/katex.min.css'
import ONotePage from 'components/page/ONotePage.vue'
import OGeneralIconMenu from 'components/icon/OGeneralIconMenu.vue'
import NoteCover from 'components/note/NoteCover.vue'
import NoteProperties from 'components/database/properties/index.vue'
import RowNoteGuide from 'components/database/o-row-note/RowNoteGuide.vue'

import useSetting from 'core/hooks/useSetting'
import useApi from 'src/hooks/useApi'
import useNoteAi from 'src/hooks/useNoteAi'
import useRowNote from 'src/hooks/useRowNote'
import useRowNoteCollab from 'src/hooks/useRowNoteCollab'
import useAccount from 'src/hooks/useAccount'
import type { Note } from 'src/types/note'
import { router } from 'src/router'
import { colorById } from 'core/utils/misc'
import { getFonts, sanitizeContent } from 'src/utils/note'
import { getDeviceId } from 'src/utils/auth'
import { fileService } from 'src/api/service/remote'
import { ODatabaseBlock } from 'components/editor/extensions'

const props = defineProps({
  id: {
    type: String,
    default: ''
  },
  role: {
    type: String,
    default: 'data_row'
  },
  templateId: {
    type: String,
    default: ''
  },
  targetId: {
    type: String,
    required: true
  },
  targetScope: {
    type: String,
    required: true
  },
  dataSourceId: {
    type: String,
    required: true
  },
})

const emit = defineEmits(['created', 'propertyChanged'])

const route = useRoute()
const { darkMode, locale } = useSetting()
const { account } = useAccount()
const { getFileUrl } = useApi()
const { aiOptions, initNoteAi } = useNoteAi()
const {
  noteStore,
  currentNote,
  noteService,
  createFromTemplate,
  saveNote,
  saveNoteRemote,
  setCurrentNote,
  canEdit,
} = useRowNote()
const {
  noteId,
  collab,
  initCollab,
  addIcon,
  updateIcon,
  setCover,
  setTitle,
  setProperties,
  throttleUpdateTime,
} = useRowNoteCollab()

const titleRef = useTemplateRef<QInput>('title')
const notePage = ref<InstanceType<typeof ONotePage>>()
const yiiEditor = ref<InstanceType<typeof YiiEditor>>()
const tocRef = ref<InstanceType<typeof ODocToc>>()
const parent = ref('')
const source = ref('')
const scope = ref('1')
const loading = ref(false)
const loaded = ref(false)
const editorReady = ref(false)
const editable = ref(true)
const headingCollapsible = ref(false)
const localeAlt = ref(locale.value.toLowerCase())

const options = computed(() => {
  const extensions = [
    OStarterKit.configure(),
    OAiBlock.configure(aiOptions.value),
    ODatabaseBlock.configure({
      targetId: props.id,
      targetRole: props.role,
    }),
    OUploadManager.configure({
      onUpload: onUpload,
    }),
    {
      name: 'OCollapsibleHeading',
      configure: {
        enabled: () => headingCollapsible.value,
      },
    },
    'InlineMath',
    'Markdown',
    'OAudio',
    'OBlockMath',
    'OColon',
    'OColorHighlighter',
    'ODetails',
    'OEmbed',
    'OImage',
    'OMultiColumn',
    'OShortcut',
    'OToggleBlock',
    'OVideo',
  ] as any
  if (collab.value.collabReady) {
    extensions.push(
      {
        name: 'Collaboration',
        configure: {
          document: collab.value.ydoc,
        },
      },
      {
        name: 'CollaborationCaret',
        configure: {
          provider: collab.value.hpProvider,
          user: {
            name: account.value.name,
            color: colorById(account.value.id + getDeviceId()) || '#f783ac',
          },
        },
      }
    )
  }

  return {
    editable: editable.value,
    aiOptions: aiOptions.value,
    locale: localeAlt.value,
    darkMode: darkMode.value,
    collaboration: collab.value.collabEnabled,
    showBubbleMenu: true,
    sideMenu: {
      show: true,
      add: 'empty' as SideMenuAddType,
      addMenuOptions: {
        ...DefaultBlockMenuOptions,
        modelViewer: false,
      },
    },
    collapsible: headingCollapsible.value,
    pageView: pageView.value,
    collab: {
      enabled: collab.value.collabEnabled,
    },
    extensions: extensions
  }
})

const editor = computed(() => {
  return yiiEditor.value?.editor
})

const markdown = computed(() => {
  return editor.value?.markdown
})

const editorKey = computed(() => {
  return collab.value.collabEnabled
    ? `collab-${collab.value.ydocId}`
    : `normal-${noteId.value}`
})

const pageView = computed(() => {
  return styles.value.fullWidth ? 'full' : 'page'
})

const styles: Indexable = computed(() => {
  return currentNote.value.styles || {
    font: 'default',
    smallText: false,
    fullWidth: false,
    toc: true,
    headingCollapsible: false,
  }
})
const font = computed(() => getFonts(styles.value.font))

function onUpload(file: File, type: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const ref = {
      refId: noteId.value,
      refType: 'note'
    }
    fileService.upload(file, ref).then(res => {
      resolve(getFileUrl(res.url))
    }).catch(err => {
      reject(new Error('Failed to upload'))
    })
  })
}

function onCreate() {
  editorReady.value = true
  editor.value?.on('update', onUpdate)
  collab.value.editor = editor.value

  if (!currentNote.value.title) {
    titleRef.value?.focus()
  }
}

function onUpdate({ editor }: { editor: Editor }) {
  // Only update when editor is ready
  if (!editorReady.value) return

  // When editor is loading content, NO need to update.
  if (loading.value) {
    loading.value = false
  } else {
    updateNote()
  }

  // Loading chat note
  if (!loaded.value && collab.value.collabReady) {
    loadingChatNodeCollab()
  }

  loaded.value = true
}

function onScroll() {
  const event: Event | undefined = undefined
  tocRef.value?.onScroll(event as any)
}

function onTitleEnter() {
  editor.value?.commands.focus('start')
}

function updateEditor() {
  headingCollapsible.value = styles.value.headingCollapsible
  editor.value?.view.dispatch(editor.value?.state.tr)
}

function updateNote() {
  // Update only when collab is disabled
  if (!collab.value.collabEnabled) {
    throttleUpdateTime()
    const noteJson = editor.value!.getJSON()
    saveNote({
      id: noteId.value,
      content: noteJson,
      contentMarkdown: markdown.value?.serialize(noteJson),
      contentCover: getContentCover()
    }, true)
  }
}

function getContentCover() {
  let cover = currentNote.value.cover
  const firstImage = editor.value!.$node('image')
  if (firstImage) {
    cover = firstImage.node.attrs.src
  }

  return cover
}

async function getAndLoadNote() {
  loading.value = true
  loaded.value = false
  noteService.get(noteId.value).then((note: any) => {
    loading.value = false
    loadingNote(note as Note)
  }).catch((err) => {
    if (err.response.status === 404) {
      createNote()
    }
  })
}

async function createNote() {
  if (props.templateId) {
    onCreateFromTemplate(props.templateId)
  } else {
    const docNode = { type: 'doc', content: [] } as Indexable
    let emitUpdate = false
    let title = ''
    if (source.value === 'chat') {
      loading.value = false
      emitUpdate = true
      title = noteStore.value.chatToNote.message
      loadingChatNote(docNode)
    }
    saveNoteRemote({
      id: noteId.value,
      parent: parent.value || '',
      scope: scope.value || '1',
      title: title,
      content: docNode,
      type: 'inline',
      role: props.role,
      dataSourceId: props.dataSourceId,
    }).then(note => {
      loadNote(note as Note, docNode, 'none', emitUpdate)

      titleRef.value?.focus()
      emit('created', note)
    }).finally(() => {
      loading.value = false
    })
  }
}

function onCreateFromTemplate(templateId: string, title = '') {
  createFromTemplate({
    id: noteId.value,
    parent: parent.value || '',
    scope: scope.value || '1',
    title: title,
    type: 'inline',
    role: props.role,
    dataSourceId: props.dataSourceId,
    styles: {
      templateId
    }
  }).then(note => {
    loadNote(note as Note, note.content, 'none', false)

    titleRef.value?.focus()
    emit('created', note)
  }).finally(() => {
    loading.value = false
  })
}

function loadingNote(note: Note) {
  parent.value = note.parent
  const docNode = note.content
  let focusPosition = 'none'
  let emitUpdate = false
  if (source.value ===  'chat') {
    if (docNode.type === 'doc') {
      focusPosition = 'end'
      emitUpdate = true
      loadingChatNote(docNode)
    }
  }
  loadNote(note, docNode, focusPosition, emitUpdate)
}

/**
 * Used in no collab
 * @param docNode
 */
function loadingChatNote(docNode: Indexable) {
  if (!collab.value.collabEnabled) return

  if (markdown.value && noteStore.value.chatToNote.content) {
    const contentNodes = markdown.value?.parse(noteStore.value.chatToNote.content)
    if (Array.isArray(contentNodes)) {
      docNode.content.push(...contentNodes)
    } else {
      docNode.content.push(contentNodes)
    }

    // Reset after consuming
    noteStore.value.resetChatToNote()
  } else {
    console.debug('Markdown parser is not ready')
  }
}

function loadingChatNodeCollab() {
  if (markdown.value && noteStore.value.chatToNote.content) {
    editor.value?.commands.focus('end')
    setTimeout(() => {
      const content = noteStore.value.chatToNote.content
      insertContent(content)

      // Reset after consuming
      noteStore.value.resetChatToNote()
    }, 10)
  }
}

function loadNote(note: Note, docNode: Indexable, focus: string,
                  emitUpdate = false) {
  console.debug('Collab', collab.value.collabEnabled)
  if (collab.value.collabEnabled) {
    initCollab()
  } else {
    setContent(docNode, emitUpdate, focus)
  }

  setCurrentNote(note, true, false, false)
  updateEditor()
  editable.value = canEdit(note)
  router.replace({ ...route, query: {} })
}

function setContent (docNode: Indexable, emitUpdate = false, focus = 'start') {
  editor.value?.commands.setContent(docNode, { emitUpdate })

  if (focus !== 'none') {
    editor.value?.commands.focus(focus as 'start')
  }
}

const insertContent = (value: string) => {
  try {
    const json = markdown.value?.parse(value)
    if (json?.content) {
      editor.value?.commands.insertContent(sanitizeContent(json))
    }
  } catch (err) {
    console.error(err)
  }
}

const openNote = () => {
  if (props.id) {
    noteId.value = props.id
    parent.value = props.targetId
    scope.value = props.targetScope

    getAndLoadNote()
    initNoteAi(noteId.value)
  }
}

watch(locale, (newValue) => {
  localeAlt.value = newValue.toLowerCase()
})

watch(() => styles.value.headingCollapsible, (newValue) => {
  updateEditor()
})

watch(() => props.id, (newValue) => {
  openNote()
})

onMounted(() => {
  openNote()
})
</script>
