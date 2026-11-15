<template>
  <q-input ref="inputRef"
           v-model.number="value"
           class="o-number-input"
           type="number"
           @blur="onStopEdit"
           @keyup.enter="onStopEdit"
           v-if="isEditing">
  </q-input>
  <div class="o-number-input display"
           @click="onStartEdit" v-else>
    <template v-if="value">
      <div class="col-auto" v-if="showNumber">
        {{ value }}
      </div>
      <div class="col progress">
        <q-linear-progress rounded
                           size="5px"
                           :value="Number(value)/divideBy"
                           :color="color"
                           v-if="showAs === 'bar'" />
        <q-circular-progress :value="Number(value)"
                             size="20px"
                             :thickness="0.25"
                             :color="color"
                             track-color="track"
                             v-if="showAs === 'ring'" />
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
    type: Number, String,
    default: null
  },
  property: {
    type: Object as PropType<Indexable>,
    required: true
  },
  placeholder: {
    type: String,
    default: ''
  },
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

const options = computed(() => {
  return props.property.config?.options || {}
})

const showAs = computed(() => {
  return options.value.showAs || 'number'
})

const color = computed(() => {
  return options.value.color || 'teal'
})

const divideBy = computed(() => {
  return options.value.divideBy || 100
})

const showNumber = computed(() => {
  return Object.hasOwn(options.value, 'showNumber')
    ? options.value.showNumber
    : true
})

function onStartEdit() {
  isEditing.value = true
  nextTick(() => inputRef.value?.focus())
}

function onStopEdit() {
  isEditing.value = false
}
</script>
