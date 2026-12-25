<template>
  <q-chip class="o-chip"
          :class="{ 'no-icon': !icon, 'emoji': !isIcon(icon) }"
          :icon="icon"
          :color="bgColor"
          :text-color="textColor">
    {{ label }}
    <slot></slot>
  </q-chip>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Dark } from 'quasar'
import { isIcon } from 'core/utils/misc'
const props = defineProps({
  color: {
    type: String,
    default: 'blue'
  },
  label: {
    type: String,
    default: ''
  },
  icon: {
    type: String,
    default: ''
  },
})

const bgColor = computed(() => {
  return Dark.isActive ?  props.color : `${props.color}-1`
})
const textColor = computed(() => {
  return Dark.isActive ?  'white' : props.color
})
</script>

<style lang="scss">
.o-chip {
  &:first-child {
    margin-left: 0;
  }
  &:last-child {
    margin-right: 0;
  }

  &.no-icon {
    .q-icon {
      display: none;
    }
  }

  &.emoji {
    .q-icon {
      transform: translateY(-2px);
    }
  }
}
</style>
