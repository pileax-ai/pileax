<template>
  <header v-touch-pan.prevent.mouse="onPan">
    <slot></slot>
  </header>
</template>

<script setup lang="ts">
const props = defineProps({
  pos: {
    type: Object,
    default: () => {
      return { x: 0, y: 0 }
    }
  },
})
const emit = defineEmits(['size', 'update:pos'])

const onPan = (evt: any) => {
  emit('update:pos', {
    x: props.pos.x + evt.delta.x,
    y: props.pos.y + evt.delta.y
  })
}
</script>
