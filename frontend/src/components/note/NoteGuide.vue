<template>
  <section class="note-guide">
    <div class="text-tips">{{ $t('getStartedWith') }}</div>
    <div class="row actions">
      <q-btn icon="mdi-creation-outline"
             label="Ask AI"
             flat rounded
             @click="onAction('ai')" />
      <q-btn icon="mdi-database-outline"
             :label="$t('data.database._')"
             flat rounded
             @click="onAction('database')" />
      <q-btn icon="mdi-table"
             :label="$t('data.layout.table')"
             flat rounded
             @click="onAction('table')" />
      <q-btn icon="mdi-shape-outline"
             :label="$t('data.source.template._')"
             flat rounded
             @click="onAction('templates')" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { Editor } from '@tiptap/core'
import useNote from 'src/hooks/useNote'
import useNoteCollab from 'src/hooks/useNoteCollab'
import { databaseService } from 'src/api/service/remote'

const props = defineProps({
  editor: {
    type: Editor,
    required: true
  }
})
const emit = defineEmits(['role'])


const { currentNote } = useNote()
const { setRole } = useNoteCollab()

function onAction(action: string) {
  switch (action) {
    case 'database':
      insertNewDatabase()
      break
  }
}

function insertNewDatabase() {
  // Init data source and data view
  databaseService.init({
    targetId: currentNote.value.id,
    targetType: 'note',
    sourceName: currentNote.value.title,
  }).then(res => {
    // Set note as database
    emit('role', 'database')

    // Insert atom database block
    props.editor?.chain().focus().insertDatabaseBlock({
      databaseId: res.databaseId,
      viewId: res.id
    }).run()
  })

}

</script>
