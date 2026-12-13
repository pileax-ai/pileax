<template>
  <o-menu-btn ref="menuRef"
              class="sort-value-btn"
              menu-class="pi-menu sort-btn-menu show-side-icon"
              anchor="bottom left" self="top left"
              min-width="200px"
              :label="option?.label"
              dropdown>
    <template #menu>
      <section class="sort-items">
        <template v-for="(opt, _index) in options" :key="`opt-${_index}`">
          <o-common-item v-bind="opt"
                         :side-icon="opt.value === data.value ? 'done' : ''"
                         dense clickable
                         @click="onSelect(opt)" />
        </template>
      </section>
    </template>
  </o-menu-btn>
</template>

<script setup lang="ts">
import { computed, onBeforeMount, PropType, ref } from 'vue'
import OMenuBtn from 'core/components/menu/OMenuBtn.vue'

import useMetadata from 'src/hooks/useMetadata'
import useDatabaseView from 'src/hooks/useDatabaseView'

const props = defineProps({
  data: {
    type: Object as PropType<Indexable>,
    default: () => {}
  }
})
const emit = defineEmits(['select'])

const {
  getColumn,
  getColumnId,
  getLabel,
  getIcon,
  getFilterKey,
  getPropertyType,
  getDefaultFilterValue
} = useDatabaseView()
const { SortOptions } = useMetadata()

const menuRef = ref<InstanceType<typeof OMenuBtn>>()
const operator = ref('')
const value = ref<any>('')

const options = computed(() => {
  return SortOptions.value.filter(o => o.filters.includes(props.data.propertyType))
})

const option = computed(() => {
  return options.value.find(o => o.value === props.data.value)
})

function onSelect(opt: Indexable) {
  emit('select', opt.value)
  menuRef.value?.close()
}
</script>

<style lang="scss">
.sort-value-btn {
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
