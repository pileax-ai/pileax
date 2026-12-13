<template>
  <q-input v-model="value" class="o-icon-input pi-database-field">
    <template #before>
      <q-btn :icon="icon" size="0.8rem" flat />
    </template>
  </q-input>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps({
  modelValue: {
    type: [String, Number],
    default: ''
  },
  icon: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:modelValue'])

const value = computed({
  get() {
    return props.modelValue
  },
  set(value) {
    emit('update:modelValue', value)
  }
})

</script>

<style lang="scss">
.o-icon-input {
}
</style>
