<template>
  <q-dialog ref="modal"
            :seamless="position === 'right'"
            :maximized="maximized"
            @before-show="onBeforeShow"
            @show="$emit('show')"
            @hide="hide"
            :position="position as 'standard'"
            :class="`o-common-side-dialog ${view}`">
    <!-- Standard Dialog -->
    <q-card :style="contentStyle"
            class="column bg-white dialog-card"
            v-if="position==='standard'">
      <q-card-section class="col-auto bg-deep no-padding no-drag-region header" v-if="!printing">
        <q-toolbar>
          <q-toolbar-title class="row items-center text-readable">
            <slot name="toolbar-left"></slot>
          </q-toolbar-title>

          <div class="row text-tips actions">
            <slot name="toolbar-right"></slot>
          </div>
          <o-tool-bar-overlay v-if="view==='full-screen'" />
        </q-toolbar>
      </q-card-section>

      <q-card-section class="col no-padding full-width">
        <slot name="content"></slot>
      </q-card-section>
    </q-card>

    <!-- Side Dialog -->
    <q-layout view="lhh LpR lff" container :style="contentStyle" class="bg-secondary" v-else>
      <q-header class="bg-secondary text-info header no-drag-region">
        <q-toolbar>
          <q-toolbar-title class="row items-center text-readable">
            <slot name="toolbar-left"></slot>
          </q-toolbar-title>
          <div class="row text-tips actions">
            <slot name="toolbar-right"></slot>
          </div>
          <o-tool-bar-overlay v-if="view==='full-screen'" />
        </q-toolbar>
      </q-header>
      <q-page-container :class="{'print': printing}">
        <q-page class="bg-secondary" v-if="scrollable">
          <q-scroll-area class="o-page-container">
            <section>
              <slot name="content"></slot>
            </section>
          </q-scroll-area>
        </q-page>
        <section v-else>
          <slot name="content"></slot>
        </section>
      </q-page-container>

      <div class="dialog-resizer"
           :class="`${isResizing ? 'is-resizing' : '' }`" v-if="view==='normal'">
        <div
          class="resize-handle"
          v-touch-pan.horizontal.prevent.mouse.preserveCursor="onMouseMove">
        </div>
      </div>
    </q-layout>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch, nextTick } from 'vue'
import OToolBarOverlay from 'core/components/electron/OToolBarOverlay.vue'
import useDialog from 'core/hooks/useDialog'

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  fullScreen: {
    type: Boolean,
    default: false
  },
  position: {
    type: String,
    default: 'right'
  },
  style: {
    type: Object,
    default: function () {
      return { }
    }
  },
  scrollable: {
    type: Boolean,
    default: false
  },
  side: {
    type: String as () => 'left' | 'right',
    default: 'right'
  },
})
const emit = defineEmits(['confirm', 'hide', 'show', 'before-show', 'action'])

const { onHide } = useDialog()
const modal = ref()
const positionAlt = ref('right')
const view = ref('normal')
const printing = ref(false)

const width = ref(0)
const minWidth = ref(0)
const maxWidth = ref(0)
const isResizing = ref(false)
const startX = ref(0)
const startWidth = ref(0)

function hide() {
  emit('hide')
  onHide()
}

function onMouseMove(e :any) {
  if (e.isFirst) {
    startWidth.value = width.value
    startX.value = e.position.left
    isResizing.value = true
    document.documentElement.style.cursor = 'col-resize'
  } else if (e.isFinal) {
    isResizing.value = false
    document.documentElement.style.cursor = ''
  } else {
    const deltaX = props.side === 'left'
      ? e.position.left - startX.value
      : startX.value - e.position.left
    const newWidth = startWidth.value + deltaX
    width.value = Math.max(minWidth.value, Math.min(maxWidth.value, newWidth))
    emit('action', { value: 'resize', width: width.value })
  }
}

function onBeforeShow() {
  emit('before-show')
  positionAlt.value = props.position
  setWidth()
}

