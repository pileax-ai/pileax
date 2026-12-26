<template>
  <section class="row-note-guide" v-if="dataSourceId">
    <template v-for="(item, index) in templates" :key="index">
      <o-common-item :icon="item.icon || NoteDefaultIcon"
                     :label="item.title"
                     class="rounded"
                     clickable dense
                     @click="emit('template', item.id)">
      </o-common-item>
    </template>
  </section>
</template>

<script setup lang="ts">
import { Editor } from '@tiptap/core'
import useRowNote from 'src/hooks/useRowNote'
import { noteService } from 'src/api/service/remote'
import { computed, onBeforeMount, ref, watch } from 'vue'
import { NoteDefaultIcon } from 'core/constants/constant'

const props = defineProps({
  editor: {
    type: Editor,
    required: true
  }
})
const emit = defineEmits(['template'])

const { currentNote } = useRowNote()
const templates = ref<Indexable[]>([])

const dataSourceId = computed(() => currentNote.value.dataSourceId)

function queryTemplate() {
  if (!dataSourceId.value) return

  const body = {
    pageSize: 100,
    condition: {
      dataSourceId: dataSourceId.value,
      status: 1
    }
  }
  noteService.queryTemplate(body).then(res => {
    templates.value = res.list
  })
}

onBeforeMount(queryTemplate)
</script>
