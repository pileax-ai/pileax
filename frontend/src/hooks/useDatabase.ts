import { computed, markRaw, nextTick, onBeforeMount, onBeforeUnmount, reactive, ref, shallowRef } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { ColumnOrderState, useTable } from '@tanstack/vue-table'

import { ColumnMeta, features, Row } from 'src/types/database'
import useCommon from 'core/hooks/useCommon'
import useDatabaseApi from 'src/hooks/useDatabaseApi'
import useDatabaseProperty from 'src/hooks/useDatabaseProperty'
import useRowNote from 'src/hooks/useRowNote'
import { iconByType } from 'src/utils/database'
import { CollabEvent } from 'src/types/collab'
import useWorkspaceCollab from 'src/hooks/useWorkspaceCollab'

export default function () {
  const { t } = useCommon()
  const {
    api,
    properties,
    filter,
    sort,
    searchTerm,
    registerViewState
  } = useDatabaseApi()
  const { getPropertyType } = useDatabaseProperty()
  const { getNoteData, setNoteData } = useRowNote()
  const { publishCollabEvent, subscribeCollabEvent } = useWorkspaceCollab()

  // Database
  const columnVisibility = ref<Indexable>({})
  const columnOrder = shallowRef<ColumnOrderState>([])
  const columnSizing = shallowRef<Record<string, number>>({})

  // Database view
  const databaseId = ref('')
  const database = ref<Indexable>()
  const currentDataSourceId = ref('')
  const views = ref<Indexable[]>([])
  const activeView = ref<Indexable>()
  const targetRole = ref('database')


  // --------------------------------------------------------------------------
  // Database
  // --------------------------------------------------------------------------
  const data = computed(() => {
    const key = currentDataSourceId.value
    const notes = key ? getNoteData(key) : []
    if (notes.length) return notes
    if (filter.value.length) return []

    return Array.from({ length: 4 }, (_, index) => ({
      id: '',
      icon: '',
      title: '',
    }))
  })

  const columns = computed<Array<ColumnDef<typeof features, Row, any>>>(() => {
    const list = properties.value.map(item => {
      return {
        id: item.name,
        accessorFn: (row: Indexable) => {
          if (['createTime', 'updateTime'].includes(item.type)) {
            return row[item.type] ?? ''
          }
          return row.properties?.[item.name] ?? ''
        },
        header: () => item.label,
        meta: {
          propertyType: item.type,
          filterKey: ['createTime', 'updateTime'].includes(item.type)
            ? item.type
            : `properties.${item.name}`,
          headerIcon: item.icon || iconByType(item.type),
          editable: true,
        } satisfies ColumnMeta,
        size: getPropertyType(item.type).defaultWidth || 100,
        minSize: 33,
      } as ColumnDef<typeof features, Row, any>
    })

    list.unshift({
      accessorKey: 'title',
      header: () => t('name'),
      meta: {
        propertyType: 'text',
        filterKey: 'title',
        headerIcon: 'mdi-format-letter-case',
        editable: true,
        isPrimaryColumn: true,
        iconField: 'icon',
      } satisfies ColumnMeta,
      size: 200,
      minSize: 160,
    })

    return list
  })

  const rows = computed(() => table.getRowModel().rows as Indexable[])

  const table = useTable({
    features,
    columns: columns as any,
    data: data as any,
    meta: { updateData, deleteRow },
    defaultColumn: { minSize: 60, maxSize: 800 },
    columnResizeMode: 'onChange',
    getRowId: (row: Row) => row.id,
    getSubRows: (row: Row) => row.children,
    initialState: {
      expanded: {},
    },
    state: {
      get columnVisibility() {
        return columnVisibility.value
      },
      get columnOrder() {
        return columnOrder.value
      },
      get columnSizing() {
        return columnSizing.value
      },
    },
    onColumnVisibilityChange: (updater) => {
      columnVisibility.value = updater instanceof Function
        ? updater(columnVisibility.value)
        : updater
      api.updateViewConfig('columnVisibility', columnVisibility.value).then(res => {
        updateDataView(res)
      })
    },
    onColumnOrderChange: (updater) => {
      const next =
        typeof updater === 'function'
          ? updater(columnOrder.value)
          : updater
      columnOrder.value = [...next]
      api.updateViewConfig('columnOrder', columnOrder.value).then(res => {
        updateDataView(res)
      })
    },
    onColumnSizingChange: (updater) => {
      const next =
        typeof updater === 'function'
          ? updater(columnSizing.value)
          : updater
      columnSizing.value = { ...next }
      api.updateViewConfigDebounce('columnSizing', columnSizing.value)
    },
  })

  const gridTemplateColumns = computed(() =>
    table
      .getVisibleLeafColumns()
      .map((col) => `${col.getSize()}px`)
      .join(' ') + ' 62px',
  )

  function updateData(rowId: string, columnId: string, value: unknown) {
    // console.log('update', rowId, columnId, value)
  }

  function deleteRow(rowId: string) {
    console.log('delete')
  }

  function addRow() {
    console.log('add')
  }

  function updateRawData() {
    api.queryRawData({
      dataSourceId: currentDataSourceId.value
    }).then(res => {
      setNoteData(currentDataSourceId.value, res.list)
    })
  }

  function updateProperties(dataSourceId: string) {
    api.queryProperties(dataSourceId).then(res => {
      properties.value = res.list

      updateRawData()
    })
  }

  function setProperties(val: Indexable[], publish = true) {
    properties.value = val

    if (activeView.value?.dataSourceId && publish) {
      publishCollabEvent(CollabEvent.DATA_SOURCE, {
        type: 'properties',
        source: activeView.value?.dataSourceId,
        data: properties.value
      } as CollabMeta)
    }
  }

  function updateProperty(property: Indexable) {
    api.updateProperty(property).then(res => {
      setProperties(properties.value)
    })
  }

  function updateColumnOrder(val: ColumnOrderState) {
    columnOrder.value = val
    api.updateViewConfig('columnOrder', columnOrder.value)
  }

  // --------------------------------------------------------------------------
  // Database & view
  // --------------------------------------------------------------------------
  function updateDatabase(data: Indexable): Promise<Indexable> {
    return new Promise((resolve, reject) => {
      if (data.id !== database.value?.id) {
        reject(new Error('Wrong database'))
      }

      api.updateDatabase(data).then(res => {
        database.value = res
        resolve(res)
      }).catch(err => {
        reject(err)
      })
    })
  }

  function getViews(databaseId: string) {
    api.getViews(databaseId).then(res => {
      database.value = res
      views.value = res?.views || []
    })
  }

  function saveDataView(data: Indexable): Promise<Indexable> {
    return new Promise((resolve, reject) => {
      api.saveView(data).then(res => {
        updateDataView(res)
        resolve(res)
      }).catch(err => {
        reject(err)
      })
    })
  }

  /**
   * Update data view
   * Todo: updateRawData
   * @param view
   * @param publish
   */
  function updateDataView(view: Indexable, publish = true) {
    const idx = views.value.findIndex(v => v.id === view.id)
    if (idx >= 0) {
      views.value.splice(idx, 1, view)
      views.value.sort((a, b) => a.sortKey - b.sortKey)
    } else {
      views.value.push(view)
    }

    if (publish) {
      publishCollabEvent(CollabEvent.DATA_VIEW, {
        type: 'update',
        source: databaseId.value,
        data: view
      })
    }
  }

  async function deleteDataView(id: string, publish = true): Promise<void> {
    const idx = views.value.findIndex(v => v.id === id)
    if (idx >= 0) {
      views.value.splice(idx, 1)
    }

    if (publish) {
      try {
        await api.deleteView(id)

        publishCollabEvent(CollabEvent.DATA_VIEW, {
          type: 'delete',
          source: databaseId.value,
          data: id
        })
      } catch (err) {
        console.error(err)
      }
    }

    return Promise.resolve()
  }

  function setActiveView(view: Indexable) {
    if (!view.id) {
      return
    }

    const oldViewId = activeView.value?.id
    const oldDataSourceId = activeView.value?.dataSourceId
    activeView.value = view
    columnVisibility.value = view.config?.columnVisibility ?? {}
    columnOrder.value = view.config?.columnOrder ?? []
    columnSizing.value = view.config?.columnSizing ?? {}
    filter.value = [...(view.filter?.list ?? [])]
    sort.value = [...(view.sort?.list ?? [])]
    // console.log('activeView', view)

    if (view.id !== oldViewId || view.dataSourceId !== oldDataSourceId) {
      switchDataSource(view.dataSourceId)
    }
  }

  function saveViewFilter(list: Indexable[]) {
    if (activeView.value?.id) {
      const oldFilter = activeView.value.filter ?? {}
      api.saveView({
        id: activeView.value.id,
        filter: {
          ...oldFilter,
          list
        }
      }).then(res => {
        updateDataView(res)
        nextTick(() => updateRawData())
      })
    }
  }

  /**
   * Update sort
   * @param val { k: 'filterKey', v: 'value', o: 'operation' }
   */
  function updateViewFilter(val: Indexable, replace = true) {
    if (activeView.value?.id) {
      const oldFilter = activeView.value.filter ?? {}
      const list = oldFilter.list ?? []
      const idx = list.findIndex((item: Indexable) => item.k === val.k)
      if (idx >= 0) {
        if (replace) {
          list.splice(idx, 1, val)
        } else {
          return
        }
      } else {
        list.push(val)
      }

      saveViewFilter(list)
    }
  }

  function deleteViewFilter(key: string) {
    if (activeView.value?.id) {
      const oldFilter = activeView.value.filter ?? {}
      const oldList = oldFilter.list ?? []
      const list = oldList.filter((item: Indexable) => item.k !== key)

      saveViewFilter(list)
    }
  }

  function search(term: string) {
    searchTerm.value = term
    updateRawData()
  }

  /**
   * Update sort
   * @param val { k: 'columnId', v: 'sort'}
   */
  function updateViewSort(val: Indexable) {
    if (activeView.value?.id) {
      const oldSort = activeView.value.sort ?? {}
      const list = oldSort.list ?? []
      const idx = list.findIndex((item: Indexable) => item.k === val.k)
      if (idx >= 0) {
        list.splice(idx, 1, val)
      } else {
        list.push(val)
      }

      saveViewSort(list)
    }
  }

  function deleteViewSort(key: string) {
    if (activeView.value?.id) {
      const oldSort = activeView.value.sort ?? {}
      const oldList = oldSort.list ?? []
      const list = oldList.filter((item: Indexable) => item.k !== key)

      saveViewSort(list)
    }
  }

  function saveViewSort(list: Indexable[]) {
    if (activeView.value?.id) {
      const oldSort = activeView.value.sort ?? {}
      api.saveView({
        id: activeView.value.id,
        sort: {
          ...oldSort,
          list
        }
      }).then(res => {
        updateDataView(res)
        nextTick(() => updateRawData())
      })
    }
  }

  function switchDataSource(dataSourceId: string) {
    currentDataSourceId.value = dataSourceId
    updateProperties(dataSourceId)
  }

  function saveDataSource(data: Indexable): Promise<Indexable> {
    return new Promise((resolve, reject) => {
      api.saveSource(data).then(res => {
        updateDataSource(res)
        resolve(res)
      }).catch(err => {
        reject(err)
      })
    })
  }

  function updateDataSource(source: Indexable) {
    const idx = views.value.findIndex(v => v.dataSourceId === source.id)
    if (idx >= 0) {
      const view = views.value.at(idx)
      if (view) {
        view.source = source
        views.value.splice(idx, 1, view)
        views.value.sort((a, b) => a.sortKey - b.sortKey)
      }
    }
  }

  function updateDefaultSourceName(name: string, databaseId: string) {
    api.updateDefaultSourceName(name, databaseId)
  }

  // --------------------------------------------------------------------------
  // Pub & Sub
  // --------------------------------------------------------------------------
  const cleanups: Array<() => void> = []

  const register = (event: CollabEvent, cb: (meta: any) => void) => {
    const unsub = subscribeCollabEvent(event, cb)
    if (unsub) cleanups.push(unsub)
  }

  function initSubscriptions() {
    disposeSubscriptions()

    // Normal note
    register(CollabEvent.DATA_VIEW, (meta: CollabMeta) => {
      if (meta.source === databaseId.value) {
        switch (meta.type) {
          case 'update':
            updateDataView(meta.data, false)
            break
          case 'delete':
            deleteDataView(meta.data, false)
            break
        }
      }
    })

    register(CollabEvent.DATA_SOURCE, (meta: CollabMeta) => {
      if (meta.source === activeView.value?.dataSourceId) {
        switch (meta.type) {
          case 'properties':
            setProperties(meta.data, false)
            break
        }
      }
    })
  }

  function disposeSubscriptions() {
    cleanups.forEach((fn) => fn())
    cleanups.length = 0
  }


  // --------------------------------------------------------------------------
  // Group
  // --------------------------------------------------------------------------
  function init(id: string, role = 'database') {
    databaseId.value = id
    targetRole.value = role
    registerViewState(databaseViewState)
  }

  const databaseState = reactive({
    data,
    columns,
    rows,
    table: markRaw(table),
    gridTemplateColumns,
    dbActions: {
      addRow,
      deleteRow,
      updateData,
      updateColumnOrder,
    }
  })

  const databaseAction = reactive({
    init,
    registerViewState,
    updateRawData,
    setProperties,
  })

  const databaseViewState = reactive({
    database,
    views,
    activeView,
    properties,
    filter,
    sort,
    targetRole,
    viewActions: {
      saveDataView,
      deleteDataView,
      setActiveView,
      saveDataSource,
      updateDatabase,
      updateViewFilter,
      deleteViewFilter,
      search,
      updateViewSort,
      saveViewSort,
      deleteViewSort,
    },
  })

  const databaseViewAction = reactive({
    getViews,
    saveDataView,
    updateViewFilter,
    updateViewSort,
    updateDefaultSourceName,
    updateProperty,
  })


  onBeforeMount(() => {
    initSubscriptions()
  })

  onBeforeUnmount(() => {
    disposeSubscriptions()
  })

  return {
    databaseState,
    databaseAction,
    databaseViewState,
    databaseViewAction,
  }
}
