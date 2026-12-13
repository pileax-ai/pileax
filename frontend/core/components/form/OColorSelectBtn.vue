<template>
  <o-hover-menu-btn class="o-color-select-btn"
                    menu-class="pi-menu"
                    min-width="200px"
                    max-height="50vh"
                    icon-right="mdi-chevron-down"
                    :anchor="anchor"
                    :self="self"
                    :label="label"
                    :offset="offset"
                    :enable-hover="enableHover">
    <template #icon>
      <q-icon name="mdi-square-rounded" :color="value" />
    </template>
    <o-common-item v-for="(item, index) in StandardColors"
                   :key="index"
                   v-bind="item"
                   :active="item.value === value"
                   clickable
                   @click="value = item.value">
    </o-common-item>
  </o-hover-menu-btn>
</template>

<script setup lang="ts">
import type { PropType } from 'vue'
import { computed } from 'vue'

import OHoverMenuBtn from 'core/components/menu/OHoverMenuBtn.vue'
import useMetadata from 'src/hooks/useMetadata'
import { useI18n } from 'vue-i18n'

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  enableHover: {
    type: Boolean,
    default: false
  },
  showLabel: {
    type: Boolean,
    default: false
  },
  anchor: {
    type: String as PropType<PositionType>,
    default: 'bottom right'
  },
  self: {
    type: String as PropType<PositionType>,
    default: 'top right'
  },
  offset: {
    type: Array,
    default: function () {
      return [0, 8]
    }
  },
})
const emit = defineEmits(['update:modelValue'])

const i18n = useI18n()
const { StandardColors, getArrayItem } = useMetadata()

const value = computed({
  get() {
    return props.modelValue
  },
  set(value) {
    emit('update:modelValue', value)
  }
})
const label = computed(() => {
  const localeLabel = getArrayItem(StandardColors.value, value.value).label || i18n.t('color')
  return props.showLabel ? localeLabel : ''
})
</script>

<style lang="scss">
.o-color-select-btn {
}
</style>
