<template>
  <section class="pi-database-views">
    <source-title v-bind="props" />

    <section class="row items-center text-readable">
      <div class="row items-center no-wrap text-tips views"
           :class="dialog.type === 'database-side' && targetRole === 'database' ? '' : 'col'">
        <draggable :list="tabs"
                   item-key="name"
                   tag="div"
                   ghost-class="pi-draggable-ghost"
                   chosen-class="pi-draggable-chosen"
                   direction="horizontal"
                   axis="x"
                   :force-fallback="true"
                   fallback-axis="x"
                   fallback-on-body="true"
                   fallback-class="pi-draggable-fallback-rounded"
                   :animation="300"
                   class="row items-center no-wrap tabs"
                   @end="onDragEnd">
          <template #item="{ element: item }">
            <q-chip v-bind="item"
                    class="text-tips"
                    :class="{ 'active': item.id === viewId }"
                    @click="onSelectView(item.id)"
                    @contextmenu.prevent="onShowViewMenu(item.id)"
                    clickable>
              <view-menu :ref="setMenuRef(item.id)"
                         v-bind="props"
                         :view="item"
                         no-parent-event
                         @action="onViewAction"
                         @duplicate="onSelectView($event)" />
            </q-chip>
          </template>
        </draggable>

        <q-btn icon="add" class="add" size="0.8rem" flat round @click="onAddView">
          <o-tooltip transition>{{ $t('data.view.add') }}</o-tooltip>
        </q-btn>
      </div>
      <div class="row col-auto items-center text-tips settings">
        <q-btn icon="filter_list"
               :class="{ 'text-primary': filter.length }"
               flat @click="onToggleFilter">
          <o-tooltip transition>{{ $t('filter') }}</o-tooltip>
        </q-btn>
        <q-btn flat @click="onToggleFilter">
          <o-icon name="codicon-arrow-swap"
                  class="rotate-90"
                  :class="{ 'text-primary': sort.length }" />
          <o-tooltip transition>{{ $t('sort') }}</o-tooltip>
        </q-btn>
        <q-input ref="searchRef"
                 v-model="searchTerm"
                 :placeholder="$t('typeToSearch')"
                 debounce="500"
                 :class="{ 'inactive': !searchActive }"
                 borderless
                 autofocus
                 clearable
                 @update:model-value="onSearch"
                 @focus="searchActive = true"
                 @blur="searchActive = false">
          <template #prepend>
            <q-btn icon="search"
                   :class="{ 'text-primary': searchTerm }"
                   flat @click="toggleSearch">
              <o-tooltip transition>{{ $t('search') }}</o-tooltip>
            </q-btn>
          </template>
        </q-input>
        <q-btn icon="mdi-tune-variant" flat>
          <o-tooltip transition>{{ $t('settings') }}</o-tooltip>
          <view-settings-menu ref="viewSettingMenuRef" v-bind="props" />
        </q-btn>
        <q-btn-dropdown :label="$t('new')"
                        class="bg-primary text-white"
                        content-class="pi-menu"
                        color="white"
                        split hover flat
                        :menu-offset="[0, 4]"
                        aria-haspopup="menu"
                        @click="emit('new-row')">
          <q-list role="menu" style="min-width: 320px;">
            <q-item-label class="text-tips q-py-sm">
              {{ $t('data.source.template.templateFor', { source: activeView.source.name }) }}
            </q-item-label>

            <o-common-item icon="mdi-file-outline"
                           :label="$t('data.database.newPage')"
                           clickable closable
                           @click="emit('new-row')" />
            <o-common-item icon="mdi-file-outline"
                           :label="$t('data.source.template.empty')"
                           clickable closable
                           @click="emit('new-row')" />

            <template v-if="false">
              <q-separator class="bg-accent" />

              <o-common-item icon="add" label="New template" clickable closable />
            </template>
          </q-list>
        </q-btn-dropdown>
      </div>
    </section>
    <section class="row items-center filters" v-if="showFilter && table">
      <template v-if="sort.length">
        <sort-btn v-bind="props" flat rounded dense />
        <q-separator class="bg-accent q-ma-xs" vertical />
      </template>
      <template v-for="(item, index) in filter" :key="index">
        <filter-btn v-bind="props"
                    :item="item"
                    flat rounded dense />
      </template>

      <add-filter-btn v-bind="props" flat rounded dense></add-filter-btn>
    </section>
  </section>
</template>

<script setup lang="ts">
import { type Component, computed, onMounted, ref, watch } from 'vue'
import draggable from 'vuedraggable'
import { nodeViewProps } from '@tiptap/vue-3'
import { databaseProps, databaseViewProps } from 'src/types/database'

import { QInput } from 'quasar'
import ViewSettingsMenu from './view-settings/index.vue'
import SourceTitle from './SourceTitle.vue'
import ViewMenu from './ViewMenu.vue'
import SortBtn from './sort/SortBtn.vue'
import FilterBtn from './filter/FilterBtn.vue'
import AddFilterBtn from './filter/AddFilterBtn.vue'
import { calcMovedOrderKey, getNewSortKey } from 'src/utils/database'
import useCommon from 'core/hooks/useCommon'
import useDialog from 'core/hooks/useDialog'

