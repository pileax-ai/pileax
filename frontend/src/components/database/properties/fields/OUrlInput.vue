<template>
  <q-input ref="inputRef"
           v-model="value"
           class="o-url-input"
           :placeholder="placeholder"
           @blur="onStopEdit"
           @keyup.enter="onStopEdit"
           v-if="isEditing">
  </q-input>
  <div class="o-url-input display"
           @click="onStartEdit" v-else>
    <template v-if="value">
      <div class="value full" v-if="showFull">
        {{ value }}
      </div>
      <div class="value" v-else>
        <a :href="value" target="_blank" rel="noopener noreferrer">
          {{ display.domain }}
          <span v-if="display.path" class="text-tertiary">{{ display.path }}</span>
        </a>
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
import { shortenUrl } from 'core/utils/url'

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  property: {
    type: Object as PropType<Indexable>,
    required: true
  },
  placeholder: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:modelValue'])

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

const display = computed(() => {
  return shortenUrl(value.value)
})

const options = computed(() => {
  return props.property.config?.options || {}
})

const showFull = computed(() => {
  return Object.hasOwn(options.value, 'showFull')
    ? options.value.showFull
    : false
})

function onStartEdit() {
  isEditing.value = true
  nextTick(() => inputRef.value?.focus())
}

function onStopEdit() {
  isEditing.value = false
}
</script>

<style lang="scss">
.o-url-input {
  &.display {
  }
}
</style>
