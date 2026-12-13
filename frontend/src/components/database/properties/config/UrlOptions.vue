<template>
  <div class="datetime-options">
    <o-common-item icon="mdi-arrow-expand"
                   icon-class="rotate-45"
                   :label="$t('data.property.url.showFull')"
                   dense clickable side>
      <q-toggle v-model="options.showFull"
                @update:modelValue="updateOptions" />
    </o-common-item>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, PropType, watch } from 'vue'

const props = defineProps({
  property: {
    type: Object as PropType<Indexable>,
    required: true
  },
})
const emit = defineEmits(['update'])


const options = ref<Indexable>({
  showFull: false,
})

const config = computed(() => {
  return props.property.config || {}
})

function updateOptions() {
  emit('update', {
    id: props.property.id,
    config: {
      ...config.value,
      options: options.value
    }
  })
}

watch(() => props.property, (newValue) => {
  options.value = config.value.options || {
    showFull: false
  }
}, { immediate: true, deep: true })
</script>

<style lang="scss">
.datetime-options {
}
</style>
