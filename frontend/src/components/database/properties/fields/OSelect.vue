<template>
  <q-select v-model="value"
            ref="selectRef"
            class="pi-database-field-select"
            :class="{ 'popup-show': show }"
            popup-content-class="pi-database-field-select-popup"
            :placeholder="value && value.length ? '' : $t('data.empty')"
            :options="filterOptions"
            :multiple="multiple"
            :menu-offset="[0, 1]"
            emit-value map-options
            use-chips use-input
            @filter="filterFn"
            @popup-show="onShow"
            @popup-hide="show = false"
            @focus="onFocus"
            @blur="focused = false">
    <template #before-options>
      <q-item-label caption class="top">
        {{ $t('data.property.select.selectOption') }}
      </q-item-label>
    </template>
    <template #option="scope">
      <o-common-item v-bind="scope.itemProps"
                     :icon="scope.opt.icon || 'drag_indicator'"
                     class="drag-item"
                     clickable dense>
        <template #main>
          <div>
            <o-chip v-bind="scope.opt" dense square />
          </div>
        </template>
      </o-common-item>
    </template>

    <template #selected-item="scope">
      <o-chip v-bind="scope.opt"
              :tabindex="scope.tabindex"
              dense square
              :removable="focused"
              @remove="scope.removeAtIndex(scope.index)" v-if="value" />
    </template>

    <template #after-options>

    </template>

    <template #no-option>
      <q-item-label caption class="top">
        {{ $t('data.property.select.selectOption') }}
      </q-item-label>
      <template v-if="inputValue">
        <o-common-item class="bg-accent" clickable dense @click="onCreate">
          <template #main>
            <div class="q-px-sm">
              {{ $t('create') }} <o-chip :label="inputValue" dense square />
            </div>
          </template>
        </o-common-item>
      </template>
    </template>
  </q-select>
</template>

<script setup lang="ts">
import { computed, ref, PropType, onBeforeMount, watch } from 'vue'
import type { QSelect } from 'quasar'
import { getNewOptionId } from 'src/utils/database'
import useMetadata from 'src/hooks/useMetadata'
import { dataPropertyService } from 'src/api/service/remote'

type QSelectFilterUpdate = (
  callbackFn: () => void,
  afterFn?: (ref: QSelect) => void
) => void

const props = defineProps({
  modelValue: {
    type: [String, Array],
    default: ''
  },
  property: {
    type: Object as PropType<Indexable>,
    default: () => ({})
  },
  options: {
    type: Array as PropType<Indexable[]>,
    default: () => []
  },
  popupOnFocus: {
    type: Boolean,
    default: false
  },
  multiple: {
    type: Boolean,
    default: false
  }
})
const emit = defineEmits(['update:modelValue', 'update-property'])

const { getRandomColor } = useMetadata()
const selectRef = ref<InstanceType<typeof QSelect>>()
const show = ref(false)
const focused = ref(false)
const inputValue = ref('')
const filterOptions = ref<Indexable[]>([])

const value = computed({
  get() {
    return props.modelValue
  },
  set(value) {
    emit('update:modelValue', value)
  }
})

function filterFn(val: string, update: QSelectFilterUpdate): void {
  inputValue.value = val
  if (val === "") {
    update(() => {
      filterOptions.value = [...props.options]
    })
    return
  }

  update(() => {
    const needle = val.toLowerCase()
    filterOptions.value = props.options.filter((v) => v.label.toLowerCase().includes(needle))
  })
}

function onFocus() {
  focused.value = true

  if (props.popupOnFocus) {
    selectRef.value?.showPopup()
  }
}

function onShow() {
  show.value = true
}

function onCreate() {
  if (!props.property.id) {
    return
  }

  // create option
  const newOption = {
    label: inputValue.value,
    value: getNewOptionId(),
    color: getRandomColor(true)?.color ?? 'blue'
  }

  const options = [...props.options]
  options.push(newOption)
  const config = props.property.config || {}
  config.options = options

  dataPropertyService.update({
    id: props.property.id,
    config: config
  }).then(res => {
    emit('update-property', res)

    // update value
    if (props.multiple) {
      const current = Array.isArray(value.value) ? value.value : []
      value.value = [...current, newOption.value]
    } else {
      value.value = newOption.value
    }
    selectRef.value?.updateInputValue('')
  })
}

watch(() => props.options, () => {
  filterOptions.value = props.options
})

onBeforeMount(() => {
  filterOptions.value = props.options
})
</script>

<style lang="scss">
.pi-database-field-select {

  .q-field__append {
    visibility: hidden;
  }

  .q-field__native {
    gap: 4px;
    .q-chip {
      margin: 0;
    }
  }

  .q-field__input {
    padding: 0;
  }

  &.popup-show.q-field--focused {
    .q-field__append {
      visibility: visible;
    }

    .q-field__control:after {
      border-radius: 6px 6px 0 0 !important;
    }
  }


  &-popup {
    padding: 8px;
    border-radius: 0 0 6px 6px !important;

    .top {
      font-size: 12px;
      padding: 8px 0;
    }

    .o-common-item {
      min-height: 36px;
      border-radius: 6px !important;

      .q-icon {
        font-size: 16px;
      }
    }
  }
}
</style>
