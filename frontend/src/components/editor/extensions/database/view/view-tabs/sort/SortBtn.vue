<template>
  <o-menu-btn class="sort-btn text-primary"
              menu-class="pi-menu sort-btn-menu"
              anchor="bottom left" self="top left"
              min-width="200px"
              :label="sortInfo.label"
              dropdown
              @before-show="onShow">
    <template #icon>
      <o-icon :name="sortInfo.icon" :class="sortInfo.iconClass" />
    </template>
    <template #label>
      <div class="row items-center">
      </div>
    </template>
    <template #menu>
      <section class="sort-items">
        <draggable :list="sortItems"
                   item-key="name"
                   tag="div"
                   ghost-class="pi-draggable-ghost"
                   chosen-class="pi-draggable-chosen"
                   direction="horizontal"
                   :animation="300"
                   @end="onDragEnd">
          <template #item="{ element: item }">
            <div class="row items-center sort-item">
              <section class="row col items-center left">
                <o-icon name="drag_indicator" size="1.2rem" class="text-tertiary drag" />
                <o-menu-btn :icon="item.icon"
                            :label="item.label"
                            anchor="bottom left" self="top left"
                            min-width="240px" outline dropdown>
                  <template #menu>
                    {{ item.label }}
                  </template>
                </o-menu-btn>
                <sort-value-btn :data="item" outline dropdown
                                @select="onUpdateSort($event, item)" />
              </section>
              <div class="col-auto">
                <q-btn icon="close" class="close text-tertiary" flat
                       @click="onDeleteSort(item)" />
              </div>
            </div>
          </template>
        </draggable>
      </section>
    </template>
  </o-menu-btn>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import draggable from 'vuedraggable'
import OMenuBtn from 'core/components/menu/OMenuBtn.vue'
import SortValueBtn from './SortValueBtn.vue'
import useDatabaseView from 'src/hooks/useDatabaseView'
import { databaseProps, databaseViewProps } from 'src/types/database'
import useMetadata from 'src/hooks/useMetadata'

const props = defineProps({
  ...databaseProps,
  ...databaseViewProps,
})

const { SortOptions } = useMetadata()
const {
  getColumn,
  getColumnMeta,
} = useDatabaseView()

const sortItems = ref<Indexable[]>([])

const sortInfo = computed(() => {
  if (sortItems.value.length > 1) {
    return {
      icon: 'codicon-arrow-swap',
      iconClass: 'rotate-90',
      label: `${sortItems.value.length} sorts`
    }
  } else if (sortItems.value.length === 1) {
    const firstItem = sortItems.value[0]
    const sortOption = SortOptions.value.find(o => o.filters.includes(firstItem!.propertyType) && o.value === firstItem!.value)
    return {
      icon: sortOption?.icon || firstItem!.icon,
      label: firstItem!.label,
    }
  } else {
    return {
      icon: 'codicon-arrow-swap',
      iconClass: 'rotate-90',
      label: 'Sort'
    }
  }
})

function onDragEnd() {
  const newSort = sortItems.value.map(item => ({
    k: item.key,
    v: item.value
  }))
  props.viewActions.saveViewSort(newSort)
}

function init() {
  sortItems.value = props.sort.map((item: Indexable) => {
    const column = getColumn(item.k, props.columns)
    const meta = getColumnMeta(column)
    return {
      ...meta,
      key: item.k,
      value: item.v,
      item: item,
      column: column
    }
  })
}

function onUpdateSort(val: string, item: Indexable) {
  props.viewActions.updateViewSort({
    k: item.key,
    v: val
  })
}

function onDeleteSort(item: Indexable) {
  props.viewActions.deleteViewSort(item.key)
}

function onShow() {
  init()
}

watch(() => props.columns, () => {
  init()
}, { deep: true })

watch(() => props.sort, () => {
  init()
}, { deep: true })

onMounted(init)
</script>

<style lang="scss">
.sort-btn {
  .options {
    gap: 4px;

    .o-chip {
      margin: 0
    }
  }

  &-menu {
    .sort-item {
      &:not(:first-child) {
        margin-top: 8px;
      }

      .o-menu-btn {
        min-height: unset;
        height: 32px;
        padding: 4px 4px;
        border-radius: 6px;

        .q-icon:first-child {
          color: var(--p-text-tertiary);
        }

      }

      .left {
        gap: 4px;

        .drag {
          width: 28px;
          height: 28px;
          cursor: grab;
        }
      }

      .close {
        width: 28px;
        height: 28px;
        min-width: unset;
        min-height: unset;
        padding: 0;
        margin-left: 4px;

        .q-icon {
          font-size: 1.2rem;
        }
      }
    }
  }
}
</style>
