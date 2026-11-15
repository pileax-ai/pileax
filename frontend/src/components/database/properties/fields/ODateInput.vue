<template>
  <q-field v-if="isEditing">
    <template #control>
      <template v-if="dateFormat === 'fromNow'">
        {{ timeMulti(value).fromNow() }}
      </template>
      <template v-else>
        {{ timeMulti(value, timestamp).timestamp() }}
      </template>
    </template>
  </q-field>
  <div class="o-date-input display" v-else>
    <div class="value" v-if="value">
      <template v-if="dateFormat === 'fromNow'">
        {{ timeMulti(value).fromNow() }}
        {{ timeMulti(value, timeFormat).timestamp() }}
      </template>
      <template v-else>
        {{ timeMulti(value, timestamp).timestamp() }}
      </template>
    </div>
    <span class="text-tips" v-else>
      {{ placeholder }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed, PropType, ref } from 'vue'
import { timeMulti } from 'core/utils/dayjs'
import { QInput } from 'quasar'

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

const isEditing = ref(false)

const value = computed({
  get() {
    return props.modelValue
  },
  set(value) {
    emit('update:modelValue', value)
  }
})

const config = computed(() => {
  return props.property.config || {}
})

const dateFormat = computed(() => {
  return config.value.dateFormat || 'YYYY/MM/DD'
})

const timeFormat = computed(() => {
  return config.value.timeFormat || 'HH:mm'
})

const timestamp = computed(() => {
  return `${dateFormat.value} ${timeFormat.value}`
})
</script>
