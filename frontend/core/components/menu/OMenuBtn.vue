<template>
  <q-btn class="o-menu-btn"
         :class="{ 'menu-shown': menu }"
         @mouseenter="enableHover && (menuOver = true)"
         @mouseleave="enableHover && (menuOver = false)">
    <slot name="icon"></slot>
    <q-icon :name="icon" v-if="icon" />
    <div class="row items-center label" v-if="!iconOnly">
      <span v-if="label">{{label}}</span>
      <slot name="label"></slot>
    </div>

    <slot></slot>

    <q-icon :name="iconRight" class="text-tips" v-if="iconRight" />
    <q-icon :name="menu ? 'mdi-chevron-up' : 'mdi-chevron-down'"
            class="dropdown"
            v-if="dropdown" />

    <q-menu v-model="menu"
            :anchor="anchor"
            :self="self"
            :offset="offset"
            :class="menuClass"
            @before-show="onBeforeShow"
            @before-hide="menu = false">
      <div :style="{minWidth: minWidthAlt, maxHeight: maxHeight}">
        <q-list no-border link inset-delimiter
                @mouseenter="enableHover && (listOver = true)"
                @mouseleave="enableHover && (listOver = false)">
          <template v-for="(item, index) in actions" :key="index">
            <template v-if="!item.hidden">
              <q-separator class="bg-accent" v-if="item.separator" />
              <o-common-item clickable closable
                             v-bind="item"
                             @click="emit('action', item)" />
            </template>
          </template>

          <slot name="menu"></slot>
        </q-list>
      </div>
    </q-menu>
  </q-btn>
</template>

<script setup lang="ts">
import type { PropType} from 'vue'
import { onActivated, onDeactivated, onMounted, ref, watch } from 'vue'
import { debounce } from 'quasar'

const props = defineProps({
  enableHover: {
    type: Boolean,
    default: false
  },
  defaultOpen: {
    type: Boolean,
    default: false
  },
  persistent: {
    type: Boolean,
    default: false
  },
  dropdown: {
    type: Boolean,
    default: false
  },
  icon: {
    type: String,
    default: ''
  },
  iconRight: {
    type: String,
    default: ''
  },
  iconOnly: {
    type: Boolean,
    required: false
  },
  label: {
    type: String,
    default: ''
  },
  anchor: {
    type: String as PropType<PositionType>,
    default: 'bottom left'
  },
  self: {
    type: String as PropType<PositionType>,
    default: 'top left'
  },
  offset: {
    type: Array,
    default: function () {
      return [0, 4]
    }
  },
  minWidth: {
    type: String,
    default: '160px'
  },
  maxHeight: {
    type: String,
    default: '60vh'
  },
  menuClass: {
    type: String,
    default: 'pi-menu'
  },
  actions: {
    type: Array as PropType<Indexable[]>,
    default: () => ([])
  },
})
const emit = defineEmits(['before-show', 'action'])

const menu = ref(false)
const menuOver = ref(false)
const listOver = ref(false)
const minWidthAlt = ref('160px')

const onBeforeShow = () => {
  menu.value = true
  emit('before-show')
}

const toggleMenu = debounce(() => {
  menu.value = menuOver.value || listOver.value
}, 200)

const close = () => {
  menu.value = false
}

const show = () => {
  menu.value = true
}

watch(menuOver, () => {
  toggleMenu()
})

watch(listOver, () => {
  toggleMenu()
})

watch(() => props.minWidth, (newValue) => {
  minWidthAlt.value = newValue
})

onMounted(() => {
  menu.value = props.defaultOpen
  minWidthAlt.value = props.minWidth
})

onActivated(() => {
  menu.value = props.defaultOpen
  minWidthAlt.value = props.minWidth
})

onDeactivated(() => {
  menu.value = false
})

defineExpose({
  close,
  show
})
</script>

<style lang="scss">
.o-menu-btn {
  &.text-lowercase {
    .label {
      text-transform: lowercase;
    }
  }

  &.q-btn--outline:before {
    border: solid 0.5px var(--p-text-tertiary);
  }

  .q-btn__content {
    .label {
      margin: 0 4px;
    }
  }
  .q-icon {
    font-size: 1.4rem;

    &.dropdown {
      font-size: 1.2rem;
      color: var(--p-text-tertiary);
    }
  }
  svg {
    height: 1.2rem;
    width: 1.2rem;
  }
}
</style>
