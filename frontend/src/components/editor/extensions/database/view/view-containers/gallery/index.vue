<template>
  <div class="pi-database-gallery">
    <template v-if="rows.length">
      <div class="gallery-grid" :class="cardSize" role="list">
        <gallery-card v-for="row in visibleRows"
                      :key="row.id"
                      :row="row"
                      :properties="properties"
                      :active="row.id === currentNote?.id"
                      role="listitem"
                      @open="emit('open-row', row)" />

        <!-- New card -->
        <div class="gallery-card new-card"
             role="listitem"
             @click="emit('new-row')">
          <q-icon name="add" />
          <span>{{ $t('data.database.newPage') }}</span>
        </div>
      </div>
    </template>

    <o-no-data :message="$t('query.noRecords')" image v-else />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Row } from '@tanstack/vue-table'

import GalleryCard from './GalleryCard.vue'

import useRowNote from 'src/hooks/useRowNote'
import { databaseProps, databaseViewProps } from 'src/types/database'

const props = defineProps({
  ...databaseProps,
  ...databaseViewProps,
})
const emit = defineEmits(['open-row', 'new-row'])

const { currentNote } = useRowNote()

// Empty rows (id === '') are placeholders rendered by the table view,
// the gallery replaces them with a single "New page" card.
const visibleRows = computed<Row<any, any>[]>(() => {
  return (props.rows as Row<any, any>[]).filter(row => !!row.original?.id)
})
const config = computed(() => props.activeView.config || {})
const cardSize = computed(() => config.value.cardSize || 'medium')
</script>
