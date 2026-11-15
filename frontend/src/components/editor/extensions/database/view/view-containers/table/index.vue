<template>
  <div
    class="pi-database-table"
    role="table"
    :style="{ '--grid-template-columns': gridTemplateColumns }"
  >
    <!-- Header -->
    <div role="rowgroup" class="header-group">
      <draggable
        ref="draggableRef"
        v-for="headerGroup in table?.getHeaderGroups()"
        :key="headerGroup.id"
        :list="displayHeaders"
        item-key="id"
        tag="div"
        role="row"
        class="grid-row header-row"
        ghost-class="pi-draggable-ghost"
        chosen-class="pi-draggable-chosen"
        direction="horizontal"
        axis="x"
        :force-fallback="true"
        fallback-axis="x"
        fallback-on-body="true"
        fallback-class="pi-draggable-fallback"
        :animation="300"
        :filter="'.resize-handle'"
        :prevent-on-filter="false"
        @start="onColumnDragStart"
        @end="onColumnDragEnd"
      >
        <template #item="{ element: header }">
          <div role="columnheader"
               class="grid-cell header-cell"
               :data-column-id="header.column.id">
            <q-icon :name="getHeaderIcon(header)" size="1.2rem" class="header-icon" />
            <div class="header-label">
              <FlexRender
                v-if="!header.isPlaceholder"
                :header="header"
              />
            </div>

            <div
              v-if="header.column.getCanResize() && !isDragging"
              class="resize-handle"
              :class="{ 'is-resizing': header.column.getIsResizing() }"
              @click.stop
              @dblclick.stop="onAutoFitColumn(header)"
              @mousedown.stop="header.getResizeHandler()?.($event)"
              @touchstart.stop="header.getResizeHandler()?.($event)"
            />

            <header-menu :header="header as any"
                         @action="emit('action', $event)" />
          </div>
        </template>

        <template #footer>
          <div role="columnheader"
               class="header-cell add-column-cell text-tips">
            <q-btn icon="add" flat />
            <q-btn icon="more_horiz" flat>
              <view-settings v-bind="props"
                             default-view="visibility"
                             class="pi-menu show-side-icon" />
            </q-btn>
          </div>
        </template>
      </draggable>
    </div>

    <template v-if="rows.length">

      <!-- Data Row -->
      <div role="rowgroup" class="data-group">
        <div
          v-for="(row, index) in rows"
          :key="index"
          role="row"
          class="grid-row data-row"
          :class="{ 'active': row.id === currentNote?.id, 'empty': row.id === '' }"
        >
          <template
            v-for="cell in row.getVisibleCells()"
            :key="cell.id"
          >
            <grid-cell v-bind="props"
                       :data-column-id="cell.column.id"
                       :cell="cell"
                       :row="row as any"
                       :table="table as any"
                       :data-source="activeView.source"
                       @open="emit('open-row', row)" />
          </template>
        </div>
      </div>

      <!-- Load more -->
      <div v-if="targetRole === 'note' && false">
        <q-chip icon="arrow_downward" class="add-row-btn text-tertiary"
                v-if="rows[0]?.id">
          Load More
        </q-chip>
      </div>

      <!-- Add Row -->
      <div>
        <q-chip icon="add" class="add-row-btn text-tertiary"
                @click="emit('new-row')"
                v-if="rows[0]?.id">
          {{ $t('data.database.newPage') }}
        </q-chip>
      </div>
    </template>

    <o-no-data :message="$t('query.noRecords')" image v-else />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { FlexRender, Header } from '@tanstack/vue-table'
import draggable from 'vuedraggable'

import GridCell from './GridCell.vue'
import HeaderMenu from './HeaderMenu.vue'
import ViewSettings from '../../view-tabs/view-settings/index.vue'

import useRowNote from 'src/hooks/useRowNote'
import { databaseProps, databaseViewProps, ColumnMeta } from 'src/types/database'
import { iconByType } from 'src/utils/database'

const props = defineProps({
  ...databaseProps,
  ...databaseViewProps,
  targetRole: {
    type: String,
    required: true
  }
})
const emit = defineEmits(['action', 'open-row', 'new-row'])

const { currentNote } = useRowNote()
const displayHeaders = ref<Header<any, any, any>[]>([])
const draggableRef = ref<any>(null)
const isDragging = ref(false)

function getHeaderIcon(header: any): string {
  const meta = header.column.columnDef.meta as ColumnMeta | undefined
  if (meta?.headerIcon) return meta.headerIcon
  return iconByType(meta?.propertyType)
}

function onColumnDragStart(evt: any) {
  isDragging.value = true
}

function onColumnDragEnd(evt: { oldIndex?: number; newIndex?: number }) {
  isDragging.value = false
  const { oldIndex, newIndex } = evt
  if (oldIndex == null || newIndex == null || oldIndex === newIndex) return

  const visibleIds = displayHeaders.value.map((h) => h.column.id)
  const allIds = props.table?.getAllLeafColumns().map((c) => c.id)
  if (allIds) {
    const visibleSet = new Set(visibleIds)
    const nextOrder: string[] = []
    let vi = 0
    for (const id of allIds) {
      if (visibleSet.has(id)) {
        nextOrder.push(visibleIds[vi++] ?? id)
      } else {
        nextOrder.push(id)
      }
    }

    props.table?.setColumnOrder(nextOrder)
  }
}

function syncDisplayHeaders() {
  const groups = props.table?.getHeaderGroups()
  if (groups) {
    const groupList: any[] = Array.isArray(groups)
      ? groups
      : Object.values(groups as Record<string, any>)

    displayHeaders.value = groupList.flatMap((g) => g?.headers ?? [])
  }
}

// todo
function measureContentWidth(el: HTMLElement): number {
  const clone = el.cloneNode(true) as HTMLElement
  clone.style.cssText = `
    position: absolute;
    visibility: hidden;
    pointer-events: none;
    top: -9999px;
    left: -9999px;
    width: max-content;
    max-width: none;
    white-space: nowrap;
    overflow: visible;
  `
  document.body.appendChild(clone)
  const width = clone.getBoundingClientRect().width
  document.body.removeChild(clone)
  return width
}

const MIN_COL_WIDTH = 60
const MAX_COL_WIDTH = 800
const CELL_PADDING = 16   // 左右 padding 各 8px

function onAutoFitColumn(header: any) {
  const columnId = header.column.id
  let maxContentWidth = 0

  document
    .querySelectorAll<HTMLElement>(`[data-column-id="${columnId}"]`)
    .forEach((cell) => {
      const content = cell.querySelector<HTMLElement>(
        '.header-label, .cell-content, .cell-text, .cell-tags',
      )
      if (!content) return

      const width = measureContentWidth(content)
      maxContentWidth = Math.max(maxContentWidth, width)
    })

  if (!maxContentWidth) return

  const newWidth = Math.min(
    Math.max(maxContentWidth + CELL_PADDING, MIN_COL_WIDTH),
    MAX_COL_WIDTH,
  )

  props.table?.setColumnSizing((prev) => ({
    ...prev,
    [columnId]: newWidth,
  }))
}

watch(() => props.columns, () => {
  syncDisplayHeaders()
}, { immediate: true })

watch(() => props.table?.getVisibleLeafColumns(), () => {
  syncDisplayHeaders()
})

onMounted(() => {
  //
})
</script>

<style lang="scss">
.pi-database-table {
}
</style>
