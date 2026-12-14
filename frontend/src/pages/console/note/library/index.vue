<template>
  <o-database-page class="page-note-library"
                   :rows="rows"
                   :current-row="currentRow"
                   v-model:side="side"
                   scrollable
                   @side-close="onSideClosed"
                   @side-action="onSideAction">
    <section class="row justify-center">
      <o-common-card class="library-card" header padding>
        <template #header>
          <div class="name">
            {{ $t('library') }}
          </div>
        </template>

        <template #right>
          <q-btn icon="add"
                 :label="$t('data.database.newPage')"
                 class="bg-primary text-white" flat @click="addNote" />
        </template>

        <section class="row justify-between items-center text-readable pi-database-views">
          <div>
            <q-tabs v-model="tab"
                    align="left"
                    active-color="info"
                    active-bg-color="tips"
                    class="text-readable"
                    inline-label @update:modelValue="query">
              <template v-for="(item, index) in tabs" :key="index">
                <q-tab v-bind="item" v-if="item.show" />
              </template>
            </q-tabs>
          </div>
          <div class="row settings">
            <q-input ref="searchRef"
                     v-model="searchTerm"
                     debounce="800"
                     :placeholder="$t('typeToSearch')"
                     borderless
                     autofocus
                     clearable
                     :class="{ 'active': searchActive }"
                     @update:modelValue="query">
              <template #prepend>
                <q-btn icon="search" flat @click="toggleSearch" />
              </template>
            </q-input>
          </div>
        </section>

        <div class="pi-database-container">
          <div
            class="pi-database-table"
            :class="{ 'side-shown': side.show }"
            role="table"
            :style="{ '--grid-template-columns': gridTemplateColumns }"
            v-if="rows.length"
          >
            <div role="rowgroup" class="header-group">
              <div
                v-for="headerGroup in table.getHeaderGroups()"
                :key="headerGroup.id"
                role="row"
                class="grid-row header-row"
              >
                <div
                  v-for="header in headerGroup.headers"
                  :key="header.id"
                  role="columnheader"
                  class="grid-cell header-cell"
                >
                  <q-icon :name="getHeaderIcon(header)" size="1.2rem" class="header-icon" />
                  <div class="header-label">
                    <FlexRender
                      v-if="!header.isPlaceholder"
                      :header="header"
                    />
                  </div>

                  <div
                    v-if="header.column.getCanResize()"
                    class="resize-handle"
                    :class="{ 'is-resizing': header.column.getIsResizing() }"
                    @mousedown="header.getResizeHandler()?.($event)"
                    @touchstart="header.getResizeHandler()?.($event)"
                  />
                </div>
              </div>
            </div>

            <div role="rowgroup" class="data-group">
              <div
                v-for="row in rows"
                :key="row.id"
                role="row"
                class="grid-row data-row"
                :class="{ 'active': row.id === currentRow?.id }"
              >
                <template
                  v-for="cell in row.getVisibleCells()"
                  :key="cell.id"
                >
                  <grid-cell :cell="cell"
                             :row="row as any"
                             :table="table as any"
                             @open="onOpen(row)"
                             @expand="onToggleExpand(row)" />
                </template>
              </div>
            </div>
          </div>
          <o-no-data image v-else />
        </div>

      </o-common-card>
    </section>
  </o-database-page>
</template>

<script setup lang="ts">
import { computed, onActivated, onDeactivated, reactive, ref } from 'vue'
import { QInput } from 'quasar'
import ODatabasePage from 'components/note/ODatabasePage.vue'
import GridCell from './GridCell.vue'

import {
  tableFeatures,
  metaHelper,
  useTable,
  FlexRender,
  columnSizingFeature,
  columnResizingFeature,
  columnVisibilityFeature,
  rowExpandingFeature,
  createExpandedRowModel,
  ExpandedState,
} from '@tanstack/vue-table'
import type { ColumnDef } from '@tanstack/vue-table'
import useNote from 'src/hooks/useNote'
import useSide from 'src/hooks/useSide'
import { timeMulti } from 'core/utils/dayjs'
import { noteService } from 'src/api/service/remote'
import useCommon from 'core/hooks/useCommon'
import useWorkspace from 'src/hooks/useWorkspace'

