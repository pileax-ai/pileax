<template>
  <div class="datetime-options">
    <o-common-item icon="calendar_month"
                   :label="$t('data.property.dt.dateFormat')"
                   dense clickable
                   side-icon="chevron_right"
                   :side-label="getArrayItem(DateFormats, dateFormat).label">
      <o-menu ref="dateMenuRef"
              class="pi-menu show-side-icon"
              anchor="bottom end"
              self="top end"
              maxHeight="50vh"
              :offset="[0, 2]">
        <template v-for="(item, index) in DateFormats" :key="index">
          <o-common-item v-bind="item"
                         :side-icon="item.value === dateFormat ? 'done' : ''"
                         clickable dense
                         @click="onDateFormat(item)" />
        </template>
      </o-menu>
    </o-common-item>
    <o-common-item icon="schedule"
                   :label="$t('data.property.dt.timeFormat')"
                   dense
                   side-icon="chevron_right"
                   :side-label="getArrayItem(TimeFormats, timeFormat).label">
      <o-menu ref="timeMenuRef"
              class="pi-menu show-side-icon"
              anchor="bottom end"
              self="top end"
              maxHeight="50vh"
              :offset="[0, 2]">
        <template v-for="(item, index) in TimeFormats" :key="index">
          <o-common-item v-bind="item"
                         :side-icon="item.value === timeFormat ? 'done' : ''"
                         clickable dense
                         @click="onTimeFormat(item)" />
        </template>
      </o-menu>
    </o-common-item>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, PropType, shallowRef, watch } from 'vue'
import OMenu from 'core/components/menu/OMenu.vue'
import useMetadata from 'src/hooks/useMetadata'

const props = defineProps({
  property: {
    type: Object as PropType<Indexable>,
    required: true
  },
})
const emit = defineEmits(['update'])

const { DateFormats, TimeFormats, getArrayItem } = useMetadata()
const dateMenuRef = ref<InstanceType<typeof OMenu>>()
const timeMenuRef = ref<InstanceType<typeof OMenu>>()
const dateFormat = ref('')
const timeFormat = ref('')

const config = computed(() => {
  return props.property.config || {}
})

function onDateFormat(item: Indexable) {
  emit('update', {
    id: props.property.id,
    config: {
      ...config.value,
      dateFormat: item.value
    }
  })
  dateMenuRef.value?.close()
}

function onTimeFormat(item: Indexable) {
  emit('update', {
    id: props.property.id,
    config: {
      ...config.value,
      timeFormat: item.value
    }
  })
  timeMenuRef.value?.close()
}


watch(() => props.property, (newValue) => {
  dateFormat.value = config.value.dateFormat || ''
  timeFormat.value = config.value.timeFormat || ''
}, { immediate: true, deep: true })
</script>

<style lang="scss">
.datetime-options {
}
</style>
