<template>
  <div class="note-cover-manager">
    <header class="row col-12 items-end justify-between">
      <div class="">
        <q-tabs v-model="currentTab"
                align="left"
                inline-label>
          <template v-for="(item, index) in tabs" :key="index">
            <q-tab :name="item.value" :label="item.label" />
          </template>
        </q-tabs>
      </div>
      <div class="row items-center full-height">
        <q-btn label="Remove" class="text-readable" flat
               @click="emit('cover', {type: 'remove', cover: ''})" />
      </div>
    </header>


    <q-tab-panels v-model="currentTab"
                  class="bg-transparent"
                  keep-alive>
      <q-tab-panel name="gallery">
        <gallery-tab @cover="emit('cover', $event)" />
      </q-tab-panel>
      <q-tab-panel name="upload">
        <upload-tab @cover="emit('cover', $event)" />
      </q-tab-panel>
    </q-tab-panels>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onBeforeMount, computed } from 'vue'
import useNote from 'src/hooks/useNote'
import GalleryTab from './gallery-tab.vue'
import UploadTab from './upload-tab.vue'

const emit = defineEmits(['cover'])

const { currentNote } = useNote()
const currentTab = ref('gallery')

const tabs = computed(() => {
  return [
    {
      label: 'Gallery',
      value: 'gallery'
    },
    {
      label: 'Upload',
      value: 'upload'
    }
  ]
})
</script>

<style lang="scss">
.note-cover-manager {
  width: 600px;
  padding: 0;

  header {
    padding: 0 10px;
    height: 42px;
    border-bottom: solid 1px var(--q-dark);
  }
  .q-tab, .q-btn {
    min-height: 20px;
    border-radius: 4px;
  }
}
</style>
