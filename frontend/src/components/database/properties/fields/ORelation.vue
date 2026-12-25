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
            use-chips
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
                     :icon="scope.opt.icon"
                     :label="scope.opt.label"
                     clickable dense />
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
    </template>
  </q-select>
</template>

<script setup lang="ts">
import { computed, ref, PropType, onBeforeMount, watch } from 'vue'
import type { QSelect } from 'quasar'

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
  popupOnFocus: {
    type: Boolean,
    default: false
  },
})
const emit = defineEmits(['update:modelValue', 'update-property'])

const selectRef = ref<InstanceType<typeof QSelect>>()
const show = ref(false)
const focused = ref(false)
const inputValue = ref('')
const filterOptions = ref<Indexable[]>([])

const value = computed({
  get() {
    return multiple.value
      ? Array.isArray(props.modelValue) ? props.modelValue : [props.modelValue]
      : props.modelValue
  },
  set(value) {
    emit('update:modelValue', value)
  }
})

const config = computed(() => props.property.config || {})
const multiple = computed(() => config.value.limit === 'limitNo')

function onFocus() {
  focused.value = true

  if (props.popupOnFocus) {
    selectRef.value?.showPopup()
  }
}

function onShow() {
  show.value = true
}

function init() {
  filterOptions.value = config.value.options || []
}

onBeforeMount(init)
</script>
