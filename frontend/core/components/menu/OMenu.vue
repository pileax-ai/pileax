<template>
  <q-menu ref="menu"
          v-model="modelValue"
          @before-show="emit('before-show')"
          @before-hide="emit('before-hide')">
    <div :style="{ minWidth: minWidth, maxWidth: maxWidth, maxHeight: maxHeight }">
      <q-list class="o-menu-list" no-border link inset-delimiter>
        <slot></slot>
      </q-list>
    </div>
  </q-menu>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { QMenu } from 'quasar'

defineProps({
  minWidth: { type: String, default: '240px' },
  maxWidth: { type: String, default: 'none' },
  maxHeight: { type: String, default: 'none' },
})
const emit = defineEmits(['before-show', 'before-hide'])
const qMenuRef = ref<QMenu | null>(null)

const modelValue = defineModel<boolean>({ default: false })

const close = () => {
  modelValue.value = false
}

const show = () => {
  modelValue.value = true
}

defineExpose({
  close,
  show,
})
</script>

<style lang="scss">
.o-menu {
}
</style>
