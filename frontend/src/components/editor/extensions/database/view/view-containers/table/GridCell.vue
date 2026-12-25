<template>
  <div role="cell"
       class="grid-cell"
       :class="propertyType"
       @click="enterEdit">

    <!-- Actions: todo -->
    <template v-if="propertyType === 'actions'">
      <button
        class="row-delete"
        title="Delete"
        @click.stop="table.options.meta?.deleteRow?.(row.id)"
      >
        ×
      </button>
    </template>

    <!-- Other types -->
    <div v-else class="cell-content pi-database-property-fields">
      <!-- Icon -->
      <div v-if="iconValue" class="cell-icon">
        <o-icon :name="iconValue" />
      </div>

      <!-- Select / Multi-Select -->
      <template v-if="['select', 'multiSelect'].includes(propertyType)">
        <div v-if="!isEditing" class="cell-tags">
          <o-chip v-for="v in displayValues" :key="v"
                  v-bind="getArrayItem(options, v)"
                  square dense />
          <span v-if="!displayValues.length" class="placeholder"></span>
        </div>
        <o-select :model-value="displayValue"
                  class="cell-editor"
                  :options="options"
                  autofocus
                  dense outlined multiple
                  popup-on-focus
                  @blur="exitEdit"
                  @update:modelValue="onSelectChange" v-else />
      </template>

      <!-- Relation -->
      <template v-else-if="['relation'].includes(propertyType)">
        <div v-if="!isEditing" class="cell-tags">
          <o-chip v-for="v in displayValues" :key="v"
                  v-bind="getArrayItem(options, v)"
                  square dense />
          <span v-if="!displayValues.length" class="placeholder"></span>
        </div>
        <o-relation :model-value="displayValue"
                  class="cell-editor"
                  :options="options"
                  autofocus
                  dense outlined multiple
                  popup-on-focus
                  @blur="exitEdit"
                  @update:modelValue="onSelectChange" v-else />
      </template>

      <!-- Time -->
      <template v-else-if="['createTime', 'updateTime'].includes(propertyType)">
        <o-date-input :property="property"
                      :model-value="rawValue as string"
                      dense outlined readonly />
      </template>

      <!-- Checkbox -->
      <template v-else-if="propertyType === 'checkbox'">
        <q-checkbox
          ref="editorRef"
          class="cell-checkbox"
          :model-value="rawValue ?? ''"
        />
      </template>

      <!-- Number -->
      <template v-else-if="propertyType === 'number'">
        <o-number-input
          v-if="editable"
          :class="{ 'cell-editor': isEditing }"
          :model-value="Number(rawValue as any)"
          :property="property"
          borderless
          @blur="commit(($event.target as HTMLInputElement).value)"
        />
      </template>

      <!-- Url -->
      <template v-else-if="propertyType === 'url'">
        <o-url-input
          v-if="editable"
          :class="{ 'cell-editor': isEditing }"
          :model-value="rawValue as any"
          :property="property"
          borderless
          @blur="commit(($event.target as HTMLInputElement).value)"
        />
      </template>

      <!-- Email/Phone -->
      <template v-else-if="['email', 'phone'].includes(propertyType)">
        <o-input
          v-if="editable"
          ref="editorRef"
          :class="{ 'cell-editor': isEditing }"
          :model-value="rawValue as any"
          :property="property"
          borderless
          @blur="commit(($event.target as HTMLInputElement).value)"
        />
      </template>

      <!-- Secret -->
      <template v-else-if="['secret'].includes(propertyType)">
        <o-secret-input
          ref="secretInputRef"
          v-if="editable"
          :class="{ 'cell-editor': isEditing }"
          :model-value="rawValue as any"
          v-model:revealed="secretRevealed"
          :property="property"
          :data-source="dataSource"
          borderless
          @cancel="isEditing = false"
          @blur="commit(($event.target as HTMLInputElement).value)"
        />
      </template>

      <!-- Default: text -->
      <template v-else>
        <o-input
          :property="property"
          v-if="editable && isEditing"
          ref="editorRef"
          type="text"
          :class="{ 'cell-editor': isEditing }"
          :model-value="rawValue as any"
          @blur="commit(($event.target as HTMLInputElement).value)"
          @keydown.enter="commit(($event.target as HTMLInputElement).value)"
          @keydown.esc="exitEdit"
          borderless autofocus
        />
        <div class="cell-text display"
             :class="{ 'text-tertiary': !rawValue }"
             v-else>
          <div class="value" v-if="row.id">
            {{ displayValue }}
          </div>
          <div class="row items-center text-tips cell-empty" @click="emit('open')" v-else>
            <q-icon name="add"/>
            <span>{{ $t('data.database.newPage') }}</span>
          </div>
        </div>
      </template>

      <template v-if="isPrimaryColumn">
        <div class="row items-center cell-actions primary" v-if="row.id">
          <q-btn class="open" flat
                 @click.stop="emit('open')">
            <o-icon name="icon-peek-side" />
            <span class="label">{{ $t('open') }}</span>
          </q-btn>
        </div>
      </template>
      <template v-else-if="['email', 'number', 'phone', 'text', 'url'].includes(propertyType)">
        <div class="row items-center cell-actions" v-if="rawValue">
          <o-copy-btn :value="`${rawValue}`" @click.stop flat />
        </div>
      </template>
      <template v-else-if="['secret'].includes(propertyType)">
        <div class="row items-center cell-actions" v-if="rawValue">
          <q-btn :icon="secretRevealed ? 'visibility_off' : 'visibility'" size="0.6rem"
                 class="text-readable"
                 flat
                 @click.stop="onToggleReveal" />
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, PropType, ref } from 'vue'
import type { Cell, Row, Table } from '@tanstack/vue-table'
import { NoteDefaultIcon } from 'core/constants/constant'
import { DatabaseViewProps } from 'src/types/database'
import { getArrayItem } from 'src/app/metadata'
import ODateInput from 'components/database/properties/fields/ODateInput.vue'
import ONumberInput from 'components/database/properties/fields/ONumberInput.vue'
import OSelect from 'components/database/properties/fields/OSelect.vue'
import OSecretInput from 'components/database/properties/fields/OSecretInput.vue'
import OUrlInput from 'components/database/properties/fields/OUrlInput.vue'
import OInput from 'components/database/properties/fields/OInput.vue'
import ORelation from 'components/database/properties/fields/ORelation.vue'
import useCommon from 'core/hooks/useCommon'

