import { computed, PropType } from 'vue'

import {
  tableFeatures,
  metaHelper,
  columnOrderingFeature,
  columnResizingFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  rowExpandingFeature,
  createExpandedRowModel,
} from '@tanstack/vue-table'
import type { ColumnDef, Table } from '@tanstack/vue-table'

export const features = tableFeatures({
  columnOrderingFeature,
  columnResizingFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  rowExpandingFeature,
  expandedRowModel: createExpandedRowModel(),
  tableMeta: metaHelper<{
    updateData: (rowId: string, columnId: string, value: unknown) => void
    deleteRow: (rowId: string) => void
  }>(),
})

export type Row = {
  id: string
  title: string
  icon: string
  cover?: string
  styles?: Indexable
  properties?: Indexable
  createTime: string
  updateTime: string
  children?: Row[]
}

export interface ColumnMeta {
  propertyType:
    | 'text'
    | 'number'
    | 'select'
    | 'multiSelect'
    | 'date'
    | 'checkbox'
    | 'actions'
    | 'url'
    | 'email'
    | 'phone'
    | 'relation'
    | 'secret'
    | 'status'
    | 'createTime'
    | 'updateTime'
  filterKey: string
  options?: Array<{ label: string; value: string; color?: string }>
  editable?: boolean
  isPrimaryColumn?: boolean
  iconField?: keyof Row
  headerIcon?: string
  format?: (value: unknown, row: Row) => string
}

export interface DatabaseProps {
  data: Indexable[];
  columns: Array<ColumnDef<typeof features, Row, any>>;
  rows: Indexable[];
  table?: Table<typeof features, Row>;
  gridTemplateColumns: string,
  dbActions: Indexable,
}

export interface DatabaseViewProps {
  database: Indexable;
  views: Indexable[];
  activeView: Indexable;
  properties: Indexable[];
  viewActions: Indexable,
  filter: Indexable,
  sort: Indexable,
  targetRole: string,
}

export const databaseProps = {
  data: {
    type: Array as PropType<DatabaseProps['data']>,
    required: true,
    default: () => [],
  },
  columns: {
    type: Array as PropType<DatabaseProps['columns']>,
    required: true,
    default: () => [],
  },
  rows: {
    type: Array as PropType<DatabaseProps['rows']>,
    required: true,
    default: () => [],
  },
  table: {
    type: Object as PropType<DatabaseProps['table']>,
    default: undefined,
  },
  gridTemplateColumns: {
    type: String as PropType<DatabaseProps['gridTemplateColumns']>,
    required: true,
    default: '',
  },
  dbActions: {
    type: Object as PropType<DatabaseProps['dbActions']>,
    required: true,
    default: () => {},
  },
}

export const databaseViewProps = {
  database: {
    type: Object as PropType<DatabaseViewProps['database']>,
    required: true,
    default: {},
  },
  views: {
    type: Array as PropType<DatabaseViewProps['views']>,
    required: true,
    default: [],
  },
  activeView: {
    type: Object as PropType<DatabaseViewProps['activeView']>,
    required: true,
    default: {},
  },
  properties: {
    type: Array as PropType<DatabaseViewProps['properties']>,
    required: true,
    default: [],
  },
  viewActions: {
    type: Object as PropType<DatabaseViewProps['viewActions']>,
    required: true,
    default: () => {}
  },
  filter: {
    type: Object as PropType<DatabaseViewProps['filter']>,
    required: true,
    default: () => {}
  },
  sort: {
    type: Object as PropType<DatabaseViewProps['sort']>,
    required: true,
    default: () => {}
  },
  targetRole: {
    type: String as PropType<DatabaseViewProps['targetRole']>,
    required: false,
    default: 'database'
  },
}
