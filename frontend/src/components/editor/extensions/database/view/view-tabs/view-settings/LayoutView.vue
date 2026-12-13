<template>
  <o-child-section class="layout-view"
                   :title="$t('data.layout._')"
                   @back="emit('back')">
    <div class="row items-center layouts">
      <template v-for="(item, _index) in layouts" :key="_index">
        <q-btn v-bind="item" flat stack class="col"
               :class="{ 'text-primary selected': item.value === layout }"
               @click="onSelectLayout(item)">
        </q-btn>
      </template>
    </div>
  </o-child-section>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'

import OChildSection from 'core/page/section/OChildSection.vue'
import { databaseProps, databaseViewProps } from 'src/types/database'
import useCommon from 'core/hooks/useCommon'

const props = defineProps({
  ...databaseProps,
  ...databaseViewProps,
})
const emit = defineEmits(['back', 'next'])

const { t } = useCommon()
const layout = computed(() => props.activeView.layout)

const layouts = computed((): Indexable[] => {
  return [
    { label: t('data.layout.table'), value: 'table', icon: 'mdi-table' },
    { label: t('data.layout.gallery'), value: 'gallery', icon: 'grid_view' },
    { label: t('data.layout.list'), value: 'list', icon: 'view_list' },
  ]
})

function onSelectLayout(item: Indexable) {
  props.viewActions.saveDataView({
    id: props.activeView.id,
    layout: item.value
  })
}

function init() {

}


onMounted(init)
</script>

<style lang="scss">
.layout-view {
  .layouts {
    padding: 8px;
    gap: 8px;
    .q-btn {
      border-radius: 12px;
      outline: solid 1px var(--p-table-border-color) !important;
      font-weight: 400;
      padding: 10px 0 5px 0;

      &.selected {
        outline: solid 2px var(--q-primary) !important;

        .label {
          color: var(--q-primary);
        }
      }
    }
  }
}
</style>
