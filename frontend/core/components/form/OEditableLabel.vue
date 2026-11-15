<template>
  <div class="o-editable-label" :class="{ 'empty': !text && !tempText }"
       ref="labelRef"
       :contenteditable="editing"
       @click="startEdit"
       @input="onInput"
       @blur="stopEdit"
       @keydown.enter.prevent="stopEdit">
    {{ text }}
  </div>
</template>

<script setup lang="ts">
import { computed, ref, nextTick } from 'vue'

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  editable: {
    type: Boolean,
    default: false
  }
})
const emit = defineEmits(['update:modelValue'])

const labelRef = ref<HTMLElement | null>(null)
const editing = ref(false)
const tempText = ref('')

const text = computed({
  get() {
    return props.modelValue
  },
  set(value) {
    emit('update:modelValue', value)
  }
})

const startEdit = async () => {
  if (!props.editable || editing.value) return

  editing.value = true
  await nextTick()
  if (labelRef.value) {
    labelRef.value.innerText = text.value
    labelRef.value.focus()
  }
}

const stopEdit = () => {
  if (!editing.value) return
  if (labelRef.value) {
    text.value = labelRef.value.innerText.trim()
  }
  editing.value = false
}

const onInput = (e: Event) => {
  if (labelRef.value) {
    tempText.value = labelRef.value.innerText.trim()
  }
}

defineExpose({
  startEdit
})
</script>

<style lang="scss">
.o-editable-label {
  position: relative;
  display: inline-block;
  cursor: text;
  min-width: 160px;
  vertical-align: middle;

  &:focus {
    outline: none;
  }

  &[contenteditable="true"]::before {
    content: '';
    position: absolute;
    inset: -4px;
    border-radius: 4px;
    pointer-events: none;
  }

  &.empty:after {
    content: attr(data-placeholder);
    pointer-events: none;
    opacity: 0.5;
  }
}
</style>
