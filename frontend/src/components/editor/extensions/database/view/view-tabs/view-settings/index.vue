<template>
  <o-menu ref="menuRef"
          class="view-settings-menu pi-menu show-side-icon"
          anchor="bottom start" self="top start"
          min-width="300px"
          max-width="300px"
          :offset="[0, 1]"
          @before-show="onBeforeShow">
    <section class="main-view" v-show="currentView === 'main'">
      <header class="row justify-between items-center text-tips q-py-xs">
        <div class="row items-center">
          <div class="text-bold">{{ $t('data.view.settings') }}</div>
        </div>
        <div>
          <q-btn icon="close" size="0.6rem" class="bg-accent" flat round v-close-popup />
        </div>
      </header>

      <nav>
        <header>
          <o-icon-input v-model="view.name"
                        icon="mdi-table"
                        debounce="500"
                        outlined dense autofocus
                        @update:modelValue="onSaveName"
                        @keyup.enter.stop="onSaveName" />
        </header>
        <template v-for="(item, index) in actions" :key="index">
          <q-separator class="bg-accent" v-if="item.separator" />
          <q-item-label class="text-tips group" v-if="item.group">
            {{ item.group }}
          </q-item-label>
          <o-common-item v-bind="item"
                         clickable
                         right-side
                         dense
                         @click="onAction(item)">
            <template #side>
              <q-icon name="chevron_right" />
            </template>
          </o-common-item>
        </template>
      </nav>
    </section>

    <component :is="viewComponent"
               v-bind="props"
               class="pi-menu show-side-icon"
               @back="onBack"
               v-if="viewComponent" />
  </o-menu>
</template>

<script setup lang="ts">
import { type Component, computed, reactive, ref } from 'vue'
import OIconInput from 'components/database/properties/fields/OIconInput.vue'
import EncryptionView from './EncryptionView.vue'
import LayoutView from './LayoutView.vue'
import SourceView from './SourceView.vue'
import VisibilityView from './VisibilityView.vue'

import useCommon from 'core/hooks/useCommon'
import { databaseProps, databaseViewProps } from 'src/types/database'
import OMenu from 'core/components/menu/OMenu.vue'
import useMetadata from 'src/hooks/useMetadata'

const props = defineProps({
  defaultView: {
    type: String,
    default: 'main'
  },
  ...databaseProps,
  ...databaseViewProps,
})
const emit = defineEmits(['action'])

const { t } = useCommon()
const { DatabaseLayouts, getArrayItem } = useMetadata()
const menuRef = ref<InstanceType<typeof OMenu>>()
const view = ref<Indexable>({})
const currentView = ref('main')
const presetView = ref('')

const VIEW_MAP: Record<string, Component> = {
  encryption: EncryptionView,
  layout: LayoutView,
  source: SourceView,
  visibility: VisibilityView,
} as const

const viewComponent = computed(() => VIEW_MAP[currentView.value])
const layout = computed(() => props.activeView.layout)

const actions = computed(() => {
  return [
    {
      label: t('data.layout._'),
      value: 'layout',
      icon: 'mdi-table',
      sideLabel: getArrayItem(DatabaseLayouts.value, layout.value).label
    },
    {
      label: t('data.property.visibility'),
      value: 'visibility',
      icon: 'visibility',
      sideLabel: `${props.table?.getVisibleLeafColumns().length}`
    },
    // {
    //   label: 'Filter',
    //   value: 'filter',
    //   icon: 'filter_list',
    // },
    // {
    //   label: 'Sort',
    //   value: 'sort',
    //   icon: 'codicon-arrow-swap',
    //   iconClass: 'rotate-90',
    // },
    {
      label: t('data.source._'),
      value: 'source',
      icon: 'route',
      sideLabel: props.activeView?.source?.name,
      separator: true,
      group: t('data.source.settings'),
    },
    {
      label: t('data.source.encryption'),
      value: 'encryption',
      icon: 'o_security',
    },
  ] as Indexable[]
})

function onAction(action: Indexable) {
  switch (action.value) {
    case 'encryption':
    case 'layout':
    case 'source':
    case 'visibility':
      currentView.value = action.value
      break
  }
}

function onBack() {
  currentView.value = 'main'
}

function onBeforeShow() {
  view.value = props.activeView
  currentView.value = presetView.value || props.defaultView
}

function onSaveName() {
  props.viewActions.saveDataView({
    id: view.value.id,
    name: view.value.name
  }).then(res => {
    view.value = res
  })
}

const close = () => {
  menuRef.value?.close()
}

const show = (view = 'main') => {
  presetView.value = view
  menuRef.value?.show()
}

defineExpose({
  close,
  show,
})
</script>

<style lang="scss">
.view-settings-menu {
  header {
    .q-btn {
      padding: 0;
      min-width: unset;
      min-height: unset;
      width: 24px;
      height: 24px;
    }
  }

  .q-item {
    padding: 4px !important;
  }
}
</style>
