import { computed, ref, shallowReactive } from 'vue'
import { useWorkspaceStore } from 'src/stores/workspace'
import { useNaviStore } from 'stores/navi'
import { useRowNoteStore } from 'stores/row-note'
import { useTabStore } from 'stores/tab'
import type { Note } from 'src/types/note'
import type { MenuItem } from 'core/types/menu'
import { UUID } from 'core/utils/crypto'
import { router } from 'src/router'
import useCommon from 'core/hooks/useCommon'
import useAccount from 'src/hooks/useAccount'
import useApi from 'src/hooks/useApi'
import usePermission from 'src/hooks/usePermission'
import useWorkspaceCollab from 'src/hooks/useWorkspaceCollab'
import { noteService } from 'src/api/service/remote/note'
import { workspaceManager } from 'core/workspace/workspace-manager'
import { CollabEvent } from 'src/types/collab'
import { timeDiff } from 'core/utils/dayjs'
import { noteVersionService } from 'src/api/service/remote/note-version'
import { debounce } from 'quasar'
import type { Chat } from 'src/types/chat'

export default function () {
  const naviStore = useNaviStore()
  const workspaceStore = useWorkspaceStore()
  const tabStore = useTabStore()
  const { t, confirm, showDialog } = useCommon()
  const { publishCollabEvent } = useWorkspaceCollab()
  const { isOwner } = useAccount()
  const { getFileUrl, openNewWindow } = useApi()
  const { hasEditPermission, hasAdminPermission } = usePermission()
  const recentNotes = ref<Note[]>([])

  // version
  const lastVersionTime = ref('')

  const noteStore = computed(() => {
    const currentWorkspaceId = workspaceStore.workspaceId
    return useRowNoteStore(currentWorkspaceId)
  })

  const currentNote = computed(() => {
    return noteStore.value.currentNote
  })

  const noteData = computed(() => {
    return noteStore.value.noteData
  })

  const currentNoteCover = computed(() => {
    const cover = currentNote.value.cover
    return cover?.startsWith('/image') ? cover : getFileUrl(cover!)
  })

  const currentNoteId = computed(() => {
    return noteStore.value.noteId
  })

  const noteSideWidth = computed(() => {
    return naviStore.noteSideWidth
  })

  function setCurrentNote(note: Note | null, refresh = true, publish = false, updateMenu = true) {
    if (!note) return

    // update current note
    noteStore.value.setCurrentNote(note)

    // update menu/tab
    if (updateMenu) {
      const menu = {
        id: note.id,
        name: note.title || 'New page',
        path: `/note/${note.id}`,
        action: 1,
        meta: {
          type: 'note',
          icon: note.icon || '✍',
          iconClass: 'emoji'
        }
      } as MenuItem
      naviStore.setCurrentMenu(menu)
    }

    // refresh
    if (refresh) {
      refreshNote(note, publish, updateMenu)
    }
  }

  function  getNoteData(dataSourceId: string) {
    return noteStore.value.getNoteData(dataSourceId)
  }

  function setNoteData(dataSourceId: string, data: Note[]) {
    noteStore.value.setNoteData(dataSourceId, data)
  }

  function refreshNote(note: Note, publish = true, updateMenu = true) {
    const dataSourceId = note.dataSourceId
    if (!dataSourceId) return

    if (note.role === 'data_row') {
      const notes = noteStore.value.getNoteData(dataSourceId)
      const idx = notes.findIndex((n) => n.id === note.id)
      if (idx >= 0) {
        notes.splice(idx, 1, note)
      } else {
        notes.push(note)
      }
      setNoteData(dataSourceId, notes)
    }

    if (note.id === currentNote.value.id) {
      setCurrentNote(note, false, false, updateMenu)
    }

    if (publish) {
      publishCollabEvent(CollabEvent.ROW_NOTE_REFRESH, note)
    }
  }

  async function getRecentNotes(size = 1000) {
    const query = {
      pageSize: size,
      sort: {
        update_time: 'desc'
      }
    }
    const res = await noteService.query(query) as Indexable
    recentNotes.value = res.list as Note[]
  }

  function setChatToNote(value: Chat) {
    noteStore.value.setChatToNote(value)
  }

  function addNote({
     parent = '',
     source = '',
     scope = 1,
     type = '' } = {}
  ) {
    const id = UUID()
    const query = {} as Indexable
    if (parent) query.parent = parent
    if (source) query.source = source
    if (scope) query.scope = scope
    if (type) query.type = type

    router.push({
      name: 'note',
      params: { id },
      query
    })
  }

  function saveNoteRemote(data: Indexable, updateMenu = true): Promise<Indexable> {
    return new Promise((resolve, reject) => {
      noteService.save(data).then(res => {
        refreshNote(res, true, updateMenu)
        resolve(res)
      }).catch(err => {
        reject(err)
      })
    })
  }

  function createFromTemplate(data: Indexable, updateMenu = true): Promise<Indexable> {
    return new Promise((resolve, reject) => {
      noteService.createFromTemplate(data).then(res => {
        refreshNote(res, true, updateMenu)
        resolve(res)
      }).catch(err => {
        reject(err)
      })
    })
  }

  const debounceSaveNoteRemote = debounce(saveNoteRemote, 2500)

  function saveNote(data: Indexable, debounce = false, updateMenu = true) {
    refreshNote({
      ...currentNote.value,
      ...data,
    }, true, updateMenu)

    if (debounce) {
      debounceSaveNoteRemote(data, updateMenu)
    } else {
      saveNoteRemote(data, updateMenu)
    }
    debounceCreateVersion()
  }

  function saveNoteMarkdownRemote(id: string, content: any, markdown?: string) {
    return new Promise((resolve, reject) => {
      noteService.save({
        id,
        content: content,
        contentMarkdown: markdown
      }).then(res => {
        resolve(res)
      }).catch(err => {
        reject(err)
      })
    })
  }
  const saveNoteMarkdown = debounce(saveNoteMarkdownRemote, 2500)

  function duplicateNote(data: Indexable) {
    return new Promise((resolve, reject) => {
      noteService.duplicate(data.id).then(res => {
        refreshNote(res)
        resolve(res)
        openNote(res)
      }).catch(err => {
        reject(err)
      })
    })
  }

  function beforeDeleteNote(note: Indexable, { callback = () => {} } = {}) {
    confirm(t('deleteConfirm'),
      {
        icon: note.icon,
        label: note.title,
        onOk: () => {
          deleteNote(note)
          callback()
        }
      }
    )
  }

  async function deleteNote(note: Indexable, publish = true) {
    const dataSourceId = note.dataSourceId
    if (!dataSourceId) return

    // Remove from list
    const notes = noteStore.value.getNoteData(dataSourceId)
    const idx = notes.findIndex((item) => item.id === note.id)
    if (idx >= 0) {
      notes.splice(idx, 1)
      setNoteData(dataSourceId, notes)
    }

    if (publish) {
      // Remove from database
      await noteService.delete(note.id)

      // publish
      publishCollabEvent(CollabEvent.ROW_NOTE_DELETE, note)
    }
  }

  function setParent(id: string, newParent: string) {
    saveNote({
      id: id,
      parent: newParent
    })
  }

  function toggleFavorite(data: Indexable) {
    noteService.favorite({
      id: data.id,
      favorite: data.favorite === 1 ? 0 : 1
    }).then(res => {
      refreshNote(res, true, false)
    })
  }

  function shareNote(data: Indexable) {
    showDialog({
      type: 'note-share',
      data
    })
  }

  const createVersion = () => {
    if (!lastVersionTime.value) {
      lastVersionTime.value = currentNote.value.updateTime || ''
      return
    }

    // Save a new version every 1/10 minutes
    const  timeDelta = timeDiff(lastVersionTime.value, currentNote.value.updateTime, 'second')
    if (lastVersionTime.value && timeDelta < 60) return

    // update time
    lastVersionTime.value = currentNote.value.updateTime || ''

    // save version
    noteVersionService.save({
      noteId: currentNote.value.id,
      title: currentNote.value.title,
      icon: currentNote.value.icon,
      cover: currentNote.value.cover,
      styles: currentNote.value.styles,
      content: currentNote.value.content,
      type: 'full'
    })
  }
  const debounceCreateVersion = debounce(createVersion, 5000)

  function buildNoteTree(items: Note[], id: string | null = null, addEmptyNode = false) {
    const list: any[] = items
      .filter(item => item['parent'] === id)
      .map((item) => {
        return {
          key: item.id,
          type: 'note',
          label: item.title || 'New page',
          header: (item.parent) ? '' : 'root',
          parent: item.parent,
          data: item,
          allowDrop: true,
          children: buildNoteTree(items, item.id, addEmptyNode)
        }
      })
    if (list.length == 0 && addEmptyNode) {
      list.push({
        key: UUID(),
        type: 'action',
        label: 'No page inside',
        header: 'root',
        parent: id,
        data: {},
        allowDrop: false,
        children: []
      })
    }
    return list
  }

  function buildNoteTreeTable(items: Note[], id: string | null = null, addEmptyNode = false) {
    const list: any[] = items
      .filter(item => item['parent'] === id)
      .map((item) => {
        return {
          ...item,
          children: buildNoteTreeTable(items, item.id, addEmptyNode)
        }
      })
    return list
  }

  function buildFavoriteTree(items: Note[], addEmptyNode = false) {
    const list: any[] = items
      .filter(item => item.favorite === 1)
      .map((item) => {
        return {
          key: item.id,
          type: 'note',
          label: item.title,
          header: (item.parent) ? '' : 'root',
          parent: item.parent,
          data: item,
          allowDrop: true,
          children: buildNoteTree(items, item.id)
        }
      })
    return list
  }

  function openNote(note: Indexable, {
    source = '',
    type = ''
  } = {}) {
    const id = note.id
    if (id) {
      const query = {} as Indexable
      if (source) query.source = source
      if (type) query.type = type
      router.push({
        name: 'note',
        params: { id },
        query
      })
    }
  }

  function newTab(note: Indexable) {
    tabStore.newTab({
      id: note.id,
      name: note.title,
      path: `/note/${note.id}`,
      workspaceId: workspaceManager.getCurrentWorkspaceId(),
      meta: {
        type: 'note',
        icon: note.icon || '✍',
        iconClass: 'emoji'
      }
    })
  }

  function newWindow(note: Indexable) {
    openNewWindow(note.id, `/note/${note.id}`)
  }

  function exportMarkdown(title: string, content: string) {
    const filename = `${title}.md`
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = filename

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    URL.revokeObjectURL(url)
  }

  function canEdit(note: Indexable) {
    return isOwner(note.userId) || hasEditPermission()
  }

  function canAdmin(note: Indexable) {
    return isOwner(note.userId) || hasAdminPermission()
  }

  function setNoteSideWidth(val: string) {
    naviStore.setNoteSideWidth(val)
  }

  return {
    noteStore,
    noteService,
    noteData,
    recentNotes,
    currentNote,
    currentNoteCover,
    currentNoteId,
    noteSideWidth,

    setCurrentNote,
    getNoteData,
    setNoteData,
    getRecentNotes,
    buildNoteTree,
    buildNoteTreeTable,
    buildFavoriteTree,
    addNote,
    openNote,
    beforeDeleteNote,
    createFromTemplate,
    saveNote,
    saveNoteRemote,
    saveNoteMarkdown,
    setParent,
    setChatToNote,
    toggleFavorite,
    shareNote,
    duplicateNote,
    newTab,
    newWindow,
    refreshNote,
    deleteNote,
    exportMarkdown,
    canEdit,
    canAdmin,
    setNoteSideWidth,
  }
}
