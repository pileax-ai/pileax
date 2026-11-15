<template>
  <div role="cell" class="grid-cell">
    <!-- Action -->
    <template v-if="propertyType === 'actions'">
      <template v-if="row.depth === 0">
        <q-btn icon="o_delete" flat @click="onDelete" />
      </template>
    </template>

    <!-- Others -->
    <div v-else class="cell-content pi-database-property-fields">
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
        <div class="display" v-else>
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
import OInput from 'components/database/properties/fields/OInput.vue'

const props = defineProps<{
  cell: Cell<any, any>
  row: Row<any, any>
  table: Table<any, any>
}>()
const emit = defineEmits(['open'])

const columnMeta = computed(() => props.cell.column.columnDef.meta as any)
const propertyType = computed(() => columnMeta.value?.propertyType ?? 'text')
const property = computed(() => ({}))

const editable = computed(() => columnMeta.value?.editable === true)
const isPrimaryColumn = computed(() => columnMeta.value?.isPrimaryColumn === true)
const iconValue = computed<string>(() => {
  const field = columnMeta.value?.iconField as string | undefined
  if (!field) return ''
  const raw = props.row.original?.[field]
  return raw == null ? defaultIcon.value : String(raw)
})

const defaultIcon = computed(() => {
  const id = props.cell.column.id
  switch (id) {
    case 'pageTitle':
      return 'mdi-file-outline'
    default:
      return 'mdi-database-outline'
  }
})

const isEditing = ref(false)
const editorRef = ref<HTMLInputElement | HTMLSelectElement | null>(null)

const rawValue = computed(() => props.cell.getValue())

const displayValue = computed<string>(() => {
  const formatter = columnMeta.value?.format
  if (typeof formatter === 'function') {
    const formatted = formatter(rawValue.value, props.row.original)
    return formatted == null || formatted === '' ? '—' : String(formatted)
  }
  const v = rawValue.value
  return v == null || v === '' ? '—' : v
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

function onDelete() {
  // todo
}
</script>
