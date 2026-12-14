import { computed, onDeactivated, ref, shallowRef, watch } from 'vue'
import * as Y from 'yjs'
import { HocuspocusProvider } from '@hocuspocus/provider'

import useApi from 'src/hooks/useApi'
import useRowNote from 'src/hooks/useRowNote'
import { getCollabToken } from 'src/utils/auth'
import { NoteDefaultCovers, NoteDefaultIcon, NoteDefaultIcons } from 'core/constants/constant'
import { timeDiff } from 'core/utils/dayjs'
import { noteVersionService } from 'src/api/service/remote/note-version'
import { base64ToUint8Array, parseBool, uint8ArrayToBase64 } from 'core/utils/format'
import { debounce, throttle } from 'quasar'
import { Editor } from '@tiptap/core'

export default function () {
  const { collabEnabled, collabProvider } = useApi()
  const {
    currentNote,
    saveNote,
    saveNoteMarkdown,
    setCurrentNote
  } = useRowNote()

  const metaKeys = ['icon', 'cover', 'title', 'role', 'properties']
  const noteId = ref('')

  // collab
  const ydocId = ref('')
  const ydoc = shallowRef<Y.Doc | null>(null)
  const hpProvider = shallowRef<HocuspocusProvider | null>(null)
  const collabReady = ref(false)
  const editor = ref<Editor>()

  // version
  const ydocLoaded = ref(false)
  const localUpdate = ref(false)
  const lastVersionTime = ref('')

  const collab = ref({
    ydocId,
    ydoc,
    hpProvider,
    collabReady,
    collabEnabled,
    editor,
  })

  let cleanMetaObserve: (() => void) | null = null
  const setupMetadataSync = (ydoc: Y.Doc) => {
    let isFirstLoad = true
    const metaMap: Y.Map<any> = ydoc.getMap('metadata')

    // 1. Callback
    const observer = (event: Y.YMapEvent<any>): void => {
      // Check if the change from local
      const isLocal = event.transaction.local
      // console.log(`isLocal: ${isLocal}, isFirstLoad: ${isFirstLoad}, event: `, event.keysChanged)

      // Ignore when first load
      if (isFirstLoad) {
        isFirstLoad = false
        return
      }

      for (const key of metaKeys) {
        if (event.keysChanged.has(key)) {
          const newValue = metaMap.get(key) ?? ''
          setCurrentNote({
            ...currentNote.value,
            [key]: newValue
          }, true, true)
        }
      }
    }

    // 2. Binding
    metaMap.observe(observer)

    // 3. Return a cleanup
    return () => {
      metaMap.unobserve(observer)
    }
  }

  const initCollab = async () => {
    console.debug('initCollab')
    if (!collabEnabled.value) return
    resetCollab()

    // ydoc
    const doc = new Y.Doc({
      gc: false
    })
    doc.on('update', onYdocUpdate)

    // provider
    ydocId.value = `note@${noteId.value}`
    const provider = new HocuspocusProvider({
      url: collabProvider.value,
      name: ydocId.value,
      document: doc,
      token: getCollabToken(),
      onConnect() {
        console.debug('[Note] Hocuspocus connected')
        collabReady.value = true
      },
    })

    // init values
    ydoc.value = doc
    hpProvider.value = provider
    cleanMetaObserve = setupMetadataSync(doc)
  }

  const resetCollab = () => {
    collabReady.value = false
    if (cleanMetaObserve) {
      cleanMetaObserve()
      cleanMetaObserve = null
    }

    if (hpProvider.value) {
      hpProvider.value.destroy()
      hpProvider.value = null
    }

    if (ydoc.value) {
      ydoc.value.off('update', onYdocUpdate)
      ydoc.value.destroy()
      ydoc.value = null
    }

    // version
    ydocLoaded.value = false
    localUpdate.value = false
    lastVersionTime.value = ''
  }

  const onYdocUpdate = (update: Uint8Array, origin: any, doc: Y.Doc, tr: Y.Transaction) => {
    // e.g use origin to check metadata changed
    // if (tr.origin === 'metadata-set-title') return

    localUpdate.value = tr.local

    if (ydocLoaded.value) {
      throttleUpdateTime()
    }
    ydocLoaded.value = true

    // Create new version and save markdown only if local changed.
    if (tr.local) {
      debounceCreateVersion()
      saveMarkdown()
    }
  }

  const updateTime = () => {
    setCurrentNote({
      ...currentNote.value,
      updateTime: new Date().toISOString()
    }, true, false)
  }
  const throttleUpdateTime = throttle(updateTime, 5000)

  const setMeta = (key: string, value: string, updateMenu = true) => {
    if (!metaKeys.includes(key)) return

    if (collabEnabled.value) {
      ydoc.value?.transact(() => {
        // console.debug('setMeta', key, value)
        ydoc.value?.getMap('metadata').set(key, value)
      }, `metadata-set-${key}`)
    } else {
      saveNote({
        id: currentNote.value.id,
        [key]: value
      }, true, updateMenu)
    }
  }
  const debounceSetMeta = debounce(setMeta, 1000)

  const saveMarkdown = () => {
    if (editor.value) {
      const noteJson = editor.value.getJSON()
      saveNoteMarkdown(
        noteId.value,
        noteJson,
        editor.value.markdown?.serialize(noteJson)
      )
    }
  }

  const createVersion = () => {
    if (!lastVersionTime.value) {
      lastVersionTime.value = currentNote.value.updateTime
        || new Date().toISOString()
      console.log('init lastVersionTime', lastVersionTime.value)
      return
    }

    // Save a new version every 1/10 minutes
    const  timeDelta = timeDiff(lastVersionTime.value, currentNote.value.updateTime, 'second')
    // console.log('version time', timeDelta)
    if (lastVersionTime.value && timeDelta < 60) return

    // update time
    lastVersionTime.value = currentNote.value.updateTime || ''

    // save version
    if (ydoc.value) {
      const updateBinary = Y.encodeStateAsUpdate(ydoc.value)
      noteVersionService.save({
        noteId: currentNote.value.id,
        title: currentNote.value.title,
        icon: currentNote.value.icon,
        cover: currentNote.value.cover,
        styles: currentNote.value.styles,
        doc: uint8ArrayToBase64(updateBinary),
        type: 'update'
      })
    }
  }
  const debounceCreateVersion = debounce(createVersion, 1000)

  const restoreVersion = (version: Indexable, schema: any) => {
    if (ydoc.value) {
      const updateBinary = base64ToUint8Array(version.doc)
      const historyDoc = new Y.Doc()
      Y.applyUpdate(historyDoc, updateBinary)

      const historyFragment = historyDoc.getXmlFragment('default')

      ydoc.value.transact(() => {
        const currentFragment = ydoc.value!.getXmlFragment('default')
        if (currentFragment.length > 0) {
          currentFragment.delete(0, currentFragment.length)
        }

        const nodes = historyFragment.toArray().map(node => node.clone())
        currentFragment.insert(0, nodes as any)

        ydoc.value?.getMap('metadata').set('title', version.title)
        ydoc.value?.getMap('metadata').set('icon', version.icon)
        ydoc.value?.getMap('metadata').set('cover', version.cover)
      })

      // meta
      saveNote({
        id: version.noteId,
        styles: version.styles
      })
    }
  }

  /**
   * Add or update icon
   */
  const addIcon = (updateMenu = true) => {
    const icons = NoteDefaultIcons
    const index = Math.floor(Math.random() * icons.length)
    const icon = icons[index] ?? NoteDefaultIcon
    setMeta('icon', icon, updateMenu)
  }

  const updateIcon = (option: Indexable, updateMenu = true) => {
    setMeta('icon', option.value, updateMenu)
  }

  /**
   * Set cover
   */
  const setCover = (cover = 'random', updateMenu = true) => {
    if (cover === 'random') {
      const covers = NoteDefaultCovers
      const index = Math.floor(Math.random() * covers.length)
      cover = covers[index] ?? '/images/book/dark-bubble_nebula.jpg'
    }
    setMeta('cover', cover, updateMenu)
  }

  const setTitle = (title?: any, updateMenu = true) => {
    // console.log('setTitle', title)
    setMeta('title', title || '', updateMenu)
  }

  const setRole = (role?: any, updateMenu = true) => {
    // console.log('setType', title)
    setMeta('role', role || 'note', updateMenu)
  }

  const setProperties = (val?: any, updateMenu = true) => {
    console.log('setProperties', val)
    setMeta('properties', val || {}, updateMenu)
  }

  onDeactivated(() => {
    resetCollab()
  })

  return {
    noteId,
    collab,
    initCollab,
    restoreVersion,
    addIcon,
    updateIcon,
    setCover,
    setTitle,
    setRole,
    setProperties,
    throttleUpdateTime,
  }
}
