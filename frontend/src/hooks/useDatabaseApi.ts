import { computed, reactive, ref } from 'vue'
import {
  databaseService,
  dataPropertyService,
  dataSourceService,
  dataViewService,
  noteService,
} from 'src/api/service/remote'
import { debounce } from 'quasar'

export default function () {
  const databaseViewState = ref<Indexable>({})
  const properties = ref<Indexable[]>([])
  // Filter & Sort
  const filter = ref<Indexable[]>([])
  const sort = ref<Indexable[]>([])
  const searchTerm = ref('')

  const activeView = computed(() => {
    return databaseViewState.value.activeView
  })

  const targetRole = computed(() => {
    return databaseViewState.value.targetRole
  })

  function registerViewState(state: any) {
    databaseViewState.value = state
  }

  // --------------------------------------------------------------------------
  // Action
  // --------------------------------------------------------------------------
  function updateProperty(property: Indexable): Promise<Indexable> {
    const idx = properties.value.findIndex(p => p.name === property.name)
    if (idx >= 0) {
      return new Promise((resolve, reject) => {
        const prop = properties.value.at(idx)
        dataPropertyService.update({
          id: prop!.id,
          [property.k]: property.v
        }).then(res => {
          properties.value.splice(idx, 1, res)
          resolve(res)
        }).catch(err => {
          reject(err)
        })
      })
    } else {
      return Promise.reject(new Error('Property not found'))
    }
  }

  // --------------------------------------------------------------------------
  // Database
  // --------------------------------------------------------------------------
  function updateDatabase(data: Indexable): Promise<Indexable> {
    return new Promise((resolve, reject) => {
      databaseService.update(data).then(res => {
        resolve(res)
      }).catch(err => {
        reject(err)
      })
    })
  }

  function buildSort(): Record<string, string>[] {
    return sort.value.map(({ k, v }) => {
      let key = k
      const property = properties.value.find(p => p.name === k)
      if (property && ['createTime', 'updateTime'].includes(property.type)) {
        key = property.type
      }
      return {
        field: key,
        direction: v
      }
    })
  }

  function buildFilter(): Record<string, string> {
    const condition = Object.fromEntries(
      filter.value.map(({ k, v, o }) => {
        const key = `${k}__${o}`
        return [key, v]
      })
    )
    if (searchTerm.value) {
      condition.title__icontains = searchTerm.value
    }
    return condition
  }

  function buildPageSize() {
    return targetRole.value === 'database' ? 1000 : 50
  }

  function queryRawData(condition: Indexable): Promise<Indexable> {
    // console.log('rawData', sort.value, filter.value)
    const body = {
      pageSize: buildPageSize(),
      condition: {
        ...condition,
        ...buildFilter(),
        status: 1,
      },
      sort: buildSort()
    }
    return new Promise((resolve, reject) => {
      noteService.queryRow(body).then(res => {
        resolve(res)
      }).catch(err => {
        reject(err)
      })
    })
  }

  function queryProperties(dataSourceId: string): Promise<Indexable> {
    return new Promise((resolve, reject) => {
      dataPropertyService.query({
        pageSize: 100,
        condition: {
          dataSourceId: dataSourceId
        }
      }).then(res => {
        resolve(res)
      }).catch(err => {
        reject(err)
      })
    })
  }

  function getViews(databaseId: string): Promise<Indexable> {
    return new Promise((resolve, reject) => {
      databaseService.getViews(databaseId).then(res => {
        resolve(res)
      }).catch(err => {
        reject(err)
      })
    })
  }

  function saveView(data: Indexable): Promise<Indexable> {
    return new Promise((resolve, reject) => {
      if (data.id) {
        dataViewService.updateDetails(data).then(res => {
          // updateDataView(res)
          resolve(res)
        }).catch(err => {
          reject(err)
        })
      } else {
        dataViewService.saveDetails(data).then(res => {
          // updateDataView(res)
          resolve(res)
        }).catch(err => {
          reject(err)
        })
      }
    })
  }

  function deleteView(id: string): Promise<void> {
    return new Promise((resolve, reject) => {
      dataViewService.delete(id).then(res => {
        resolve(res)
      }).catch(err => {
        reject(err)
      })
    })
  }

  function updateViewConfig(name: string, value: any): Promise<Indexable> {
    if (activeView.value) {
      const config = activeView.value?.config ?? {}
      return dataViewService.updateDetails({
        id: databaseViewState.value.activeView.id,
        config: {
          ...config,
          [name]: value
        }
      })
    } else {
      return Promise.reject(new Error('Active view is not ready'))
    }
  }
  const updateViewConfigDebounce = debounce(updateViewConfig, 1000)

  function saveSource(data: Indexable): Promise<Indexable> {
    return new Promise((resolve, reject) => {
      if (data.id) {
        dataSourceService.updateDetails(data).then(res => {
          resolve(res)
        }).catch(err => {
          reject(err)
        })
      } else {
        dataSourceService.saveDetails(data).then(res => {
          resolve(res)
        }).catch(err => {
          reject(err)
        })
      }
    })
  }

  function updateDefaultSourceName(name: string, targetId: string) {
    const filterViews = databaseViewState.value.views.filter((v: Indexable) => v.source.targetId === targetId)
    if (filterViews.length) {
      const view = filterViews[0]
      dataSourceService.update({
        id: view!.source.id,
        name
      }).then(res => {
        // update locally
        for (const item of filterViews) {
          const idx = databaseViewState.value.views.findIndex((v: Indexable) => v.id === item.id)
          if (idx >= 0) {
            item.source = {
              ...item.source,
              name: res.name,
              icon: res.icon
            }
            databaseViewState.value.views.splice(idx, 1, item)
          }
        }
      })
    }
  }

  // --------------------------------------------------------------------------
  // Group
  // --------------------------------------------------------------------------
  const api = reactive({
    // Database
    updateDatabase,
    queryRawData,
    queryProperties,

    // View
    getViews,
    saveView,
    deleteView,
    updateViewConfig,
    updateViewConfigDebounce,

    // Source
    saveSource,
    updateDefaultSourceName,
    updateProperty,
  })


  return {
    api,
    properties,
    filter,
    sort,
    searchTerm,
    registerViewState
  }
}
