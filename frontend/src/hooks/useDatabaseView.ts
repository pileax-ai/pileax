import { ColumnDef } from '@tanstack/vue-table'
import { ColumnMeta } from 'src/types/database'
import useDatabaseProperty from 'src/hooks/useDatabaseProperty'
import useMetadata from 'src/hooks/useMetadata'


export default function () {
  const { PropertyTypes } = useDatabaseProperty()
  const { Operators } = useMetadata()

  function getIcon(col: any): string {
    return (col?.meta as ColumnMeta)?.headerIcon ?? ''
  }

  function getLabel(col: any): string {
    if (col) {
      return typeof col.header === 'function'
        ? col.header()
        : col.header
    } else {
      return ''
    }
  }

  function getColumnMeta(col?: ColumnDef<any, any, any>) {
    return {
      icon: getIcon(col),
      label: getLabel(col),
      propertyType: getPropertyType(col)
    }
  }

  function getColumn(columnId: string, columns: ColumnDef<any, any, any>[]) {
    // Get id from filterKey: such as 'properties.key'
    const list = columnId.split('.')
    const id = list.pop()

    return columns.find(c => getColumnId(c) === id)
  }

  function getColumnId(col?: ColumnDef<any, any, any>): string {
    if (col) {
      if (col.id) return col.id
      if ('accessorKey' in col && col.accessorKey) return String(col.accessorKey)
    }
    return ''
  }

  function getFilterKey(col: ColumnDef<any, any, any>): string {
    return (col.meta as ColumnMeta).filterKey
  }

  function getProperty(col: ColumnDef<any, any, any>): Indexable | undefined {
    return PropertyTypes.value.find(p => p.value === (col.meta as ColumnMeta)?.propertyType)
  }

  function getPropertyType(col?: ColumnDef<any, any, any>): string {
    return (col?.meta as ColumnMeta)?.propertyType ?? ''
  }

  function getDefaultFilterValue(propertyType: string): any {
    return ['select', 'multiSelect', 'relation'].includes(propertyType) ? [] : null
  }

  function getFilterColumns(columns: ColumnDef<any, any, any>[]) {
    const filterableTypes = new Set(
      PropertyTypes.value.filter((p) => p.filter).map((p) => p.value)
    )

    return columns.filter((c) => filterableTypes.has(getPropertyType(c)))
  }

  function getOperators(col: ColumnDef<any, any, any>): Indexable[] {
    const propertyType = getPropertyType(col)
    return  Operators.value.filter(o => o.filters.includes(propertyType))
  }

  function getDefaultOperator(col: ColumnDef<any, any, any>): string {
    const operators = getOperators(col)
    const defaultOperators = operators.filter(o => o.default)
    return defaultOperators.length > 0
      ? defaultOperators.at(0)!.value
      : operators.length > 0 ? operators.at(0)!. value : ''
  }

  return {
    getColumn,
    getColumnId,
    getFilterKey,
    getFilterColumns,
    getIcon,
    getLabel,
    getProperty,
    getPropertyType,
    getColumnMeta,
    getOperators,
    getDefaultOperator,
    getDefaultFilterValue,
  }
}