const { t } = useCommon()
const { noteSideWidth, addNote, } = useNote()
const { side, closeSide } = useSide()
const { workspace } = useWorkspace()

const tab = ref('recent')
const searchRef = ref<InstanceType<typeof QInput>>()
const searchTerm = ref('')
const searchActive = ref(false)
const currentRow = ref<Indexable>({})
const data = ref<Indexable[]>([])
const expanded = ref<ExpandedState>({})
const tableState = reactive({
  expanded: {} as ExpandedState,
})

function toggleSearch() {
  searchActive.value = !searchActive.value
  if (searchActive.value) {
    searchRef.value?.focus()
  }
}

function onOpen(row: any) {
  side.value = {
    ...side.value,
    show: true,
    position: 'right',
    style: {
      width: noteSideWidth.value,
      minWidth: '600px'
    }
  }
  currentRow.value = row
}

function onSideClosed() {
  currentRow.value = {}
}

function onSideAction(action: Indexable) {
  let currentIndex = -1
  switch (action.action) {
    case 'previous':
      currentIndex = currentRow.value.index
      if (currentIndex > 0) {
        currentRow.value = rows.value[currentIndex - 1] ?? {}
      }
      break
    case 'next':
      currentIndex = currentRow.value.index
      if (currentIndex >= 0 && currentIndex < rows.value.length - 1) {
        currentRow.value = rows.value[currentIndex + 1] ?? {}
      }
      break
  }
}

// 1. Define the shape of your data
type Row = {
  id: string
  title: string
  icon: string
  userName: string
  userAvatar: string
  parentTitle?: string
  parentIcon?: string
  createTime: string
  updateTime: string
  hasChildren: boolean
  children?: Row[]
  childrenLoaded?: boolean
  childrenLoading?: boolean
}

interface ColumnMeta {
  propertyType:
    | 'text'
    | 'number'
    | 'date'
    | 'actions'
  editable?: boolean
  isTreeColumn?: boolean
  isPrimaryColumn?: boolean
  iconField?: keyof Row
  headerIcon?: string
  format?: (value: unknown, row: Row) => string
  clickable?: boolean
}

const features = tableFeatures({
  columnSizingFeature,
  columnResizingFeature,
  columnVisibilityFeature,
  rowExpandingFeature,
  expandedRowModel: createExpandedRowModel(),
  tableMeta: metaHelper<{
    updateData: (rowId: string, columnId: string, value: unknown) => void
    deleteRow: (rowId: string) => void
  }>(),
})

const tabs = computed(() => {
  return [
    { label: t('recent'), name: 'recent', icon: 'schedule', show: true },
    { label: t('favorite'), name: 'favorite', icon: 'star', show: true },
    { label: t('workspace.types.personal'), name: 'personal', icon: 'person', show: true },
    { label: t('workspace.types.team'), name: 'team', icon: 'domain', show: workspace.value.type === 'team' },
    { label: t('share'), name: 'shared', icon: 'share', show: true },
  ]
})

function updateData(rowId: string, columnId: string, value: unknown) {
  console.log('update')
}

function deleteRow(rowId: string) {
  console.log('delete')
}

