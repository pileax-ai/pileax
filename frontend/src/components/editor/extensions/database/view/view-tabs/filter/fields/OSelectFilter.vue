<template>
  <div class="o-select-filter">
    <q-select v-model="value"
              ref="selectRef"
              class="pi-database-field-select"
              :class="{ 'popup-show': show }"
              popup-content-class="pi-database-field-select-popup"
              :placeholder="value && value.length ? '' : $t('data.empty')"
              :options="options"
              :menu-offset="[0, 1]"
              emit-value map-options
              use-chips
              dense outlined
              multiple
              @filter="filterFn"
              @popup-show="onShow"
              @popup-hide="show = false"
              @focus="onFocus"
              @blur="focused = false">
      <template #selected-item="scope">
        <o-chip v-bind="scope.opt"
                :tabindex="scope.tabindex"
                dense square
                :removable="focused"
                @remove="scope.removeAtIndex(scope.index)" v-if="value" />
      </template>
    </q-select>

    <div class="q-mt-xs">
      <template v-for="(item, _index) in options" :key="_index">
        <o-common-item clickable dense @click="onSelectItem(item)">
          <template #avatar>
          </template>
          <template #main>
            <div class="row items-center">
              <q-checkbox :model-value="value.includes(item.value)"
                          @click="onSelectItem(item)" />
              <o-badge v-bind="item" />
            </div>
          </template>
        </o-common-item>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, PropType, onBeforeMount, watch } from 'vue'
import type { QSelect } from 'quasar'
import OCommonItem from 'core/components/list/OCommonItem.vue'

type QSelectFilterUpdate = (
  callbackFn: () => void,
  afterFn?: (ref: QSelect) => void
) => void

const props = defineProps({
  modelValue: {
    type: Array as PropType<string[]>,
    default: () => []
  },
  options: {
    type: Array as PropType<Indexable[]>,
    default: () => []
  },
  popupOnFocus: {
    type: Boolean,
    default: false
  }
})
const emit = defineEmits(['update:modelValue'])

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
  selectRef.value?.hidePopup()

  if (props.popupOnFocus) {
    selectRef.value?.showPopup()
  }
}

function onShow() {
  show.value = true
  selectRef.value?.hidePopup()
}

function onSelectItem(item: Indexable) {
  const current = value.value ?? []
  value.value = current.includes(item.value)
    ? current.filter((v) => v !== item.value)
    : [...current, item.value]
}

watch(() => props.options, () => {
  filterOptions.value = props.options
})

onBeforeMount(() => {
  filterOptions.value = props.options
})
</script>

<style lang="scss">
.o-select-filter {
  .q-field__control {
    padding: 0 4px;
  }
  .q-field__native {
    padding: 0 !important;
  }

  .o-common-item {
    padding: 0 !important;
  }

  .q-checkbox__inner {
    font-size: 32px;
  }
}

</style>
