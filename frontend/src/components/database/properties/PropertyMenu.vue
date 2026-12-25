<template>
  <o-menu ref="menuRef"
          class="property-menu pi-menu show-side-icon"
          min-width="300px"
          :offset="[0, 2]"
          @before-show="onBeforeShow">
    <section>
      <nav>
        <!-- Main -->
        <template v-if="view === 'main'">
          <template v-for="(item, index) in viewActions" :key="index">
            <template v-if="item.show">
              <q-separator class="bg-accent" v-if="item.separator" />
              <q-item-label class="text-tips q-py-xs" v-if="item.group">
                {{ item.group }}
              </q-item-label>

              <!-- Visibility -->
              <o-hover-menu anchor="center end"
                            self="center start"
                            menu-class="pi-menu show-side-icon"
                            min-width="200px"
                            :offset="[10, 0]"
                            v-if="item.value === 'visibility'" >
                <template #trigger>
                  <o-common-item v-bind="item"
                                 dense
                                 side-icon="chevron_right">
                  </o-common-item>
                </template>

                <template v-for="(vaction, j) in visibilityActions" :key="`v-action-${j}`">
                  <o-common-item v-bind="vaction"
                                 clickable
                                 closable
                                 dense
                                 right-side
                                 @click="onAction(vaction)">
                    <template #side>
                      <q-icon name="done" v-if="vaction.visibility === property.config?.visibility" />
                    </template>
                  </o-common-item>
                </template>
              </o-hover-menu>
              <o-common-item v-bind="item"
                             clickable
                             dense
                             @click="onAction(item)" v-else />
            </template>
          </template>
        </template>

        <!-- Edit -->
        <template v-else-if="view === 'edit'">
          <header>
            <o-icon-input v-model="label"
                          icon="subject"
                          outlined dense autofocus
                          @blur="saveLabel"
                          @keyup.enter.stop="saveLabel" />
          </header>
          <!-- View Actions -->
          <template v-for="(item, index) in viewActions" :key="index">
            <template v-if="item.show">
              <q-separator class="bg-accent" v-if="item.separator" />
              <q-item-label class="text-tips q-py-xs" v-if="item.group">
                {{ item.group }}
              </q-item-label>
              <o-common-item v-bind="item"
                             clickable
                             dense
                             @click="onAction(item)">
                <template #side>
                  <span v-if="item.value === 'type'">
                    {{ getPropertyType(property.type).label }}
                  </span>
                </template>
              </o-common-item>
            </template>
          </template>

          <!-- Property Options -->
          <template v-if="['select', 'multiSelect'].includes(property.type)">
            <select-options :property="property" @edit="emit('edit', $event)" />
          </template>
          <template v-else-if="['createTime', 'updateTime'].includes(property.type)">
            <datetime-options :property="property" @update="updateProperty" />
          </template>
          <template v-else-if="['number'].includes(property.type)">
            <number-options :property="property" @update="updateProperty" />
          </template>
          <template v-else-if="['url'].includes(property.type)">
            <url-options :property="property" @update="updateProperty" />
          </template>
          <template v-else-if="['relation'].includes(property.type)">
            <relation-options :property="property" @update="updateProperty" />
          </template>

          <!-- Common Actions -->
          <template v-for="(item, index) in commonActions" :key="index">
            <q-separator class="bg-accent" v-if="item.separator" />
            <q-item-label class="text-tips q-py-xs" v-if="item.group">
              {{ item.group }}
            </q-item-label>
            <o-common-item v-bind="item"
                           clickable
                           dense
                           @click="onAction(item)" />
          </template>
        </template>

        <!-- Change Type -->
        <template v-else-if="view === 'type'">
          <property-type-view :data-source="dataSource"
                              @selected="selectType" />
        </template>

      </nav>
    </section>
  </o-menu>
</template>

<script setup lang="ts">
import { computed, PropType, ref } from 'vue'

import useCommon from 'core/hooks/useCommon'
import useDatabaseProperty from 'src/hooks/useDatabaseProperty'
import { dataPropertyService } from 'src/api/service/remote'
import OMenu from 'core/components/menu/OMenu.vue'
import OHoverMenu from 'core/components/menu/OHoverMenu.vue'
import PropertyTypeView from './views/PropertyTypeView.vue'
import OIconInput from './fields/OIconInput.vue'
import DatetimeOptions from './config/DatetimeOptions.vue'
import NumberOptions from './config/NumberOptions.vue'
import SelectOptions from './config/SelectOptions.vue'
import UrlOptions from './config/UrlOptions.vue'
import RelationOptions from './config/RelationOptions.vue'

