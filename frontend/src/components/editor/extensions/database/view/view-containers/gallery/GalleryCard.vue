<template>
  <article class="gallery-card"
           :class="{ active }"
           @click="emit('open')">
    <!-- Cover -->
    <div class="card-cover">
      <img v-if="cover"
           :src="cover"
           :alt="title"
           :style="{ objectPosition: `50% ${coverPosition}%` }"
           draggable="false" />

      <q-btn class="card-open" flat @click.stop="emit('open')">
        <o-icon name="icon-peek-side" />
        <span class="label">{{ $t('open') }}</span>
      </q-btn>
    </div>

    <!-- Body -->
    <div class="card-body">
      <div class="card-title">
        <o-icon :name="icon || NoteDefaultIcon" />
        <span class="title-text">{{ title }}</span>
      </div>

      <div class="card-properties" v-if="cardProperties.length">
        <div v-for="item in cardProperties"
             :key="item.id"
             class="card-property"
             :class="item.propertyType">
          <!-- Select / Multi-Select / Relation -->
          <template v-if="item.values.length">
            <o-chip v-for="v in item.values"
                    :key="v"
                    v-bind="getArrayItem(item.options, v)"
                    square dense />
          </template>

          <!-- Checkbox -->
          <template v-else-if="item.propertyType === 'checkbox'">
            <q-icon :name="item.value ? 'check_box' : 'check_box_outline_blank'"
                    class="checkbox-icon"
                    :class="{ checked: !!item.value }" />
          </template>

          <!-- Time / Number / Text / Url / Email / Phone / Secret -->
          <template v-else>
            <span class="property-text">{{ item.display }}</span>
          </template>
        </div>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Cell, Row } from '@tanstack/vue-table'

import useCommon from 'core/hooks/useCommon'
import useApi from 'src/hooks/useApi'
import { ColumnMeta } from 'src/types/database'
import { getArrayItem } from 'src/app/metadata'
import { timeMulti } from 'core/utils/dayjs'
import { NoteDefaultIcon } from 'core/constants/constant'

interface CardProperty {
  id: string
  propertyType: string
  value: unknown
  display: string
  values: string[]
  options: Indexable[]
}

const props = defineProps<{
  row: Row<any, any>
  properties: Indexable[]
  active?: boolean
}>()
const emit = defineEmits(['open'])

const { t } = useCommon()
const { getFileUrl } = useApi()

const note = computed<Indexable>(() => props.row.original ?? {})
const title = computed(() => note.value.title || t('data.database.newPage'))
const icon = computed(() => note.value.icon || '')

const cover = computed(() => {
  const path = note.value.contentCover || note.value.cover
  if (!path) return ''
  return path.startsWith('http') || path.startsWith('/image') ? path : getFileUrl(path)
})

const coverPosition = computed(() => {
  const position = Number(note.value.styles?.coverPosition)
  return Number.isFinite(position) ? position : 50
})

const cardProperties = computed<CardProperty[]>(() => {
  return props.row
    .getVisibleCells()
    .map(cell => buildProperty(cell))
    .filter((item): item is CardProperty => !!item)
})

function toDisplayString(val: unknown): string {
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

function toDisplayValues(val: unknown): string[] {
  if (Array.isArray(val)) {
    return val.map(toDisplayString).filter(Boolean)
  }
  if (val == null || val === '') return []
  return [toDisplayString(val)]
}

function formatDate(value: string, property: Indexable): string {
  const config = property?.config ?? {}
  const dateFormat = config.dateFormat || 'YYYY/MM/DD'
  const timeFormat = config.timeFormat || 'HH:mm'
  if (dateFormat === 'fromNow') {
    return timeMulti(value).fromNow()
  }
  return timeMulti(value, `${dateFormat} ${timeFormat}`).timestamp()
}

function buildProperty(cell: Cell<any, any>): CardProperty | null {
  const meta = cell.column.columnDef.meta as ColumnMeta | undefined
  if (!meta || meta.isPrimaryColumn) return null

  const propertyType = meta.propertyType ?? 'text'
  const id = cell.column.id
  const property = props.properties?.find(p => p.name === id) ?? {}
  const options = property.config?.options ?? []
  const value = cell.getValue()

  const item: CardProperty = {
    id,
    propertyType,
    value,
    display: '',
    values: [],
    options
  }

  if (['select', 'multiSelect', 'relation'].includes(propertyType)) {
    item.values = toDisplayValues(value)
    return item.values.length ? item : null
  }

  if (propertyType === 'checkbox') {
    return value === '' || value == null ? null : item
  }

  if (['createTime', 'updateTime', 'date'].includes(propertyType)) {
    if (!value) return null
    item.display = formatDate(toDisplayString(value), property)
    return item.display ? item : null
  }

  if (propertyType === 'secret') {
    if (value == null || value === '') return null
    item.display = '••••••'
    return item
  }

  const formatter = meta.format
  const formatted = typeof formatter === 'function'
    ? formatter(value, props.row.original)
    : value
  item.display = toDisplayString(formatted)
  return item.display ? item : null
}
</script>
