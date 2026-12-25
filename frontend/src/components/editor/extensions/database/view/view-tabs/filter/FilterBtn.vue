<template>
  <o-menu-btn class="filter-btn"
              :class="{ 'text-primary': valueNotEmpty }"
              anchor="bottom left" self="top left"
              min-width="240px"
              dropdown
              @before-show="onShow">
    <template #icon>
      <o-icon :name="info.icon" />
    </template>
    <template #label>
      <div class="row items-center">
        {{info.label}}
        <div class="row items-center text-lowercase options"
             v-if="valueNotEmpty">: {{ operatorItem.label }}
          <template v-if="property">
            <div class="row items-center options" v-if="['select', 'multiSelect', 'relation'].includes(propertyType)">
              <template v-for="(item, index) in item.v" :key="index">
                <o-chip v-bind="getArrayItem(property.config?.options, item)" square dense />
              </template>
            </div>
            <div v-else>{{item.v}}</div>
          </template>
          <div v-else>{{item.v}}</div>
        </div>
      </div>
    </template>
    <template #menu>
      <section class="row justify-between items-center">
        <div class="row items-center">
          <span>{{info.label}}</span>
          <o-menu-btn flat dense rounded dropdown
                      anchor="bottom left" self="top left"
                      class="text-lowercase"
                      menu-class="pi-menu show-side-icon"
                      :label="operatorItem.label">
            <template #menu>
              <template v-for="(item, index) in operators" :key="index">
                <o-common-item v-bind="item"
                               :side-icon="operator === item.value ? 'done' : ''"
                               clickable
                               @click="onSelectOperator(item)" />
              </template>
            </template>
          </o-menu-btn>
        </div>
        <div>
          <q-btn icon="more_horiz"
                 class="text-tertiary"
                 flat dense>
            <o-menu class="pi-menu"
                    anchor="top end"
                    self="top start"
                    min-width="160px"
                    :offset="[10, 8]">
              <template v-for="(item, index) in actions" :key="index">
                <o-common-item v-bind="item"
                               clickable closable
                               @click="onAction(item)" />
              </template>
            </o-menu>
          </q-btn>
        </div>
      </section>
      <section class="q-mt-xs">

        <template v-if="property">
          <o-select-filter v-model="value"
                           :options="property.config?.options || []"
                           class="pi-database-fields"
                           @update:modelValue="onSave"
                           v-if="['select', 'multiSelect'].includes(propertyType)" />
          <o-relation-filter v-model="value"
                           :property="property"
                           class="pi-database-fields"
                           @update:modelValue="onSave"
                           v-else-if="['relation'].includes(propertyType)" />
          <o-checkbox-filter v-model="value"
                   class="pi-database-field"
                   @update:modelValue="onSave"
                   v-else-if="['checkbox'].includes(propertyType)" />
          <q-input v-model.number="value"
                   class="pi-database-field"
                   type="number"
                   debounce="800"
                   outlined clearable
                   @blur="onSave"
                   @keyup.enter="onSave"
                   @update:modelValue="onSave"
                   v-else-if="['number'].includes(propertyType)">
            <template #prepend>
              <span style="font-size: 1rem;">{{operatorItem.label}}</span>
            </template>
          </q-input>
          <q-input v-model="value"
                   class="pi-database-field"
                   debounce="800"
                   outlined clearable
                   @blur="onSave"
                   @keyup.enter="onSave"
                   @update:modelValue="onSave"
                   v-else />
        </template>
        <q-input v-model="value"
                 class="pi-database-field"
                 debounce="800"
                 outlined clearable
                 @blur="onSave"
                 @keyup.enter="onSave"
                 @update:modelValue="onSave"
                 v-else />
      </section>
    </template>
  </o-menu-btn>
</template>

<script setup lang="ts">
import { ColumnMeta, databaseProps, databaseViewProps } from 'src/types/database'
import { computed, onBeforeMount, PropType, ref } from 'vue'
import OCommonItem from 'core/components/list/OCommonItem.vue'
import OMenuBtn from 'core/components/menu/OMenuBtn.vue'
import OSelectFilter from './fields/OSelectFilter.vue'
import OCheckboxFilter from './fields/OCheckboxFilter.vue'
import ORelationFilter from './fields/ORelationFilter.vue'

import useMetadata from 'src/hooks/useMetadata'
import { getArrayItem } from 'src/app/metadata'
import useDatabaseView from 'src/hooks/useDatabaseView'

const props = defineProps({
  ...databaseProps,
  ...databaseViewProps,
  item: {
    type: Object as PropType<Indexable>,
    required: true
  },
})

const {
  getColumnId,
  getLabel,
  getFilterKey,
  getPropertyType,
  getDefaultFilterValue
} = useDatabaseView()
const { Operators } = useMetadata()
const operator = ref('')
const value = ref<any>('')

const filterKey = computed(() => props.item.k)
const column = computed(() => props.columns.find(c => getFilterKey(c) === filterKey.value))
const columnId = computed(() => getColumnId(column.value))
const propertyType = computed(() => getPropertyType(column.value))
const property = computed(() => {
  return props.properties.find(p => p.name === columnId.value)
})
const info = computed(() => {
  return {
    label: getLabel(column.value),
    icon: (column.value?.meta as ColumnMeta)?.headerIcon || 'public'
  }
})
const operators = computed(() => Operators.value.filter(o => o.filters.includes(propertyType.value)))
const operatorItem = computed(() => operators.value.find(o => o.value === operator.value) ?? {})
const actions = computed(() => [
  { label: 'Delete filter', value: 'delete', icon: 'o_delete' },
])
const valueNotEmpty = computed(() => {
  const v = props.item.v
  if (['checkbox'].includes(propertyType.value)) {
    return v !== null && v !== undefined
  } else {
    return !!v
  }
})

function onShow() {
  init()
}

function onSelectOperator(item: Indexable) {
  operator.value = item.value
  onSave()
}

function onSave() {
  const filterItem = {
    k: filterKey.value,
    v: value.value,
    o: operator.value,
  }
  props.viewActions.updateViewFilter(filterItem)
}

function onAction(action: Indexable) {
  switch (action.value) {
    case 'delete':
      props.viewActions.deleteViewFilter(filterKey.value)
      break
  }
}

function init() {
  operator.value = props.item.o
  value.value = props.item.v ?? getDefaultFilterValue(propertyType.value)
}

onBeforeMount(init)
</script>

<style lang="scss">
.filter-btn {
  .options {
    gap: 4px;

    .o-chip {
      margin: 0;

      .q-icon {
        font-size: 1rem;
      }
    }
  }
}
</style>
