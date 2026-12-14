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
                 @new-row="onNewRow" />
      <o-database-container>
        <table-view v-bind="{ ...props, ...databaseState, ...databaseViewState, targetRole }"
                    @action="onAction"
                    @new-row="onNewRow"
                    @open-row="onOpenRow"
                    :class="{ 'side-shown': dialog.type === 'database-side' }" />
      </o-database-container>
    </template>
  </o-node-view>
</template>

<script setup lang="ts">
import { computed, onBeforeMount, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { nodeViewProps } from '@tiptap/vue-3'
import { OBlockPlaceholder, ONodeView } from '@yiitap/vue'

import ODatabaseContainer from 'components/database/ODatabaseContainer.vue'
import ViewTabs from './view-tabs/index.vue'
import TableView from './view-containers/table/index.vue'
import PlaceholderMenu from './PlaceholderMenu.vue'

import useDatabase from 'src/hooks/useDatabase'
import useCommon from 'core/hooks/useCommon'
import useWorkspaceCollab from 'src/hooks/useWorkspaceCollab'
import { CollabEvent } from 'src/types/collab'

const props = defineProps(nodeViewProps)

const route = useRoute()
const { dialog, showDialog, hideDialog } = useCommon()
const {
  databaseState,
  databaseAction,
  databaseViewState,
  databaseViewAction,
  onApiAction,
} = useDatabase()
const { publishCollabEvent, subscribeCollabEvent } = useWorkspaceCollab()

const currentRow = ref<Indexable>({})
const menuRef = ref<InstanceType<typeof PlaceholderMenu>>()

const { targetId, targetRole } = props.extension.options
const databaseId = computed(() => props.node.attrs.databaseId)
const viewId = computed(() => props.node.attrs.viewId)
const defaultSourceName = computed(() => props.node.attrs.defaultSourceName)
const activeView = computed(() => databaseViewState.activeView)
const activeDataSourceId = computed(() => activeView.value?.dataSourceId)

const isEmpty = computed(() => {
  return !databaseId.value || !viewId.value
})

function init() {
  if (isEmpty.value) {
    onShowPopover(true)
  } else {
    if (databaseId.value) {
      databaseViewAction.getViews(databaseId.value)
    }

    databaseAction.init(targetRole)
  }

  console.log('init', { targetId, targetRole })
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
  init()
}

// ----------------------------------------------------------------------------
// Not Empty
// ----------------------------------------------------------------------------
function onNewRow() {
  onOpenRow({})
}
function onOpenRow(row: any) {
  currentRow.value = row

  showDialog({
    type: 'database-side',
    data: row,
    states: {
      ...databaseState,
      ...databaseViewState
    },
    actions: {
      ...databaseAction,
      setCurrentRow: (row: any) => {
        currentRow.value = row
      },
      publishRefresh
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
    default:
      onApiAction(action)
  }
}

// ----------------------------------------------------------------------------
// Collab Event
// ----------------------------------------------------------------------------
function publishRefresh() {
  // console.log('publishRefresh')
  // publishCollabEvent(CollabEvent.DATA_SOURCE_REFRESH, {
  //   dataSourceId: activeDataSourceId.value
  // })
}

function refresh(meta: Indexable) {
  console.log('refresh', meta)
  if (meta.dataSourceId === activeDataSourceId.value) {
    databaseAction.updateRawData()
  }
}

watch(defaultSourceName, (newValue) => {
  databaseViewAction.updateDefaultSourceName(newValue, targetId)
})

watch(() => route.fullPath, hideDialog)

onBeforeMount(() => {
  init()
  // subscribeCollabEvent(CollabEvent.DATA_SOURCE_REFRESH, (meta: Indexable) => {
  //   console.log('DATA_SOURCE_REFRESH', meta)
  //   refresh(meta)
  // })
})

onBeforeUnmount(() => {
  //
})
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