function setWidth() {
  const defaultWidth = toPixel(props.style.width)
  minWidth.value = toPixel(props.style.minWidth) || defaultWidth
  maxWidth.value = toPixel(props.style.maxWidth) || 2 * defaultWidth
  width.value = Math.max(defaultWidth, minWidth.value)
  width.value = Math.min(width.value, maxWidth.value)
}

function toPixel(value: string) {
  let v = (value || '0').replace('px', '')
  if (v.includes('vw')) {
    const viewportWidth = window.innerWidth
    v = v.replace('vw', '')
    return (parseInt(v) / 100) * viewportWidth
  } else {
    return parseInt(v)
  }
}

const maximized = computed(() => {
  return props.position === 'right' || view.value === 'full-screen'
})

const contentStyle = computed(() => {
  return props.position === 'right'
    ? { width: `${width.value}px` }
    : { width: '90vw', height: '90vh' }
})

watch(
  () => props.show,
  (newValue) => {
    if (newValue) {
      view.value = props.fullScreen ? 'full-screen' : 'normal'
      modal.value.show()
    } else {
      modal.value.hide()
    }
  }
)

watch(() => props.style, (newValue) => {
  setWidth()
})

onMounted(() => {
  if (props.show) {
    modal.value.show()
  }
})
</script>

<style lang="scss">
.o-common-side-dialog {
  .q-dialog__inner {
    margin-top: 48px;
  }
  .q-layout-container {
    box-shadow: var(--p-side-shadow) !important;
  }
  .q-layout-container > div > div {
    overflow: hidden;
  }
  .q-dialog__inner--standard {
    .dialog-card {
      border-radius: 12px !important;
    }
  }

  .q-dialog__inner--maximized > div,
  .q-dialog__inner--minimized > div {
    max-width: 1200px !important;
  }

  .q-dialog__inner--right {
    .q-layout-container {
      max-height: 100vh !important;
    }
  }

  .q-toolbar {
    min-height: 40px;
    padding: 0 8px;

    .q-toolbar__title, .actions {
      gap: 8px;
    }

    .actions.mores {
      opacity: 0;
      visibility: hidden;
      transition: opacity 0.15s ease, visibility 0s 0.15s;
    }

    .q-btn {
      height: 24px !important;
      width: 24px !important;
      min-height: unset;
      min-width: unset;
      padding: 0;
    }

    .q-icon, .o-icon {
      font-size: 1.2rem;
    }

    svg.o-icon {
      width: 20px;
      height: 20px;
    }

    .q-separator {
      margin: 3px 0;
    }

    &:hover {
      .actions.more {
        opacity: 1;
        visibility: visible;
      }
    }
  }

  .q-tab-panel {
    padding: 16px 0;
  }

  .o-console-section {
    .console-header {
      border-bottom: solid 1px var(--q-accent);

      .console-toolbar {
        padding: 0 1rem;

        .btn-star, .btn-collapse, .btn-fullscreen {
          display: none;
        }
      }
    }
    .console-content {
      padding: 0;
    }
  }

  .dialog-resizer {
    position: absolute;
    top: 0;
    bottom: 0;
    background: transparent;
    z-index: 1001;
    cursor: col-resize;
    user-select: none;
    width: 4px;

    &.left {
      right: 0;
    }

    &.right {
      left: 0;
    }

    .resize-handle {
      position: absolute;
      left: -6px;
      right: -6px;
      top: 0;
      bottom: 0;
      cursor: col-resize;
      user-select: none;
      z-index: 1000;
      background: transparent;
    }
  }

  &.card {
    .q-dialog__backdrop {
      background: rgba(0, 0, 0, 0.1);
    }
    .q-dialog__inner {
      margin: 10px;

      .q-layout-container {
        border-radius: 6px !important;
        box-shadow: 0 2px 6px rgb(0 0 0 / 20%);
      }
    }
  }

  &.full-screen {
    .q-dialog__inner {
      margin: 0 !important;
    }
  }

  .o-page-container {
    .q-scrollarea__content {
      width: 100%;
    }
  }
}

</style>
