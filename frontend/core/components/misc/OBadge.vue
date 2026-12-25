<template>
  <q-badge class="o-badge" :color="bgColor" :text-color="textColor">
    <q-icon :name="icon"
            class="q-mr-xs"
            :class="{ 'emoji': !isIcon(icon) }"
            v-if="icon" />
    {{ label }}
    <slot></slot>
  </q-badge>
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
    type: [String, Number],
    default: ''
  },
  icon: {
    type: String,
    default: ''
  },
})

const bgColor = computed(() => {
  return ['accent', 'dark'].includes(props.color)
    ? props.color
    : Dark.isActive ?  props.color : `${props.color}-1`
})
const textColor = computed(() => {
  return ['accent', 'dark'].includes(props.color)
    ? 'readable'
    : Dark.isActive ?  'white' : props.color
})
</script>

<style lang="scss">
.o-badge {
  padding: 4px;
  border-radius: 2px;
  margin: 4px;

  .q-icon.emoji {
    transform: translateY(-2px);
  }
}
</style>
