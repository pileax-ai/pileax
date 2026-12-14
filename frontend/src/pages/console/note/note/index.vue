<template>
  <o-note-page ref="notePage"
               class="page-note pi-note"
               :class="`role-${currentNote?.role}`"
               :style="`--note-font: ${font}; --note-font-size: ${ styles.smallText ? '85%' : '100%' }`">
    <nav class="row items-center justify-between text-readable note-nav">
      <div class="row items-center">
        <note-breadcrumbs :id="noteId" />

        <div class="row items-center tag text-orange" v-if="!editable">
          <q-icon name="o_lock" class="q-mr-xs" /> {{ $t('readonly') }}
        </div>
      </div>
      <note-actions :note-hook="useNote"
                    :key="currentNote.id"
                    :ydoc="collab.ydoc!"
                    @action="onAction"
                    @restore="onRestore"
                    split />
    </nav>

    <q-scroll-area class="o-scroll-wrapper" @scroll="onScroll">
      <section class="layout" :class="[pageView, currentNote.role]">
        <note-cover :note-hook="useNote" :key="currentNote.id"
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
          <section class="text-readable note-meta-wrapper note-meta-actions"
                   v-if="editable">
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
                     :placeholder="currentNote.role === 'database'
                       ? $t('data.database.new')
                       : $t('title')"
                     class="col"
                     borderless dense
                     :readonly="!editable"
                     @update:modelValue="onSetTitle"
                     @keyup.enter="onTitleEnter" />
          </section>
        </section>

        <note-properties :note-id="noteId"
                         :data-source-id="currentNote.dataSourceId"
                         :note-hook="useNote"
                         :note-collab-hook="useNoteCollab"
                         class="layout-content note-properties"
                         v-if="currentNote.dataSourceId" />

        <YiiEditor ref="yiiEditor"
                   class="layout-content"
                   :class="{ 'auto-numbering': styles.autoNumbering }"
                   v-bind="options"
                   :key="editorKey"
                   @create="onCreate"
                   v-if="openNoteId && (!collab.collabEnabled || collab.collabReady)" />

        <note-guide class="layout-content"
                    :editor="editor"
                    @role="setRole($event)"
                    v-if="editor && !currentNote.contentMarkdown" />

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
  </o-note-page>
</template>

<script setup lang="ts">
import { QInput, debounce } from 'quasar'
import { useRoute } from 'vue-router'
import { computed, nextTick, onActivated, provide, ref, useTemplateRef, watch } from 'vue'
import { Editor } from '@tiptap/core'
import {
  YiiEditor,
  ODocToc,
  OStarterKit,
  OAiBlock,
  OEncryptionKit,
  OUploadManager,
  DefaultBlockMenuOptions,
  type SideMenuAddType,
} from '@yiitap/vue'
import { ODatabaseBlock } from 'components/editor/extensions'
import 'katex/dist/katex.min.css'

import useCommon from 'core/hooks/useCommon'
import useSetting from 'core/hooks/useSetting'
import useApi from 'src/hooks/useApi'
import useNote from 'src/hooks/useNote'
import useNoteAi from 'src/hooks/useNoteAi'
import useNoteCollab from 'src/hooks/useNoteCollab'
import useAccount from 'src/hooks/useAccount'
import type { Note } from 'src/types/note'
import ONotePage from 'components/page/ONotePage.vue'
import OGeneralIconMenu from 'components/icon/OGeneralIconMenu.vue'
import NoteBreadcrumbs from 'components/note/NoteBreadcrumbs.vue'
import NoteActions from 'components/note/NoteActions.vue'
import NoteCover from 'components/note/NoteCover.vue'
import NoteGuide from 'components/note/NoteGuide.vue'
import NoteProperties from 'components/database/properties/index.vue'
import { router } from 'src/router'
import { colorById } from 'core/utils/misc'
import { sanitizeContent } from 'src/utils/note'
import { getDeviceId } from 'src/utils/auth'
import { fileService, dataSourceService } from 'src/api/service/remote'

