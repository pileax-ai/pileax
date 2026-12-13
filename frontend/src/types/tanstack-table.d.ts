import '@tanstack/vue-table'

declare module '@tanstack/vue-table' {
  interface TableMeta<TFeatures, TData> {
    updateData?: (rowId: string, columnId: string, value: unknown) => void
    deleteRow?: (rowId: string) => void
  }
}
