<template>
  <o-common-item class="option-item drag-item"
                 :class="{ 'active': showMenu }"
                 icon="drag_indicator"
                 :side-icon="showMenu ? 'keyboard_arrow_down' : 'chevron_right'"
                 clickable>
    <template #main>
      <div>
        <o-chip v-bind="item" dense square />
      </div>
    </template>

    <o-menu class="option-item-menu pi-menu show-side-icon"
            anchor="bottom end"
            self="top end"
            maxHeight="50vh"
            :offset="[0, 2]"
            @before-show="onShow"
            @hide="showMenu = false">
      <header>
        <q-input v-model="label" class="pi-database-field q-mb-sm"
                 debounce="800"
                 outlined dense
                 @update:modelValue="saveLabel"
                 @keyup.enter.stop="saveLabel" />
        <o-common-item icon="o_delete"
                       :label="$t('delete')"
                       class="bg-accent"
                       dense clickable closable="1"
                       @click="emit('delete')" />
      </header>
      <q-separator class="bg-accent" />
      <q-item-label class="text-tips q-py-xs">
        {{ $t('color') }}
      </q-item-label>

      <template v-for="(color, index) in ReadableColors" :key="index">
        <o-common-item v-bind="color"
                       :side-icon="color.color === item.color ? 'done' : ''"
                       clickable dense
                       @click="onColor(color)" />
      </template>
    </o-menu>
  </o-common-item>
</template>

<script setup lang="ts">
import { computed, ref, PropType } from 'vue'
import useMetadata from 'src/hooks/useMetadata'
import OMenu from 'core/components/menu/OMenu.vue'

const props = defineProps({
  item: {
    type: Object as PropType<Indexable>,
    default: () => {}
  }
})
const emit = defineEmits(['changed', 'delete'])
const { ReadableColors } = useMetadata()
const label = ref('')
const showMenu = ref(false)

function onShow() {
  label.value = props.item.label
  showMenu.value = true
}

function onColor(color: Indexable) {
  emit('changed', {
    ...props.item,
    color: color.color
  })
}

function saveLabel() {
  console.log('label', label.value)
  emit('changed', {
    ...props.item,
    label: label.value
  })
}
</script>

<style lang="scss">
.option-item {
  padding: 0 4px !important;
  height: 32px !important;

  .q-avatar:hover {
    cursor: grab;
  }

  .o-icon {
    font-size: 16px;
  }
}
</style>
