<template>
  <o-menu ref="menuRef"
          class="add-property-menu pi-menu show-side-icon"
          min-width="300px"
          :offset="[0, 2]" @before-show="onShow">
    <section>
      <nav v-if="view === 'main'">
        <header>
          <q-input v-model="label" class="pi-database-field"
                   outlined dense autofocus>
            <template #before>
              <q-btn icon="subject" size="0.8rem" flat />
            </template>
          </q-input>
        </header>

        <property-type-view :data-source="dataSource"
                            @selected="onSelectedType" />
      </nav>
      <data-source-view :data-source="dataSource"
                        @selected="onSelectedRelation"
                        v-if="view === 'relation'" />
    </section>
  </o-menu>
</template>

<script setup lang="ts">
import { computed, PropType, ref } from 'vue'

import useCommon from 'core/hooks/useCommon'
import { dataPropertyService } from 'src/api/service/remote'
import OMenu from 'core/components/menu/OMenu.vue'

import PropertyTypeView from './views/PropertyTypeView.vue'
import DataSourceView from './views/DataSourceView.vue'

import { getNewPropertyId, getNewSortKey } from 'src/utils/database'

const props = defineProps({
  dataSourceId: {
    type: String,
    required: true
  },
  dataSource: {
    type: Object as PropType<Indexable>,
    required: true
  },
  properties: {
    type: Array as PropType<Indexable[]>,
    required: true
  }
})
const emit = defineEmits(['add-property'])

const { t } = useCommon()
const menuRef = ref<InstanceType<typeof OMenu>>()
const view = ref('main')
const label = ref('')
const propertyTypeItem = ref<Indexable>({})

function onShow() {
  view.value = 'main'
  label.value = ''
}

function onSelectedType(val: Indexable) {
  switch (val.value) {
    case 'relation':
      view.value = val.value
      propertyTypeItem.value = val
      break
    default:
      addProperty(val)
      break
  }
}

function onSelectedRelation(source: Indexable) {
  addProperty({...propertyTypeItem.value, label: source.name}, {
    targetSource: source.id,
    limit: 'limitOne'
  })
}

function addProperty(val: Indexable, config = {}) {
  dataPropertyService.save({
    dataSourceId: props.dataSourceId,
    type: val.value,
    name: getNewPropertyId(),
    label: label.value || val.label,
    sortKey: getNewSortKey(props.properties as any),
    config: {
      ...config,
      visibility: 'show'
    }
  }).then(res => {
    emit('add-property', res)
    menuRef.value?.close()
  })
}

</script>

<style lang="scss">
.add-property-menu {
  .q-item {
    padding: 4px !important;
    height: 32px !important;
  }
}
</style>
