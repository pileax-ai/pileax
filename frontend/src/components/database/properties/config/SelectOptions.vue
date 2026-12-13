<template>
  <div class="select-options">
    <q-separator class="bg-accent" />
    <q-item-label class="row justify-between items-center text-tips q-py-xs">
      <div>{{ $t('options') }}</div>
      <div>
        <q-btn icon="add" size="10px"
               round flat dense
               @click="addingOption = true"
               v-if="propertyOptions.length">
          <o-tooltip transition>
            {{ $t('data.property.select.addOption') }}
          </o-tooltip>
        </q-btn>
      </div>
    </q-item-label>
    <q-input v-model="option" class="pi-database-field"
             outlined dense autofocus
             @blur="addOption(false)"
             @keyup.enter.stop="addOption(true)"
             v-if="addingOption" />
    <o-common-item icon="add"
                   :label="$t('data.property.select.addOption')"
                   clickable
                   @click="addingOption = true"
                   v-else-if="!propertyOptions.length" />

    <!-- options -->
    <draggable :list="propertyOptions"
               item-key="value"
               ghost-class="pi-draggable-ghost"
               @end="onDragEnd">
      <template #item="{ element }">
        <option-item :item="element"
                     @changed="updateOption"
                     @delete="deleteOption(element)" />
      </template>
    </draggable>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, PropType, shallowRef, watch } from 'vue'
import draggable from 'vuedraggable'
import OptionItem from 'components/database/properties/items/OptionItem.vue'
import { getNewOptionId } from 'src/utils/database'
import useMetadata from 'src/hooks/useMetadata'
import { dataPropertyService } from 'src/api/service/remote'

const props = defineProps({
  property: {
    type: Object as PropType<Indexable>,
    required: true
  },
})
const emit = defineEmits(['edit'])

const { getRandomColor } = useMetadata()
const propertyOptions = shallowRef<Indexable[]>([])
const option = ref('')
const addingOption = ref(false)


function addOption(keep = false) {
  if (!option.value) {
    addingOption.value = false
    return
  }

  const options = [...propertyOptions.value]
  const newOption = {
    label: option.value,
    value: getNewOptionId(),
    color: getRandomColor(true)?.color ?? 'blue'
  }
  options.push(newOption)

  const config = props.property.config || {}
  config.options = options
  updateProperty({
    id: props.property.id,
    config: config
  }).finally(() => {
    addingOption.value = keep
  })
}

function updateOption(item: Indexable) {
  const options = [...propertyOptions.value]
  const idx = options.findIndex(o => o.value === item.value)
  if (idx >= 0) {
    options.splice(idx, 1, item)
    const config = props.property.config || {}
    config.options = options

    updateProperty({
      id: props.property.id,
      config: config
    })
  }
}

function deleteOption(item: Indexable) {
  const options = [...propertyOptions.value]
  const idx = options.findIndex(o => o.value === item.value)
  if (idx >= 0) {
    options.splice(idx, 1)
    const config = props.property.config || {}
    config.options = options

    updateProperty({
      id: props.property.id,
      config: config
    })
  }
}

function onDragEnd(event: { oldIndex: number, newIndex: number }) {
  const config = props.property.config || {}
  config.options = propertyOptions.value
  updateProperty({
    id: props.property.id,
    config: config
  })
}

function updateProperty(data: Indexable) {
  return new Promise((resolve, reject) => {
    dataPropertyService.update(data)
      .then(res => {
        propertyOptions.value = res.config?.options ?? []
        option.value = ''
        emit('edit', res)
        resolve(res)
      })
      .catch(err => {
        reject(err)
      })
  })
}

watch(() => props.property, (newValue) => {
  propertyOptions.value = props.property.config?.options ?? []
}, { immediate: true, deep: true })
</script>

<style lang="scss">
.select-options {
}
</style>
