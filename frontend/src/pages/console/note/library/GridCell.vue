<template>
  <div role="cell" class="grid-cell">
    <div class="cell-content pi-database-property-fields"
         :class="{ 'clickable': columnMeta?.clickable, 'tree-cell': isTreeColumn }"
         @click="onClick">
      <!-- Tree -->
      <template v-if="isTreeColumn">
        <span class="tree-indent" :style="{ width: `${row.depth * 20}px` }" v-if="row.depth" />
        <q-btn class="tree-toggle" flat
               @click.stop="emit('expand')"
               v-if="row.getCanExpand()">
          <o-icon name="icon-details_arrow" :class="row.getIsExpanded() ? '' : 'rotate-270'" />
        </q-btn>
        <span v-else class="tree-toggle-spacer" />
      </template>

      <!-- Icon -->
      <div v-if="iconValue" class="cell-icon">
        <o-icon :name="iconValue" />
      </div>

      <!-- Number -->
      <template v-if="propertyType === 'number'">
        <input
          v-if="editable && isEditing"
          ref="editorRef"
          type="number"
          class="cell-editor"
          :value="rawValue ?? ''"
          @blur="commit(rawValue)"
          @keydown.enter="commit(($event.target as HTMLInputElement).value)"
          @keydown.esc="exitEdit"
        />
        <span v-else class="cell-text" @click="enterEdit">
        {{ rawValue ?? '—' }}
      </span>
      </template>

      <!-- Default -->
      <template v-else>
        <template v-if="editable">
          <o-input
            :property="property"
            v-if="isEditing"
            ref="editorRef"
            type="text"
            class="cell-editor"
            :model-value="rawValue as any"
            @blur="commit(($event.target as HTMLInputElement).value)"
            @keydown.enter="commit(($event.target as HTMLInputElement).value)"
            @keydown.esc="exitEdit"
            borderless
          />
          <div v-else class="cell-text display" @click="enterEdit">
            <div class="value">
              {{ displayValue }}
            </div>
          </div>
        </template>
        <div class="display"
             :class="{ 'clickable': columnMeta?.clickable, 'text-tertiary': !rawValue }"
             v-else>
          <div class="value">
            {{ displayValue }}
          </div>
        </div>
      </template>

      <template v-if="isPrimaryColumn">
        <div class="row items-center cell-actions primary">
          <q-btn class="open" flat
                 @click.stop="emit('open')">
            <o-icon name="icon-peek-side" />
            <span class="label">{{ $t('open') }}</span>
          </q-btn>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import type { Cell, Row, Table } from '@tanstack/vue-table'
import { NoteDefaultIcon } from 'core/constants/constant'
import { router } from 'src/router'
import OInput from 'components/database/properties/fields/OInput.vue'
import useCommon from 'core/hooks/useCommon'

const props = defineProps<{
  cell: Cell<any, any>
  row: Row<any, any>
  table: Table<any, any>
}>()
const emit = defineEmits(['open', 'expand'])

const { t } = useCommon()
const columnMeta = computed(() => props.cell.column.columnDef.meta as any)
const propertyType = computed(() => columnMeta.value?.propertyType ?? 'text')
const property = computed(() => ({}))

const editable = computed(() => columnMeta.value?.editable === true)
const isPrimaryColumn = computed(() => columnMeta.value?.isPrimaryColumn === true)
const isTreeColumn = computed(() => columnMeta.value?.isTreeColumn === true)

const defaultIcon = computed(() => {
  const id = props.cell.column.id
  switch (id) {
    case 'userName':
      return 'o_person'
    default:
      return NoteDefaultIcon
  }
})

const defaultValue = computed(() => {
  const id = props.cell.column.id
  switch (id) {
    case 'title':
      return t('data.database.newPage')
    default:
      return '--'
  }
})

const isEditing = ref(false)
const editorRef = ref<HTMLInputElement | HTMLSelectElement | null>(null)

const iconValue = computed<string>(() => {
  const field = columnMeta.value?.iconField as string | undefined
  if (!field) return ''
  const raw = props.row.original?.[field]
  return raw == null ? defaultIcon.value : String(raw)
})
const rawValue = computed(() => props.cell.getValue())
const displayValue = computed<string>(() => {
  const formatter = columnMeta.value?.format
  if (typeof formatter === 'function') {
    const formatted = formatter(rawValue.value, props.row.original)
    return formatted == null || formatted === '' ? '' : String(formatted)
  }
  const v = rawValue.value
  return v == null || v === '' ? defaultValue.value : v
})

async function enterEdit() {
  isEditing.value = true
  await nextTick()
  editorRef.value?.focus()
}

function exitEdit() {
  isEditing.value = false
}

function commit(value: unknown) {
  props.table.options.meta?.updateData?.(props.row.id, props.cell.column.id, value)
  isEditing.value = false
}

function onClick() {
  if (props.cell.column.id === 'parentTitle' && props.row.original.parent) {
    router.push({ name: 'note', params: { id: props.row.original.parent } })
  }
}
</script>

<style lang="scss">
.grid-cell {

}
</style>