const route = useRoute()
const { showDialog } = useCommon()
const { darkMode, locale } = useSetting()
const { account } = useAccount()
const { getFileUrl } = useApi()
const {
  noteStore,
  currentNote,
  noteService,
  saveNote,
  saveNoteRemote,
  setCurrentNote,
  canEdit
} = useNote()
const { aiOptions, initNoteAi } = useNoteAi()
const {
  noteId,
  collab,
  initCollab,
  restoreVersion,
  addIcon,
  updateIcon,
  setCover,
  setTitle,
  setRole,
  throttleUpdateTime,
} = useNoteCollab()

const titleRef = useTemplateRef<QInput>('title')
const notePage = ref<InstanceType<typeof ONotePage>>()
const yiiEditor = ref<InstanceType<typeof YiiEditor>>()
const tocRef = ref<InstanceType<typeof ODocToc>>()
const openNoteId = ref('')
const parent = ref('')
const source = ref('')
const scope = ref('1')
const role = ref('note')
const dataSourceId = ref('')
const loading = ref(false)
const loaded = ref(false)
const editorReady = ref(false)
const editable = ref(true)
const headingCollapsible = ref(false)
const localeAlt = ref(locale.value.toLowerCase())

const options = computed(() => {
  const extensions = [
    OStarterKit.configure({
      OContentGuard: true,
    }),
    OAiBlock.configure(aiOptions.value),
    ODatabaseBlock.configure({
      targetId: noteId.value,
      targetRole: role.value,
    }),
    OEncryptionKit.configure({
      OEncryptionMeta: true,
      OEncryptedBlock: true,
      OEncryptedText: false,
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
    'FindAndReplace',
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
    showFindMenu: true,
    sideMenu: {
      show: currentNote.value?.role !== 'database',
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
    : `normal-${openNoteId.value}`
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

const font = computed(() => {
  switch (styles.value.font) {
    case 'serif':
      return 'Lyon-Text, Georgia, ui-serif, SimSun, serif'
    case 'mono':
      return 'iawriter-mono, Nitti, Menlo, Courier, monospace'
    default:
      return ''
  }
})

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

function onSetTitle(val?: any) {
  setTitle(val)
  setDatabaseSourceNameThrottle(val)
}

const setDatabaseSourceNameThrottle = debounce(setDatabaseSourceName, 1000)

function setDatabaseSourceName(val?: any) {
  if (currentNote.value.role === 'database' && editor.value) {
    const { state, view } = editor.value
    const { tr } = state
    let updated = false

    state.doc.descendants((node, pos) => {
      if (node.type.name === 'databaseBlock') {
        tr.setNodeMarkup(pos, undefined, {
          ...node.attrs,
          defaultSourceName: val
        })
        updated = true
        return false
      }
    })
    if (updated) {
      tr.setMeta('addToHistory', false)
      view.dispatch(tr)
    }
  }
}

function onAction(action: Indexable) {
  switch (action.value) {
    case 'split':
      notePage.value?.toggleSide()
      break
    case 'export':
      showDialog({
        type: 'note-export',
        note: currentNote.value,
        editor: editor.value
      })
      break
    case 'import':
      showDialog({
        type: 'note-import',
        note: currentNote.value,
        editor: editor.value
      })
      break
    default:
      break
  }
}

function onCreate() {
  editorReady.value = true
  editor.value?.on('update', onUpdate)
  collab.value.editor = editor.value

  if (!currentNote.value.title) {
    titleRef.value?.focus()
  }

  const extensions = editor.value?.extensionManager.extensions
}

function onUpdate({ editor }: { editor: Editor }) {
  // console.log('update', editorReady.value, loading.value, currentNote.value)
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

function onRestore(version: Indexable) {
  if (version.type === 'update') {
    restoreVersion(version, editor.value?.schema)
  } else {
    restoreFullVersion(version)
  }
}

function updateEditor() {
  headingCollapsible.value = styles.value.headingCollapsible
  editor.value?.view.dispatch(editor.value?.state.tr)
}

function updateNote() {
  // Logging
  // console.log('updateNote', editor.value!.getJSON())
  // console.log('html', editor.value!.getHTML())

  // Update only when collab is disabled
  if (!collab.value.collabEnabled) {
    throttleUpdateTime()
    const noteJson = editor.value!.getJSON()
    saveNote({
      id: noteId.value,
      content: noteJson,
      contentMarkdown: markdown.value?.serialize(noteJson)
    }, true)
  }
}

function restoreFullVersion(version: Indexable) {
  saveNoteRemote({
    id: noteId.value,
    title: version.title,
    icon: version.icon,
    cover: version.cover,
    styles: version.styles,
  }).then(res => {
    setContent(version.content, false)
  })
}

async function getAndLoadNote() {
  loading.value = true
  loaded.value = false
  noteService.get(noteId.value).then((note: any) => {
    loading.value = false
    loadingNote(note as Note)
  }).catch((err) => {
    console.error(err)
    if (err.response.status === 404) {
      createNote()
    }
  })
}

async function createNote() {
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
    role: role.value || 'note',
    title: title,
    content: docNode
  }).then(note => {
    const focusPosition = title === '' ? 'none' : 'end'
    loadNote(note as Note, docNode, {
      focusPosition,
      emitUpdate,
      isCreate: true
    })
    titleRef.value?.focus()
  }).finally(() => {
    loading.value = false
  })
}

function loadingNote(note: Note) {
  parent.value = note.parent
  const docNode = note.content
  let focusPosition = 'start'
  let emitUpdate = false
  if (source.value ===  'chat') {
    if (docNode.type === 'doc') {
      focusPosition = 'end'
      emitUpdate = true
      loadingChatNote(docNode)
    }
  }
  loadNote(note, docNode, {
    focusPosition,
    emitUpdate
  })
  notePage.value?.refreshChat(note.id)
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

async function loadNote(
  note: Note,
  docNode: Indexable,
  {
    focusPosition = 'end',
    emitUpdate = false,
    isCreate = false
  } = {}
) {
  openNoteId.value = note.id
  role.value = note.role
  await nextTick()

  console.debug('Collab', collab.value.collabEnabled)
  if (collab.value.collabEnabled) {
    initCollab()
  } else {
    setContent(docNode, emitUpdate, focusPosition)
  }

  setCurrentNote(note)
  updateEditor()
  editable.value = canEdit(note)
  router.replace({ ...route, query: {} })

  if (isCreate) {
    initDatabase(note)
  }
}

function setContent (docNode: Indexable, emitUpdate = false, focus = 'start') {
  if (typeof editor.value?.commands.setContentSafely === 'function') {
    editor.value?.commands.setContentSafely(docNode, { emitUpdate })
  } else {
    editor.value?.commands.setContent(docNode, { emitUpdate })
  }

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

const initDatabase = (note: Indexable) => {
  if (note.role === 'database') {
    if (dataSourceId.value) {
      dataSourceService.restore(dataSourceId.value).then(res => {
        // Insert atom database block
        editor.value?.chain().focus().insertDatabaseBlock({
          databaseId: note.id,
          viewId: res.id
        }).run()
      })
    } else {
      dataSourceService.init({
        databaseId: note.id
      }).then(res => {
        // Insert atom database block
        editor.value?.chain().focus().insertDatabaseBlock({
          databaseId: note.id,
          viewId: res.id
        }).run()
      })
    }
  }
}

watch(locale, (newValue) => {
  localeAlt.value = newValue.toLowerCase()
})

watch(() => styles.value.headingCollapsible, (newValue) => {
  updateEditor()
})

onActivated(() => {
  noteId.value = route.params.id as string
  parent.value = route.query.parent as string
  source.value = route.query.source as string
  scope.value = route.query.scope as string
  role.value = route.query.role as string || 'note'
  dataSourceId.value = route.query.dataSourceId as string

  getAndLoadNote()
  initNoteAi(String(noteId.value))
})

provide('insertContent', insertContent)
</script>

<style lang="scss">
.page-note {

}

.o-layout:has(.splitHorizontal) {
  .q-drawer, .o-top-header {
    z-index: 0;
  }

  .page-note {
    .o-scroll-wrapper {
      contain: unset;
    }
  }
}
</style>
