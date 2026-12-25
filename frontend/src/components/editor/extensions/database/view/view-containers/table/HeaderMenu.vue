<template>
  <o-menu ref="menuRef"
          class="header-menu pi-menu show-side-icon"
          :offset="[8, 2]"
          @before-show="onBeforeShow"
          @before-hide="onBeforeHide">
    <header>
      <o-icon-input v-model="label"
                    :icon="icon"
                    outlined dense
                    :readonly="columnMeta.isPrimaryColumn"
                    @update:modelValue="labelUpdated = true"
                    @blur="saveLabel"
                    @keyup.enter.stop="saveLabel" />
    </header>
    <template v-for="(item, index) in actions" :key="index">
      <template v-if="item.show">
        <q-separator class="bg-accent" v-if="item.separator" />
        <o-common-item v-bind="item"
                       clickable
                       @click="onAction(item)">
          <sort-menu :header="header"
                     @action="onAction"
                     v-if="item.value === 'sort'" />
        </o-common-item>
      </template>
    </template>
  </o-menu>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Header } from '@tanstack/vue-table'

import OIconInput from 'components/database/properties/fields/OIconInput.vue'
import OMenu from 'core/components/menu/OMenu.vue'
import SortMenu from './menu/SortMenu.vue'
import useCommon from 'core/hooks/useCommon'
import useDatabaseView from 'src/hooks/useDatabaseView'

const props = defineProps<{
  header: Header<any, any, any>
}>()
const emit = defineEmits(['action'])

const { t } = useCommon()
const { getLabel, getColumnId, getFilterKey, getDefaultOperator, getProperty } = useDatabaseView()

const menuRef = ref<InstanceType<typeof OMenu>>()
const icon = ref('')
const label = ref('')
const labelUpdated = ref(false)

const column = computed(() => props.header.column.columnDef as any)
const columnMeta = computed(() => column.value.meta as any)
const columnId = computed(() => getColumnId(column.value))
const property = computed(() => getProperty(column.value))
const showFilter = computed(() => property.value?.filter || columnMeta.value?.isPrimaryColumn)
const showSort = computed(() =>
  [
    'createTime',
    'updateTime',
    'checkbox',
    'number',
    'text',
    'email',
    'phone',
    'url',
  ].includes(property.value?.value)
  || columnMeta.value?.isPrimaryColumn
)

const actions = computed(() => {
  return [
    {
      label: t('filter'),
      value: 'filter',
      icon: 'filter_list',
      show: showFilter.value,
    },
    {
      label: t('sort'),
      value: 'sort',
      icon: 'codicon-arrow-swap',
      iconClass: 'rotate-90',
      more: true,
      show: showSort.value,
    },
    {
      label: t('hide'),
      value: 'hide',
      icon: 'visibility_off',
      show: !columnMeta.value?.isPrimaryColumn,
    },
  ] as Indexable[]
})

function onAction(action: Indexable) {
  switch (action.value) {
    case 'hide':
      props.header.column.toggleVisibility(false)
      break
    case 'filter':
      saveFilter()
      break
    case 'asc':
    case 'desc':
      saveSort(action)
      break
    default:
      emit('action', action)
      break
  }

  menuRef.value?.close()
}

function onBeforeShow() {
  icon.value = columnMeta.value?.headerIcon ?? ''
  label.value = getLabel(column.value)
}

function onBeforeHide() {
  if (labelUpdated.value) {
    saveLabel()
  }
}

function saveLabel() {
  emit('action', {
    value: 'updateProperty',
    property: {
      name: columnId.value,
      k: 'label',
      v: label.value
    }
  } as Indexable)
  labelUpdated.value = false
}

function saveFilter() {
  emit('action', {
    value: 'updateFilter',
    filter: {
      k: getFilterKey(column.value),
      o: getDefaultOperator(column.value),
      v: null
    }
  } as Indexable)
}

function saveSort(action: Indexable) {
  emit('action', {
    value: 'updateSort',
    sort: {
      k: getFilterKey(column.value),
      v: action.value
    },
  } as Indexable)
}
</script>

<style lang="scss">
.header-menu {
}
</style>
