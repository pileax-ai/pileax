<template>
  <o-common-side-dialog :show="show"
                        :position="positionAlt"
                        :style="style"
                        scrollable
                        seamless
                        class="o-note-side-dialog"
                        @before-show="onBeforeShow"
                        @show="emit('show')"
                        @hide="emit('close')"
                        @action="onAction">
    <template #toolbar-left>
      <q-btn flat v-close-popup>
        <o-icon name="icon-arrow-chevron-double-forward" />
      </q-btn>
      <q-btn flat
             @click="emit('action', { action: 'fullPage' })">
        <q-icon name="mdi-arrow-expand" class="rotate-90" />
      </q-btn>
      <q-btn flat>
        <o-icon name="icon-peek-side" />
        <o-menu class="pi-menu show-side-icon" :offset="[0, 8]">
          <template v-for="(item, _index) in views" :key="_index">
            <o-common-item v-bind="item" clickable
                           :side-icon="positionAlt === item.value ? 'done' : ''"
                           @click="onAction(item)" />
          </template>
        </o-menu>
      </q-btn>

      <div class="row actions more">
        <q-separator vertical />
        <q-btn flat :disable="!navi.previous"
               @click="emit('action', { action: 'previous' })">
          <o-icon name="arrow_forward_ios"
                  size="1rem"
                  class="rotate-270" />
        </q-btn>
        <q-btn flat :disable="!navi.next"
               @click="emit('action', { action: 'next' })">
          <q-icon name="arrow_forward_ios"
                  size="1rem"
                  class="rotate-90" />
        </q-btn>
      </div>
    </template>
    <template #toolbar-right>
      <slot name="note-actions"></slot>
    </template>

    <template #content>
      <slot name="content"></slot>
    </template>
  </o-common-side-dialog>
</template>

<script setup lang="ts">
import { computed, ref, type PropType } from 'vue'
import OCommonSideDialog from 'core/components/dialog/OCommonSideDialog.vue'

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
  navi: {
    type: Object as PropType<Indexable>,
    required: true
  },
})
const emit = defineEmits(['confirm', 'close', 'show', 'action'])

const positionAlt = ref('right')

const views = computed(() => {
  return [
    { label: 'Side peek', value: 'right', icon: 'icon-peek-side' },
    { label: 'Center peek', value: 'standard', icon: 'icon-peek-center' },
    { label: 'Full page', value: 'fullPage', icon: 'icon-peek-full' },
    { label: 'New tab', value: 'newTab', icon: 'icon-tabs' },
  ]
})

function onAction(action: Indexable) {
  switch (action.value) {
    case 'right':
    case 'standard':
      positionAlt.value = action.value
      break
    case 'fullPage':
      emit('action', { action: 'fullPage' })
      break
    case 'newTab':
      emit('action', { action: 'newTab' })
      break
    case 'resize':
      emit('action', { action: 'resize', value: action.width })
      break
  }
}

function onBeforeShow() {
  positionAlt.value = props.position
}
</script>

<style lang="scss">
.o-note-side-dialog {
}

</style>