const columns = computed<Array<ColumnDef<typeof features, Row, any>>>(() => {
  return [
    {
      accessorKey: 'title',
      header: t('name'),
      meta: {
        propertyType: 'text',
        headerIcon: 'mdi-format-letter-case',
        // editable: true,
        isPrimaryColumn: true,
        isTreeColumn: true,
        iconField: 'icon',
      } satisfies ColumnMeta,
      size: 260,
      minSize: 160,
    },
    {
      accessorKey: 'userName',
      header: t('creator'),
      meta: {
        propertyType: 'text',
        headerIcon: 'o_person',
        iconField: 'userAvatar',
      } satisfies ColumnMeta,
      size: 120,
      minSize: 60,
    },
    {
      accessorKey: 'parentTitle',
      header: t('source'),
      meta: {
        propertyType: 'text',
        headerIcon: 'o_navigation',
        iconField: 'parentIcon',
        clickable: true,
      } satisfies ColumnMeta,
      size: 160,
      minSize: 60,
    },
    {
      accessorKey: 'createTime',
      header: t('data.propertyType.createTime'),
      meta: {
        propertyType: 'text',
        headerIcon: 'schedule',
        format: (value) => timeMulti(value as string).timestamp()
      } satisfies ColumnMeta,
      size: 160,
      minSize: 100,
    },
    {
      accessorKey: 'updateTime',
      header: t('data.propertyType.updateTime'),
      meta: {
        propertyType: 'text',
        headerIcon: 'schedule',
        format: (value) => timeMulti(value as string).timestamp()
      } satisfies ColumnMeta,
      size: 160,
      minSize: 100,
    },
  ]
})

const rows = computed(() => {
  void expanded.value
  void data.value
  return table.getRowModel().rows as Indexable[]
})

const gridTemplateColumns = computed(() =>
  table
    .getVisibleLeafColumns()
    .map((col) => `${col.getSize()}px`)
    .join(' '),
)

const table = useTable({
  features,
  columns: columns,
  data: data as any,
  meta: { updateData, deleteRow },
  defaultColumn: { minSize: 60, maxSize: 800 },
  columnResizeMode: 'onChange',
  getRowId: (row: Row) => row.id,
  getSubRows: (row: Row) => row.children,
  getRowCanExpand: (row) => row.original.hasChildren,
  state: tableState,
  autoResetExpanded: false,
  onExpandedChange: (updater) => {
    const next =
      typeof updater === 'function'
        ? updater(tableState.expanded)
        : updater
    tableState.expanded = next
    expanded.value = next
  },
})

function getHeaderIcon(header: any): string {
  const meta = header.column.columnDef.meta as ColumnMeta | undefined
  if (meta?.headerIcon) return meta.headerIcon
  return 'public'
}

const condition = computed(() => {
  switch (tab.value) {
    case 'favorite':
      return { favorite: 1 }
    case 'personal':
      return { scope: 1 }
    case 'team':
      return { scope: 2 }
    case 'shared':
      return { isActive: 1 }
    default:
      return {}
  }
})

function normalizeRow(item: Row): Row {
  return {
    ...item,
    children: [],
    childrenLoaded: !item.hasChildren,
    childrenLoading: false,
  }
}

function query() {
  const body = {
    pageSize: 100,
    condition: {
      ...condition.value,
      status: 1,
      title__icontains: searchTerm.value,
    },
    sort: {
      updateTime: 'desc'
    }
  }
  noteService.query(body).then(res => {
    data.value = res.list.map(normalizeRow)
  })
}

async function getChildren(parentId: string) {
  const body = {
    pageSize: 100,
    condition: {
      ...condition.value,
      status: 1,
      parent: parentId
    }
  }
  const res = await noteService.query(body)
  return res.list.map(normalizeRow)
}

async function onToggleExpand(row: any) {
  const original = row.original as Row

  if (row.getIsExpanded()) {
    row.toggleExpanded()
    return
  }

  if (
    original.hasChildren &&
    !original.childrenLoaded &&
    !original.childrenLoading
  ) {
    original.childrenLoading = true
    try {
      original.children = await getChildren(original.id)
      original.childrenLoaded = true
    } finally {
      original.childrenLoading = false
    }
    data.value = [...data.value]
  }

  row.toggleExpanded()
}

onActivated(query)

onDeactivated(() => {
  closeSide()
})
</script>

<style lang="scss">
.page-note-library {
  .o-common-card {
    width: 100%;
    max-width: 1200px;
    .card-content {
      padding: 0 1rem !important;
    }
    .card-header {
      padding: 1rem 1rem;
      height: unset;

      .name {
        font-size: 2.4rem;
      }
    }

    .q-separator {
      display: none;
    }
  }
}

</style>