const props = defineProps({
  property: {
    type: Object as PropType<Indexable>,
    required: true
  },
  dataSource: {
    type: Object as PropType<Indexable>,
    required: true
  },
})
const emit = defineEmits(['delete', 'duplicate', 'edit'])

const { t, confirm } = useCommon()
const { getPropertyType } = useDatabaseProperty()
const menuRef = ref<InstanceType<typeof OMenu>>()
const view = ref('main')
const label = ref('')

const actions = computed(() => {
  return [
    {
      label: t('rename'),
      value: 'rename',
      icon: 'mdi-square-edit-outline',
      views: ['main'],
      show: true,
    },
    {
      label: t('data.property.edit'),
      value: 'edit',
      icon: 'mdi-tune-variant',
      views: ['main'],
      show: true,
    },
    {
      label: t('data.property.visibility'),
      value: 'visibility',
      icon: 'o_visibility_off',
      sideIcon: 'chevron_right',
      views: ['main'],
      show: true,
      separator: true
    },
    {
      label: t('type'),
      value: 'type',
      icon: 'transform',
      sideIcon: 'chevron_right',
      views: ['edit'],
      show: true,
      side: true
    },
    {
      label: t('sort'),
      value: 'sort',
      icon: 'sync_alt',
      iconClass: 'rotate-90',
      sideIcon: 'chevron_right',
      views: ['edit'],
      show: ['text', 'select', 'multi-select'].includes(props.property.type),
    },
    {
      label: t('data.property.duplicate'),
      value: 'duplicate',
      icon: 'copy_all',
      views: ['main', 'common'],
      show: true,
      separator: ['edit'].includes(view.value)
    },
    {
      label: t('data.property.delete'),
      value: 'delete',
      icon: 'o_delete',
      class: 'text-negative',
      views: ['main', 'common'],
      show: true,
    },
  ] as Indexable[]
})

const viewActions = computed(() => {
  return actions.value.filter(item => item.views.includes(view.value))
})

const visibilityActions = computed(() => {
  return [
    { label: t('data.property.visibilities.show'), value: 'visibility', visibility: 'show' },
    { label: t('data.property.visibilities.hideWhenEmpty'), value: 'visibility', visibility: 'hideWhenEmpty' },
    { label: t('data.property.visibilities.hide'), value: 'visibility', visibility: 'hide' },
  ]
})

const commonActions = computed(() => {
  return actions.value.filter(item => item.views.includes('common'))
})

function onAction(action: Indexable) {
  switch (action.value) {
    case 'rename':
    case 'edit':
      view.value = 'edit'
      break
    case 'delete':
      deleteProperty()
      break
    case 'duplicate':
      duplicateProperty()
      break
    case 'type':
      view.value = 'type'
      break
    case 'visibility':
      saveVisibility(action.visibility)
      break
  }
}

function onBeforeShow() {
  view.value = 'main'
  label.value = props.property.label
}

function deleteProperty() {
  const id = props.property.id
  confirm(t('deleteConfirm'), {
    label: props.property.label,
    onOk: (res?: any) => {
      dataPropertyService.delete(id).then(() => {
        emit('delete', id)
        menuRef.value?.close()
      })
    }
  })
}

function duplicateProperty() {
  emit('duplicate')
  menuRef.value?.close()
}

function saveLabel() {
  updateProperty({
    id: props.property.id,
    label: label.value
  })
}

function selectType(val: Indexable) {
  updateProperty({
    id: props.property.id,
    type: val.value
  }).then(res => {
    view.value = 'edit'
  })
}

function saveVisibility(visibility: string) {
  const config = props.property.config || {}
  updateProperty({
    id: props.property.id,
    config: {
      ...config,
      visibility: visibility
    }
  }).then(res => {
    view.value = 'main'
  })
}


function updateProperty(data: Indexable) {
  return new Promise((resolve, reject) => {
    dataPropertyService.update(data)
      .then(res => {
        emit('edit', res)
        resolve(res)
      })
      .catch(err => {
        reject(err)
      })
  })
}
</script>

<style lang="scss">
.property-menu {
  .q-item {
    padding: 4px !important;
    height: 32px !important;

    &.option {
      padding: 0 4px !important;
      height: unset !important;

      .o-icon {
        font-size: 16px;
      }
    }
  }
}
</style>
