<template>
  <section>
    <ai-provider-search-dialog v-if="type === 'ai-provider-search'" />
    <book-collection-dialog v-if="type === 'book-collection'" />
    <book-group-dialog v-if="type === 'book-group'" />
    <book-group-batch-dialog v-if="type === 'book-group-batch'" />
    <book-meta-dialog v-if="type === 'book-meta'" />
    <chat-to-note-dialog v-if="type === 'chat-note-select'" />
    <connect-dialog v-if="type === 'connect'" />
    <guide-dialog v-if="type === 'guide'" />
    <note-export-dialog v-if="type === 'note-export'" />
    <note-import-dialog v-if="type === 'note-import'" />
    <note-search-dialog v-if="type === 'note-search'" />
    <note-share-dialog v-if="type === 'note-share'" />
    <signin-dialog v-if="type === 'signin'" />
    <tips-dialog v-if="type === 'tips'" />
    <workspace-invite-dialog v-if="type === 'workspace-invite'" />
    <o-settings-dialog v-if="type === 'settings'" />
    <o-note-history-dialog v-if="type === 'note-history'" />
    <o-database-side-dialog scrollable v-if="type === 'database-side'" />
    <o-database-template-dialog scrollable v-if="type === 'database-template'" />
  </section>
</template>

<script setup lang="ts">
import {computed, watch} from 'vue'
import { useComponentStore } from 'stores/component'

import AiProviderSearchDialog from './AiProviderSearchDialog.vue'
import BookCollectionDialog from './BookCollectionDialog.vue'
import BookGroupDialog from './BookGroupDialog.vue'
import BookGroupBatchDialog from './BookGroupBatchDialog.vue'
import BookMetaDialog from './BookMetaDialog.vue'
import ChatToNoteDialog from './ChatToNoteDialog.vue'
import ConnectDialog from './ConnectDialog.vue'
import GuideDialog from './GuideDialog.vue'
import NoteExportDialog from './NoteExportDialog.vue'
import NoteImportDialog from './NoteImportDialog.vue'
import NoteSearchDialog from './NoteSearchDialog.vue'
import NoteShareDialog from './NoteShareDialog.vue'
import SigninDialog from './SigninDialog.vue'
import TipsDialog from './TipsDialog.vue'
import WorkspaceInviteDialog from './WorkspaceInviteDialog.vue'

import OSettingsDialog from 'src/components/settings/OSettingsDialog.vue'
import ONoteHistoryDialog from 'src/components/note/o-note-history-dialog/index.vue'
import ODatabaseSideDialog from 'src/components/database/ODatabaseSideDialog.vue'
import ODatabaseTemplateDialog from 'src/components/database/ODatabaseTemplateDialog.vue'

const componentStore = useComponentStore()

const type = computed(() => componentStore.dialog.type)

watch(() => type.value, (newValue) => {
  // console.log('type', type);
})
</script>

<style lang="stylus">
</style>
