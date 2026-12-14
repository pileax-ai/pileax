<template>
  <section class="pi-database-row-properties">
    <header>
      <draggable :list="showProperties"
                 item-key="id"
                 role="table"
                 class="row col-12 property-table"
                 ghost-class="pi-draggable-ghost"
                 @end="onDragEnd">
        <template #item="{ element }">
          <property-row v-model="values"
                        :item="element"
                        :data-source="dataSource"
                        :note-hook="noteHook"
                        :note-collab-hook="noteCollabHook"
                        @delete="onDeleteProperty"
                        @duplicate="onDuplicateProperty(element)"
                        @edit="onEditProperty"
                        @update:modelValue="onValuesChanged" />
        </template>
      </draggable>
    </header>
    <footer class="text-readable">
      <q-btn icon="add"
             :label="$t('data.property.add')"
             class="property"
             flat
             v-if="showAll || hiddenLength === 0">
        <add-property-menu :data-source-id="dataSourceId"
                           :data-source="dataSource"
                           :properties="properties"
                           @add-property="onAddProperty" />
      </q-btn>
      <div v-if="hiddenLength">
        <q-btn :icon="showAll ? 'keyboard_arrow_up' : 'keyboard_arrow_down'"
               :label="showAll
                 ? $t('data.property.hide', {count: hiddenLength})
                 : $t('data.property.more', {count: hiddenLength})"
               class="property"
               flat
               @click="showAll = !showAll" />
      </div>
    </footer>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeMount, onBeforeUnmount, ref, watch } from 'vue'
import draggable from 'vuedraggable'

import AddPropertyMenu from './AddPropertyMenu.vue'
import PropertyRow from './PropertyRow.vue'
import { dataPropertyService, dataSourceService } from 'src/api/service/remote'
import { calcMovedOrderKey, getNewPropertyId, getNewSortKey } from 'src/utils/database'
import useCommon from 'core/hooks/useCommon'
import { CollabEvent } from 'src/types/collab'
import useWorkspaceCollab from 'src/hooks/useWorkspaceCollab'
import { getDeviceId } from 'src/utils/auth'

const props = defineProps({
  noteId: {
    type: String,
    required: true
  },
  dataSourceId: {
    type: String,
    required: true
  },
  noteHook: {
    type: Function,
    required: true
  },
  noteCollabHook: {
    type: Function,
    required: true
  }
})

const emit = defineEmits(['propertyChanged', 'propertyValues'])

const { currentNote } = props.noteHook()
const { t } = useCommon()
const { subscribeCollabEvent } = useWorkspaceCollab()
const dataSource = ref<Indexable>({})
const properties = ref<Indexable[]>([])
const showProperties = ref<Indexable[]>([])
const values = ref<Indexable>({})
const showAll = ref(false)

const unsubscriber = ref()

const visibleProperties = computed(() => {
  return properties.value.filter(p => (
    p.config.visibility === 'show' ||
    (p.config.visibility === 'hideWhenEmpty' && !!values.value[p.name])
  ))
})
const hiddenLength = computed(() => {
  return properties.value.length - visibleProperties.value.length
})

function init() {
  values.value = currentNote.value.properties || {}
  getProperties()
  getDataSource()
}

function updateShowProperties() {
  showProperties.value = showAll.value ? properties.value : visibleProperties.value
}

function fillValues() {
  for (const item of properties.value) {
    switch (item.type) {
      case 'multiSelect': {
        let v = values.value[item.name]
        if (v) {
          if (typeof v === 'string') {
            v = v.split(',')
          }
        } else {
          v = []
        }
        values.value[item.name] = v
        break
      }
      case 'checkbox':
        values.value[item.name] = values.value[item.name] ?? false
        break
      default:
        break
    }
  }
}

function onValuesChanged() {
  emit('propertyValues', values.value)
}

/**
 * Notify database properties changed
 */
function onPropertiesChanged() {
  emit('propertyChanged', properties.value)
}

function onSubscribe(meta: CollabMeta) {
  if (meta.type === 'properties' && meta.source === props.dataSourceId) {
    properties.value = meta.data
  }
}

function getDataSource() {
  dataSourceService.get(props.dataSourceId).then(res => {
    dataSource.value = res
  })
}

function getProperties() {
  dataPropertyService.query({
    pageSize: 100,
    condition: {
      dataSourceId: props.dataSourceId
    },
    sort: {
      sortKey: 'asc'
    }
  }).then(res => {
    properties.value = res.list
    fillValues()
  })
}

function onAddProperty(val: Indexable) {
  properties.value.push(val)
  onPropertiesChanged()
}

function onDuplicateProperty(val: Indexable) {
  const { dataSourceId, type, icon, label, config } = val
  dataPropertyService.save({
    dataSourceId,
    type,
    icon,
    label,
    config,
    name: getNewPropertyId(),
    sortKey: getNewSortKey(properties.value as any)
  }).then(res => {
    onAddProperty(res)
  })
}

function onDeleteProperty(id: string) {
  const idx = properties.value.findIndex(p => p.id === id)
  if (idx >= 0) {
    properties.value.splice(idx, 1)
    onPropertiesChanged()
  }
}

function onEditProperty(val: Indexable) {
  const idx = properties.value.findIndex(p => p.id === val.id)
  if (idx >= 0) {
    properties.value.splice(idx, 1, val)
    onPropertiesChanged()
  }
}

function onDragEnd(event: { oldIndex: number, newIndex: number }) {
  const movedItem = showProperties.value.at(event.newIndex)
  if (movedItem) {
    const sortKey = calcMovedOrderKey(showProperties.value as any, event.newIndex)
    if (sortKey) {
      dataPropertyService.update({
        id: movedItem.id,
        sortKey: sortKey
      }).then(res => {
        const idx = properties.value.findIndex(p => p.id === movedItem.id)
        if (idx >= 0) {
          properties.value.splice(idx, 1, res)
          properties.value.sort((a, b) => a.sortKey - b.sortKey)
        }
      })
    } else {
      // todo:  rebalance
    }
  }
}

watch(() => currentNote.value.id, (newValue) => {
  values.value = currentNote.value.properties || {}
  fillValues()
})

watch(() => currentNote.value.properties, (newValue) => {
  values.value = currentNote.value.properties || {}
  fillValues()
})

watch(properties, () => {
  updateShowProperties()
}, { deep: true })

watch(showAll, () => {
  updateShowProperties()
})

onBeforeMount(() => {
  init()

  unsubscriber.value = subscribeCollabEvent(CollabEvent.DATA_SOURCE, onSubscribe)
})

onBeforeUnmount(() => {
  if (unsubscriber.value) {
    unsubscriber.value()
  }
})
</script>

<style lang="scss">
.pi-database-row-properties {
  .property-table {
    gap: 2px;
    .property-row {
      gap: 6px;

      &:hover {
        .o-copy-btn {
          visibility: visible;
        }
      }

      .label-cell {
        min-width: 160px;
      }

      .value-cell {
        position: relative;
        &:has(.q-field--focused) {
          .o-copy-btn {
            display: none;
          }
        }

        .q-field {
          width: 100%;
        }
      }

      .o-copy-btn {
        visibility: hidden;
      }
    }
  }
  .q-btn.property {
    width: 160px;
    padding: 4px 8px;
    border-radius: 6px;

    .q-btn__content {
      justify-content: start;

      .q-icon {
        font-size: 1.3rem;
        margin-right: 6px;
      }
    }
  }

  footer {
    margin-bottom: 1rem;
    padding-bottom: 8px;
    border-bottom: solid 1px var(--q-accent);
  }
}
</style>
