<template>
  <o-menu-btn class="add-filter-btn"
              :label="$t('filter')"
              anchor="bottom left" self="top left"
              min-width="200px">
    <template #icon>
      <o-icon name="add" class="text-tertiary" />
    </template>
    <template #menu>
      <template v-for="(item, _index) in filterColumns" :key="_index">
        <o-common-item :icon="(item.meta as ColumnMeta)?.headerIcon"
                       :label="getLabel(item)"
                       clickable closable
                       @click="onAddFilter(item)" />
      </template>
    </template>
  </o-menu-btn>
</template>

<script setup lang="ts">
import OMenuBtn from 'core/components/menu/OMenuBtn.vue'
import { ColumnMeta, databaseProps, databaseViewProps } from 'src/types/database'
import { ColumnDef } from '@tanstack/vue-table'
import useDatabaseView from 'src/hooks/useDatabaseView'
import { computed } from 'vue'

const props = defineProps({
  ...databaseProps,
  ...databaseViewProps,
})

const { getLabel, getFilterKey, getFilterColumns, getDefaultOperator } = useDatabaseView()

const filterColumns = computed(() => getFilterColumns(props.columns))

function onAddFilter(col: ColumnDef<any, any, any>) {
  props.viewActions.updateViewFilter({
    k: getFilterKey(col),
    o: getDefaultOperator(col),
    v: null
  })
}
</script>

<style lang="scss">
.add-filter-btn {
  .q-icon {
    font-size: 1rem;
  }

  .label {
    color: var(--p-text-tertiary);
  }
}
</style>
