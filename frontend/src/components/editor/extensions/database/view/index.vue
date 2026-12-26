<template>
  <o-node-view
    v-bind="props"
    class="o-database-block-view has-toolbar"
    :class="{
      readonly: !editor?.isEditable,
      init: isEmpty,
    }"
    as="div"
    @click="onShowPopover(true)"
  >
    <o-block-placeholder icon="cards"
                         :placeholder="$t('data.database.add')"
                         v-if="isEmpty">
      <template #right>
        <placeholder-menu ref="menuRef"
                          :target-id="targetId"
                          @set-view="onSetView" />
      </template>
    </o-block-placeholder>
    <template v-else>
      <view-tabs v-bind="{ ...props, ...databaseState, ...databaseViewState }"
                 @new-row="onNewRow"
                 @new-template="onNewTemplate"
                 @open-template="onOpenTemplate" />
      <o-database-container>
        <component :is="viewContainer"
                   v-bind="{ ...props, ...databaseState, ...databaseViewState, targetRole }"
                   @action="onAction"
                   @new-row="onNewRow"
                   @open-row="onOpenRow"
                   :class="{ 'side-shown': dialog.type === 'database-side' }" />
      </o-database-container>
    </template>
  </o-node-view>
</template>

<script setup lang="ts">
import { computed, onBeforeMount, onMounted, ref, watch, type Component } from 'vue'
import { useRoute } from 'vue-router'
import { nodeViewProps } from '@tiptap/vue-3'
import { OBlockPlaceholder, ONodeView } from '@yiitap/vue'

import ODatabaseContainer from 'components/database/ODatabaseContainer.vue'
import ViewTabs from './view-tabs/index.vue'
import TableView from './view-containers/table/index.vue'
import GalleryView from './view-containers/gallery/index.vue'
import PlaceholderMenu from './PlaceholderMenu.vue'

import useDatabase from 'src/hooks/useDatabase'
import useCommon from 'core/hooks/useCommon'

const props = defineProps(nodeViewProps)

const route = useRoute()
const { dialog, showDialog, hideDialog } = useCommon()
const {
  databaseState,
  databaseAction,
  databaseViewState,
  databaseViewAction,
} = useDatabase()

const menuRef = ref<InstanceType<typeof PlaceholderMenu>>()

const { targetId, targetRole } = props.extension.options
const databaseId = computed(() => props.node.attrs.databaseId)
const viewId = computed(() => props.node.attrs.viewId)
const defaultSourceName = computed(() => props.node.attrs.defaultSourceName)

const isEmpty = computed(() => {
  return !databaseId.value || !viewId.value
})

const VIEW_CONTAINERS: Record<string, Component> = {
  table: TableView,
  gallery: GalleryView,
}

const viewContainer = computed(() => {
  const layout = databaseViewState.activeView?.layout || 'table'
  return VIEW_CONTAINERS[layout] ?? TableView
})

function init() {
  if (isEmpty.value) {
    onShowPopover(true)
  } else {
    if (databaseId.value) {
      databaseViewAction.getViews(databaseId.value)
    }

    databaseAction.init(databaseId.value, targetRole)
  }

  // console.log('init', { targetId, targetRole })
}

// ----------------------------------------------------------------------------
// Empty
// ----------------------------------------------------------------------------
function onShowPopover(value: boolean) {
  if (value) {
    menuRef.value?.show()
  } else {
    menuRef.value?.close()
  }
}

function onSetView(value: Indexable) {
  props.updateAttributes(value)
}

// ----------------------------------------------------------------------------
// Not Empty
// ----------------------------------------------------------------------------
function onNewRow(row = {}) {
  onOpenRow(row)
}

function onOpenRow(row: any) {
  showDialog({
    type: 'database-side',
    data: row,
    states: {
      ...databaseState,
      ...databaseViewState
    },
    actions: {
      ...databaseAction,
    }
  })
}

function onNewTemplate() {
  onOpenTemplate({})
}

function onOpenTemplate(row: Indexable) {
  showDialog({
    type: 'database-template',
    data: row,
    states: {
      ...databaseState,
      ...databaseViewState
    },
    actions: {
      ...databaseAction,
    }
  })
}

function onAction(action: Indexable) {
  switch (action.value) {
    case 'updateFilter':
      databaseViewAction.updateViewFilter(action.filter, false)
      break
    case 'updateSort':
      databaseViewAction.updateViewSort(action.sort)
      break
    case 'updateProperty':
      databaseViewAction.updateProperty(action.property)
      break
  }
}

watch(databaseId, (newValue) => {
  init()
})

watch(defaultSourceName, (newValue) => {
  databaseViewAction.updateDefaultSourceName(newValue, targetId)
})

watch(() => route.fullPath, hideDialog)

onMounted(init)
</script>

<style lang="scss">
.o-database-block-view {
  position: relative;
  display: block;
  width: 100%;
  margin: 6px 0;

  &.init {
    cursor: pointer;
  }
}
</style>
