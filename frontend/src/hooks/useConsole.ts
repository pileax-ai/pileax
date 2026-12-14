import { onDeactivated, onUnmounted, watch } from 'vue'
import useAccount from 'src/hooks/useAccount'
import useAi from 'src/hooks/useAi'
import useNote from 'src/hooks/useNote'
import useRowNote from 'src/hooks/useRowNote'
import useWorkspaceCollab from 'src/hooks/useWorkspaceCollab'
import { CollabEvent } from 'src/types/collab'
import useOpenFile from 'src/hooks/useOpenFile'

export default function () {
  const { workspace, initWorkspace } = useAccount()
  const { initAiSettings, checkAiSettings } = useAi()
  const { initNoteData, refreshNote, deleteNote } = useNote()
  const {
    refreshNote: refreshRowNote,
    deleteNote: deleteRowNote
  } = useRowNote()
  const { initOpenFile } = useOpenFile()
  const { initCollab, resetCollab, subscribeCollabEvent } = useWorkspaceCollab()

  let aiCheckTimer: ReturnType<typeof setTimeout> | null = null
  const cleanups: Array<() => void> = []

  function initAiCheck() {
    if (aiCheckTimer) clearTimeout(aiCheckTimer)
    aiCheckTimer = setTimeout(() => {
      checkAiSettings()
    }, 30 * 1000)
  }

  function disposeAiCheck() {
    if (aiCheckTimer) {
      clearTimeout(aiCheckTimer)
      aiCheckTimer = null
    }
  }

  /**
   * Init workspace data
   */
  async function initWorkspaceData() {
    if (workspace.value.id) {
      await initAiSettings()
      initAiCheck()
      initNoteData()
      initWorkspaceCollab()
      initOpenFile()
    }
  }

  /**
   * Refresh workspace data
   */
  async function refreshWorkspaceData() {
    await initAiSettings()
    initAiCheck()
    initNoteData()
  }

  function initWorkspaceCollab() {
    if (!workspace.value.id) return
    if (workspace.value.type === 'team') {
      initCollab()
      initSubscriptions()
    } else {
      disposeSubscriptions()
      resetCollab()
    }
  }

  const register = (event: CollabEvent, cb: (meta: any) => void) => {
    const unsub = subscribeCollabEvent(event, cb)
    if (unsub) cleanups.push(unsub)
  }

  function initSubscriptions() {
    disposeSubscriptions()

    // Normal note
    register(CollabEvent.NOTE_REFRESH, (meta) => refreshNote(meta, false))
    register(CollabEvent.NOTE_DELETE, (meta) => deleteNote(meta, false))

    // Row note
    register(CollabEvent.ROW_NOTE_REFRESH, (meta) => refreshRowNote(meta, false))
    register(CollabEvent.ROW_NOTE_DELETE, (meta) => deleteRowNote(meta, false))
  }

  function disposeSubscriptions() {
    cleanups.forEach((fn) => fn())
    cleanups.length = 0
  }

  watch(workspace, (newValue, oldValue) => {
    if (newValue.id) {
      disposeSubscriptions()
      disposeAiCheck()
      refreshWorkspaceData()
      initWorkspaceCollab()
    }
  })

  onUnmounted(() => {
    disposeSubscriptions()
    disposeAiCheck()
  })

  onDeactivated(() => {
    disposeSubscriptions()
    disposeAiCheck()
  })

  return {
    initWorkspaceData,
    initOpenFile,
  }
}
