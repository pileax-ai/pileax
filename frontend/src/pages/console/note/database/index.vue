<template>
  <o-common-page class="page-note-database"
                 scrollable>
    <section class="row justify-center">
      <o-common-card class="library-card" header padding>
        <template #header>
          <div class="name">
            {{ $t('data.database._') }}
          </div>
        </template>

        <template #right>
          <q-btn icon="add"
                 :label="$t('data.database.new')"
                 class="bg-primary text-white"
                 flat
                 @click="addNote({ type: 'database' })" />
        </template>

        <section class="row justify-between items-center text-readable pi-database-views">
          <div>
            {{ $t('data.source._') }}
          </div>
          <div class="row settings">
            <q-input ref="searchRef"
                     v-model="condition.name__icontains"
                     :placeholder="$t('typeToSearch')"
                     debounce="800"
                     borderless
                     autofocus clearable
                     :class="{ 'active': searchActive }"
                     @update:model-value="query.onQuery">
              <template #prepend>
                <q-btn icon="search" flat @click="toggleSearch" />
              </template>
            </q-input>
          </div>
        </section>

        <div class="pi-database-container">
          <div
            class="pi-database-table"
            role="table"
            :style="{ '--grid-template-columns': gridTemplateColumns }"
            v-if="rows.length"
          >
            <!-- Header -->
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

            <!-- Data Rows -->
            <div role="rowgroup" class="data-group">
              <div
                v-for="row in rows"
                :key="row.id"
                role="row"
                class="grid-row data-row"
              >
                <template
                  v-for="cell in row.getVisibleCells()"
                  :key="cell.id"
                >
                  <grid-cell :cell="cell"
                                :row="row"
                                :table="table"
                                @open="onOpen(row)" />
                </template>
              </div>
            </div>
          </div>
          <o-no-data image v-else />
        </div>
      </o-common-card>
    </section>
  </o-common-page>
</template>

<script setup lang="ts">
import { computed, onActivated, ref } from 'vue'
import { QInput } from 'quasar'
import OCommonPage from 'core/page/template/OCommonPage.vue'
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
} from '@tanstack/vue-table'
import type { ColumnDef } from '@tanstack/vue-table'
import useNote from 'src/hooks/useNote'
import { timeMulti } from 'core/utils/dayjs'
import useQuery from 'src/hooks/useQuery'
import useCommon from 'core/hooks/useCommon'

const { t } = useCommon()
const { addNote, openNote } = useNote()
const {
  condition,
  query,
  table: tb,
  initQuery,
} = useQuery()

const searchRef = ref<InstanceType<typeof QInput>>()
const searchActive = ref(false)
const apiName = 'dataSource'

function toggleSearch() {
  searchActive.value = !searchActive.value
  if (searchActive.value) {
    searchRef.value?.focus()
  }
}

function onOpen(row: any) {
  console.log('open', row)
  openNote({ id: row.original.targetId }, { type: 'database', dataSourceId: row.id })
}

// 1. Define the shape of your data
type Row = {
  id: string
  databaseId: string
  name: string
  icon: string
  createTime: string
  updateTime: string
  pageTitle: string
  pageIcon: string
}

interface ColumnMeta {
  propertyType:
    | 'text'
    | 'number'
    | 'date'
    | 'actions'
  editable?: boolean
  isPrimaryColumn?: boolean
  iconField?: keyof Row
  headerIcon?: string
  format?: (value: unknown, row: Row) => string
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

const data = computed(() => {
  return tb.value.rows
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
      accessorKey: 'name',
      header: t('name'),
      meta: {
        propertyType: 'text',
        headerIcon: 'mdi-format-letter-case',
        editable: true,
        isPrimaryColumn: true,
        iconField: 'icon',
      } satisfies ColumnMeta,
      size: 260,
      minSize: 160,
    },
    {
      accessorKey: 'pageTitle',
      header: t('page'),
      meta: {
        propertyType: 'text',
        headerIcon: 'o_article',
        iconField: 'pageIcon',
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

const rows = computed(() => table.getRowModel().rows as Indexable[])

const gridTemplateColumns = computed(() =>
  table
    .getVisibleLeafColumns()
    .map((col) => `${col.getSize()}px`)
    .join(' '),
)

const table = useTable({
  features,
  columns: columns.value,
  data: data as any,
  meta: { updateData, deleteRow },
  defaultColumn: { minSize: 60, maxSize: 800 },
  columnResizeMode: 'onChange',
  getRowId: (row: Row) => row.id,
  initialState: { expanded: {} },
})

function getHeaderIcon(header: any): string {
  const meta = header.column.columnDef.meta as ColumnMeta | undefined
  if (meta?.headerIcon) return meta.headerIcon
  return 'public'
}

function init() {
  initQuery({
    api: apiName,
    path: '/query/details',
    columnList: [],
    title: 'Database'
  })
}

onActivated(init)
</script>

<style lang="scss">
.page-note-database {
  .library-card {
    width: 100%;
    max-width: 1200px;
  }

  .o-common-card {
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

  .views {
    padding-bottom: 6px;
    .settings {
      gap: 2px;
      .q-btn {
        min-height: unset;
        padding: 0;
        width: 28px;
        height: 28px;

        .q-icon {
          font-size: 1.4rem;
        }
      }
      .q-field {
        &__control, &__prepend {
          height: 28px !important;
        }

        &__prepend {
          padding-right: 0;
        }

        &__control-container {
          width: 0;
          overflow: hidden;
          transition: width 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }
        &.active {
          .q-field__control-container {
            width: 120px;
          }
        }
      }
    }
  }

}

</style>
