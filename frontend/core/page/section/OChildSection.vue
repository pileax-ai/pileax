<template>
  <section class="o-child-section">
    <header class="row justify-between items-center text-tips q-py-xs">
      <div class="row items-center">
        <q-btn icon="arrow_back" size="0.7rem" class="q-mr-xs" flat @click="emit('back')" />
        <div class="text-bold">{{ title }}</div>
      </div>
      <div>
        <q-btn icon="close" size="0.6rem" class="bg-accent" flat round v-close-popup />
      </div>
    </header>

    <q-scroll-area class="o-scroll-wrapper" :class="contentClass" v-if="scrollable">
      <slot></slot>
    </q-scroll-area>
    <section v-else>
      <slot></slot>
    </section>
  </section>
</template>

<script setup lang="ts">
defineProps({
  icon: {
    type: String,
    default: ''
  },
  title: {
    type: String,
    default: ''
  },
  contentClass: {
    type: String,
    default: 'q-pt-md'
  },
  scrollable: {
    type: Boolean,
    default: false
  }
})
const emit = defineEmits(['back', 'close'])
</script>

<style lang="scss" scoped>
.o-child-section {
}
</style>