const props = defineProps({
  ...nodeViewProps,
  ...databaseProps,
  ...databaseViewProps
})
const emit = defineEmits(['viewChanged', 'new-row'])

const { t } = useCommon()
const { dialog, sideWidth } = useDialog()
const tabs = ref<Indexable[]>([])
const searchRef = ref<InstanceType<typeof QInput>>()
const searchTerm = ref('')
const searchActive = ref(false)
const showFilter = ref(false)
const menuRefs = ref<Record<string, InstanceType<typeof ViewMenu> | null>>({})
const viewSettingMenuRef = ref<InstanceType<typeof ViewSettingsMenu>>()

const { targetRole } = props.extension.options
const databaseId = computed(() => props.node.attrs.databaseId)

const viewId = computed({
  get() {
    return props.node.attrs.viewId
  },
  set(value) {
    props.updateAttributes({ viewId: value })
  },
})

const activeView = computed(() => {
  return props.views.find(v => v.id === viewId.value) || {}
})

function init() {
  updateTabs()
}

function toggleSearch() {
  if (searchActive.value) {
    searchRef.value?.blur()
  } else {
    searchRef.value?.focus()
  }
}

const setMenuRef = (id: string) => (el: unknown) => {
  menuRefs.value[id] = (el as InstanceType<typeof ViewMenu> | null) ?? null
}

function onViewAction(action: Indexable) {
  switch (action.value) {
    case 'rename':
    case 'edit':
      viewSettingMenuRef.value?.show()
      break
    case 'source':
      viewSettingMenuRef.value?.show('source')
      break
  }
}

function setNewActiveView() {
  if (props.views?.length) {
    const newActiveView = props.views.at(0)
    if (newActiveView) {
      viewId.value = newActiveView!.id
    }
  }
}

const LAYOUT_ICONS: Record<string, string> = {
  table: 'mdi-table',
  gallery: 'grid_view',
  list: 'view_list',
}

const LAYOUT_LABELS: Record<string, string> = {
  table: 'data.layout.table',
  gallery: 'data.layout.gallery',
  list: 'data.layout.list',
}

function updateTabs() {
  tabs.value = props.views.map(item => {
    return {
      label: item.name || t(LAYOUT_LABELS[item.layout] ?? 'data.layout.table'),
      name: item.id,
      icon: item.icon || LAYOUT_ICONS[item.layout] || 'mdi-table',
      id: item.id,
      sortKey: item.sortKey,
      source: item.source,
      data: item
    }
  })
}

function onAddView() {
  props.viewActions.saveDataView({
    databaseId: databaseId.value,
    dataSourceId: activeView.value.dataSourceId,
    sortKey: getNewSortKey(props.views as any)
  }).then((res: Indexable) => {
    viewId.value = res.id
  })
}

function onSelectView(id: string) {
  if (viewId.value === id) {
    onShowViewMenu(id)
  }

  viewId.value = id
}

function onShowViewMenu(id: string) {
  menuRefs.value[id]?.show()
}

function onDragEnd(event: { oldIndex: number, newIndex: number }) {
  const movedItem = tabs.value.at(event.newIndex)
  if (movedItem) {
    const sortKey = calcMovedOrderKey(tabs.value as any, event.newIndex)
    if (sortKey) {
      props.viewActions.saveDataView({
        id: movedItem.id,
        sortKey
      })
    } else {
      // todo:  rebalance
    }
  }
}

function onToggleFilter() {
  showFilter.value = !showFilter.value
}

function onSearch() {
  props.viewActions.search(searchTerm.value)
}

watch(activeView, (newValue) => {
  if (!newValue.id && props.views?.length) {
    setNewActiveView()
    return
  }

  props.viewActions.setActiveView(newValue)
})

watch(() => props.views, (newValue) => {
  updateTabs()
}, { deep: true })

watch(() => props.filter, (newValue, oldValue) => {
  const nextList = newValue ?? []
  const prevList = oldValue ?? []
  if (nextList.length > prevList.length) {
    showFilter.value = true
  }
}, { deep: true })

onMounted(init)
</script>

<style lang="scss">
.pi-database-views {
  .views {
    padding-right: 28px;

    .tabs {
      gap: 2px;
      overflow: hidden;
    }

    .q-chip {
      height: 32px;
      opacity: 0.8;
      margin: 0;
      background: transparent;

      &.active {
        opacity: 1;
        color: var(--q-info) !important;
        background: var(--q-dark) !important;
      }
    }

    .pi-draggable-fallback {
      border-radius: 16px;
    }
  }

  .filters {
    margin-top: 8px;
    padding: 6px 0;

    border-top: solid 1px var(--q-accent);

    .q-btn {
      padding: 0 8px;

    }
  }
}
</style>
