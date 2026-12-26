<template>
  <q-popup-proxy ref="popupRef"
                 v-model="modelValue"
                 @before-show="emit('before-show')"
                 @before-hide="emit('before-hide')">
    <div :style="{ minWidth: minWidth, maxWidth: maxWidth, maxHeight: maxHeight }">
      <q-list no-border link inset-delimiter>
        <slot></slot>
      </q-list>
    </div>
  </q-popup-proxy>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { QPopupProxy } from 'quasar'

defineProps({
  minWidth: { type: String, default: '240px' },
  maxWidth: { type: String, default: 'none' },
  maxHeight: { type: String, default: 'none' },
})
const modelValue = defineModel<boolean>({ default: false })
const emit = defineEmits(['before-show', 'before-hide'])

const popupRef = ref<InstanceType<typeof QPopupProxy>>()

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
