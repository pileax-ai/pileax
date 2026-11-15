<template>
  <o-menu class="header-menu pi-menu show-side-icon"
          anchor="center end" self="center start"
          min-width="180px"
          :offset="[10, 0]"
          hover>
    <template v-for="(item, index) in actions" :key="index">
      <q-separator class="bg-accent" v-if="item.separator" />
      <o-common-item v-bind="item"
                     clickable closable
                     @click="emit('action', item)" />
    </template>
  </o-menu>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Header } from '@tanstack/vue-table'

import useCommon from 'core/hooks/useCommon'
import useMetadata from 'src/hooks/useMetadata'

const props = defineProps<{
  header: Header<any, any, any>
}>()
const emit = defineEmits(['action'])

const { t } = useCommon()
const { SortOptions } = useMetadata()

const columnMeta = computed(() => props.header.column.columnDef.meta as any)
const propertyType = computed(() => columnMeta.value?.propertyType ?? 'text')

const actions = computed(() => SortOptions.value.filter(o => o.filters.includes(propertyType.value)))
</script>

<style lang="scss">
.header-menu {
}
</style>
