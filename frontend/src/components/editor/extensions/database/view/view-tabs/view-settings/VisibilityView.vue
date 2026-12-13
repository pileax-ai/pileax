<template>
  <o-child-section class="visibility-view"
                   :title="$t('data.property.visibility')"
                   @back="emit('back')">
    <q-input v-model="term" class="pi-database-field"
             outlined dense v-if="false" />

    <q-item-label class="q-mt-md text-readable">
      <div>{{ $t('data.property.visible') }} ({{visibleColumns.length}})</div>
    </q-item-label>
    <draggable :list="visibleColumns"
               item-key="name"
               tag="div"
               ghost-class="pi-draggable-ghost"
               chosen-class="pi-draggable-chosen"
               direction="horizontal"
               :animation="300"
               @end="onDragEnd">
      <template #item="{ element: item }">
        <q-item icon="drag_indicator" class="o-common-item drag-item dense">
          <q-item-section avatar>
            <q-avatar class="themed">
              <o-icon name="drag_indicator" size="1.2rem" />
            </q-avatar>
          </q-item-section>
          <q-item-section>
            <div class="row" :class="{ 'text-disabled': !item.visible }">
              <o-icon :name="(item.meta as ColumnMeta)?.headerIcon" />
              <span class="q-ml-xs">{{ item.label }}</span>
            </div>
          </q-item-section>
          <q-item-section side>
            <o-icon :name="item.visible ? 'visibility' : 'visibility_off'"
                    color="toggle cursor-pointer"
                    size="1.2rem"
                    :class="{ 'text-disabled': !item.visible }"
                    :disabled="(item.meta as ColumnMeta)?.isPrimaryColumn"
                    @click="toggleVisibility(item)" />
          </q-item-section>
        </q-item>
      </template>
    </draggable>

    <q-item-label class="q-mt-md text-readable">
      <div>{{ $t('data.property.hidden') }} ({{invisibleColumns.length}})</div>
    </q-item-label>
    <draggable :list="invisibleColumns"
               item-key="name"
               tag="div"
               ghost-class="pi-draggable-ghost"
               chosen-class="pi-draggable-chosen"
               direction="horizontal"
               :animation="300"
               @end="onDragEnd">
      <template #item="{ element: item }">
        <q-item icon="drag_indicator" class="o-common-item drag-item dense">
          <q-item-section avatar>
            <q-avatar class="themed">
              <o-icon name="drag_indicator" size="1.2rem" />
            </q-avatar>
          </q-item-section>
          <q-item-section>
            <div class="row" :class="{ 'text-disabled': !item.visible }">
              <o-icon :name="(item.meta as ColumnMeta)?.headerIcon" />
              <span class="q-ml-xs">{{ item.label }}</span>
            </div>
          </q-item-section>
          <q-item-section side>
            <o-icon :name="item.visible ? 'visibility' : 'visibility_off'"
                    color="toggle cursor-pointer"
                    size="1.2rem"
                    :class="{ 'text-disabled': !item.visible }"
                    :disabled="(item.meta as ColumnMeta)?.isPrimaryColumn"
                    @click="toggleVisibility(item)" />
          </q-item-section>
        </q-item>
      </template>
    </draggable>
  </o-child-section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue'
import draggable from 'vuedraggable'

import OChildSection from 'core/page/section/OChildSection.vue'
import { ColumnMeta, databaseProps, databaseViewProps } from 'src/types/database'
import { ColumnDef, ColumnOrderState } from '@tanstack/vue-table'
import useDatabaseView from 'src/hooks/useDatabaseView'

const props = defineProps({
  ...databaseProps,
  ...databaseViewProps,
})
const emit = defineEmits(['back', 'next'])

const { getColumnId, getLabel } = useDatabaseView()
const term = ref('')
const columnOrder = shallowRef<ColumnOrderState>([])
const columns = ref<Indexable[]>([])
const visibleColumns = ref<Indexable[]>([])
const invisibleColumns = ref<Indexable[]>([])

function updateColumns() {
  if (columnOrder.value.length) {
    columns.value = columnOrder.value.map(c => {
      const item = props.columns?.find(col => getColumnId(col) === c) ?? {} as ColumnDef<any, any, any>
      return item.header
        ? {
          ...item,
          visible: isVisible(item),
          label: getLabel(item),
        }
        : {} as any
    })
  } else {
    columns.value = props.columns?.map(item =>({
      ...item,
      visible: isVisible(item),
      label: getLabel(item),
    }))
  }
  visibleColumns.value = columns.value.filter(c => c.visible)
  invisibleColumns.value = columns.value.filter(c => !c.visible)
}

function isVisible(col: ColumnDef<any, any, any>) {
  const id = getColumnId(col)
  const column = props.table?.getColumn(id)
  return column?.getIsVisible() ?? true
}

function toggleVisibility(col: ColumnDef<any, any, any>) {
  const id = getColumnId(col)
  const column = props.table?.getColumn(id)
  column?.toggleVisibility()
  updateColumns()
}

function onDragEnd(event: { oldIndex: number, newIndex: number }) {
  const newColumns = [...visibleColumns.value, ...invisibleColumns.value]
  const newColumnOrder = newColumns.map(c => getColumnId(c as any))
  props.dbActions.updateColumnOrder(newColumnOrder)
  columnOrder.value = newColumnOrder
}

onMounted(() => {
  columnOrder.value = props.table!.atoms.columnOrder.get()
  updateColumns()
})
</script>

<style lang="scss">
.visibility-view {
}
</style>