type Props = {
  cell: Cell<any, any>
  row: Row<any, any>
  table: Table<any, any>
  dataSource: Indexable
} & DatabaseViewProps

const props = defineProps<Props>()
const emit = defineEmits(['open'])

const { t } = useCommon()
const secretRevealed = ref(false)

const columnId = computed(() => props.cell.column.columnDef.id as string)
const columnMeta = computed(() => props.cell.column.columnDef.meta as any)
const propertyType = computed(() => columnMeta.value?.propertyType ?? 'text')
const property = computed(() => props.properties?.find(p => p.name === columnId.value) ?? {})
const options = computed(() => property.value.config?.options ?? [])

const editable = computed(() => columnMeta.value?.editable === true)
const isPrimaryColumn = computed(() => columnMeta.value?.isPrimaryColumn === true)
const isEditing = ref(false)
const editorRef = ref<HTMLInputElement | HTMLSelectElement | null>(null)
const secretInputRef = ref<InstanceType<typeof OSecretInput>>()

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
      return ''
  }
})
const iconValue = computed<string>(() => {
  const field = columnMeta.value?.iconField as string | undefined
  if (!field) return ''
  const raw = props.row.original?.[field]
  return raw == null ? defaultIcon.value : String(raw)
})
const rawValue = computed(() => props.cell.getValue())
const toDisplayString = (val: unknown): string => {
  if (typeof val === 'string') return val
  if (typeof val === 'number' || typeof val === 'boolean' || typeof val === 'bigint') {
    return String(val)
  }
  if (val == null) return ''
  try {
    return JSON.stringify(val) ?? ''
  } catch {
    return ''
  }
}

const displayValues = computed<string[]>(() => {
  const v = rawValue.value
  if (Array.isArray(v)) {
    return v.map(toDisplayString).filter(Boolean)
  }
  if (v == null || v === '') return []
  return [toDisplayString(v)]
})

const displayValue = computed<string>(() => {
  const formatter = columnMeta.value?.format
  if (typeof formatter === 'function') {
    const formatted = formatter(rawValue.value, props.row.original)
    return formatted == null || formatted === '' ? '' : String(formatted)
  }
  const v = rawValue.value
  return v == null || v === '' ? defaultValue.value : toDisplayString(v)
})

function enterEdit() {
  // todo
  // isEditing.value = true
  // nextTick(() => editorRef.value?.focus())
}

function exitEdit() {
  isEditing.value = false
}

function commit(value: unknown) {
  props.table.options.meta?.updateData?.(props.row.id, props.cell.column.id, value)
  isEditing.value = false
}

function onSelectChange(val: any) {
  // const target = event.target as HTMLSelectElement
  // if (propertyType.value === 'multiSelect') {
  //   const selected = Array.from(target.selectedOptions).map((o) => o.value)
  //   commit(selected)
  // } else {
  //   commit(target.value)
  // }
  commit(val)
  exitEdit()
}

function onToggleReveal() {
  secretInputRef?.value?.toggleReveal()
}
</script>
