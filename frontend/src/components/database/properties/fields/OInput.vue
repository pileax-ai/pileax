<template>
  <q-input ref="inputRef"
           v-model="value"
           class="o-input"
           :placeholder="placeholder"
           :type="type"
           @blur="onStopEdit"
           @keyup.enter="onStopEdit"
           v-if="isEditing">
  </q-input>
  <div class="o-input display"
           @click="onStartEdit" v-else>
    <template v-if="value">
      <div class="value">
        <a :href="url" target="_blank" rel="noopener noreferrer" v-if="url">
          {{ value }}
        </a>
        <template v-else>
          {{ value }}
        </template>
      </div>
    </template>
    <span class="text-tips" v-else>
      {{ placeholder }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, PropType, ref } from 'vue'
import { QInput } from 'quasar'

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  property: {
    type: Object as PropType<Indexable>,
    default: () => ({})
  },
  placeholder: {
    type: String,
    default: ''
  },
})

const emit = defineEmits(['update:modelValue', 'blur'])

const inputRef = ref<InstanceType<typeof QInput>>()
const isEditing = ref(false)

const value = computed({
  get() {
    return props.modelValue
  },
  set(value) {
    emit('update:modelValue', value)
  }
})

const type = computed(() => {
  switch (props.property.type) {
    case 'email':
      return 'email'
    case 'phone':
      return 'tel'
    default:
      return 'text'
  }
})

const url = computed(() => {
  switch (props.property.type) {
    case 'email':
      return `mailto:${value.value}`
    case 'phone':
      return `tel:${value.value}`
    default:
      return ''
  }
})

function onStartEdit() {
  isEditing.value = true
  nextTick(() => inputRef.value?.focus())
}

function onStopEdit(event: any) {
  emit('blur', event)
  isEditing.value = false
}

function focus() {
  isEditing.value = true
  nextTick(() => inputRef.value?.focus())
}

defineExpose({
  focus
})
</script>
