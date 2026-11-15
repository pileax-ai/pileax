<template>
  <div class="o-checkbox-filter">
    <div class="q-mt-xs">
      <template v-for="(item, _index) in CheckOptions" :key="_index">
        <q-separator class="bg-accent" v-if="item.separator" />
        <o-common-item v-bind="item"
                       :active="item.value === value"
                       :side-icon="item.value === value ? 'done' : ''"
                       clickable dense closable
                       @click="onSelectItem(item)" />
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, } from 'vue'
import OCommonItem from 'core/components/list/OCommonItem.vue'
import useMetadata from 'src/hooks/useMetadata'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
})
const emit = defineEmits(['update:modelValue'])

const { CheckOptions } = useMetadata()

const value = computed({
  get() {
    return props.modelValue
  },
  set(value) {
    emit('update:modelValue', value)
  }
})

function onSelectItem(item: Indexable) {
  value.value = item.value
}
</script>

<style lang="scss">
.o-checkbox-filter {

}
</style>
