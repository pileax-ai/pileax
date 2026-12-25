<template>
  <o-child-section class="layout-view"
                   :title="$t('data.layout._')"
                   @back="emit('back')">
    <div class="row items-center layouts">
      <template v-for="(item, _index) in DatabaseLayouts" :key="_index">
        <q-btn v-bind="item" flat stack class="col"
               :class="{ 'text-primary selected': item.value === layout }"
               @click="onSelectLayout(item)">
        </q-btn>
      </template>
    </div>

    <q-separator class="bg-accent" />
    <component :is="viewContainer"
               v-bind="{ ...props }" />

  </o-child-section>
</template>

<script setup lang="ts">
import { type Component, computed, onMounted } from 'vue'

import OChildSection from 'core/page/section/OChildSection.vue'
import GalleryOptions from './options/GalleryOptions.vue'

import { databaseProps, databaseViewProps } from 'src/types/database'
import useCommon from 'core/hooks/useCommon'
import useMetadata from 'src/hooks/useMetadata'

const props = defineProps({
  ...databaseProps,
  ...databaseViewProps,
})
const emit = defineEmits(['back', 'next'])

const { t } = useCommon()
const { DatabaseLayouts } = useMetadata()

const VIEW_CONTAINERS: Record<string, Component> = {
  gallery: GalleryOptions,
}

const viewContainer = computed(() => {
  return VIEW_CONTAINERS[layout.value] ?? null
})

const layout = computed(() => props.activeView.layout)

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
