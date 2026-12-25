<template>
  <section class="gallery-options">
    <o-common-item label="Card size"
                   :side-label="getArrayItem(CardSize, cardSize).label"
                   clickable more>
      <o-menu ref="timeMenuRef"
              class="pi-menu show-side-icon"
              anchor="bottom end"
              self="top end"
              maxHeight="50vh"
              :offset="[0, 2]">
        <template v-for="(item, index) in CardSize" :key="index">
          <o-common-item v-bind="item"
                         :side-icon="item.value === cardSize ? 'done' : ''"
                         clickable dense
                         @click="onCardSize(item)" />
        </template>
      </o-menu>
    </o-common-item>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'

import { databaseProps, databaseViewProps } from 'src/types/database'
import useCommon from 'core/hooks/useCommon'
import useMetadata from 'src/hooks/useMetadata'
import OMenu from 'core/components/menu/OMenu.vue'

const props = defineProps({
  ...databaseProps,
  ...databaseViewProps,
})
const emit = defineEmits(['back', 'next'])

const { t } = useCommon()
const { CardSize, getArrayItem } = useMetadata()
const config = computed(() => props.activeView.config || {})
const cardSize = computed(() => config.value.cardSize || 'medium')

function onCardSize(item: Indexable) {
  props.viewActions.saveDataView({
    id: props.activeView.id,
    config: {
      ...config.value,
      cardSize: item.value
    }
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
