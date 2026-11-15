<template>
  <section class="property-type-view">
    <template v-for="(item, index) in types" :key="index">
      <template v-if="item.show">
        <q-separator class="bg-accent" v-if="item.separator" />
        <q-item-label class="text-tips q-py-xs" v-if="item.group">
          {{ item.group }}
        </q-item-label>
        <o-common-item v-bind="item"
                       :icon="iconByType(item.value)"
                       clickable
                       dense
                       right-side
                       @click="emit('selected', item)" />
      </template>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed, PropType, ref } from 'vue'

import useCommon from 'core/hooks/useCommon'
import useDatabaseProperty from 'src/hooks/useDatabaseProperty'
import { iconByType } from 'src/utils/database'

const props = defineProps({
  dataSource: {
    type: Object as PropType<Indexable>,
    required: true
  },
})
const emit = defineEmits(['selected'])

const { t } = useCommon()
const { PropertyTypes } = useDatabaseProperty()

const encryptionEnabled = computed(() => {
  return !!props.dataSource.config?.encryption
})

const types = PropertyTypes.value.map(item => {
  switch (item.value) {
    case 'secret':
      return {
        ...item,
        show: encryptionEnabled.value
      }
    default:
      return {
        ...item,
        show: true
      }
  }
}) as Indexable[]
</script>
