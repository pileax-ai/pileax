<template>
  <o-common-side-dialog
    :show="dialog.type === 'database-side'"
    :position="position"
    :style="{ width: sideWidth, minWidth: '600px' }"
    scrollable
    @action="onAction"
    @before-show="initRow"
  >
    <template #toolbar-left>
      <q-btn flat v-close-popup>
        <o-icon name="icon-arrow-chevron-double-forward" />
        <o-tooltip :message="$t('close')"
                   caption="Escape"
                   position="bottom" transition />
      </q-btn>
      <q-btn flat
             @click="onAction({ value: 'fullPage' })">
        <q-icon name="mdi-arrow-expand" class="rotate-90" />
        <o-tooltip :message="$t('data.side.fullPage')"
                   :caption="nativeShortcut('mod + ↵')"
                   position="bottom" transition />
      </q-btn>
      <q-btn flat>
        <o-icon name="icon-peek-side" />

        <o-menu class="pi-menu show-side-icon" :offset="[0, 8]">
          <template v-for="(item, _index) in views" :key="_index">
            <o-common-item v-bind="item" clickable
                           :side-icon="position === item.value ? 'done' : ''"
                           @click="onAction(item)" />
          </template>
        </o-menu>
      </q-btn>

      <div class="row actions more">
        <q-separator vertical />
        <q-btn flat :disable="!navi.previous"
               @click="onAction({ value: 'previous' })">
          <o-icon name="arrow_forward_ios"
                  size="1rem"
                  class="rotate-270" />
          <o-tooltip :message="$t('reading.prevPage')"
                     :caption="nativeShortcut('ctrl + shift + K')"
                     position="bottom" transition />
        </q-btn>
        <q-btn flat :disable="!navi.next"
               @click="onAction({ value: 'next' })">
          <q-icon name="arrow_forward_ios"
                  size="1rem"
                  class="rotate-90" />
          <o-tooltip :message="$t('reading.nextPage')"
                     :caption="nativeShortcut('ctrl + shift + J')"
                     position="bottom" transition />
        </q-btn>
      </div>
    </template>

    <template #toolbar-right>
      <row-note-actions :key="noteId" @action="onAction" />
    </template>


    <template #content>
      <o-row-note :id="noteId"
                  :key="noteId"
                  :target-id="databaseStates.activeView.source.targetId"
                  :target-scope="`${databaseStates.activeView.source.pageScope}`"
                  :data-source-id="databaseStates.activeView.dataSourceId"
                  role="data_row"
                  @created="onAction({value: 'created'})"
                  @property-changed="databaseActions.setProperties" />
    </template>
  </o-common-side-dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import OCommonSideDialog from 'core/components/dialog/OCommonSideDialog.vue'
import ORowNote from 'components/database/o-row-note/index.vue'
import RowNoteActions from 'components/database/o-row-note/RowNoteActions.vue'

import { UUID } from 'core/utils/crypto'
import { router } from 'src/router'
import useDialog from 'core/hooks/useDialog'
import useRowNote from 'src/hooks/useRowNote'
import useShortcut from 'core/hooks/useShortcut'
import useCommon from 'core/hooks/useCommon'

// ----------------------------------------------------------------------------
// Dialog
// ----------------------------------------------------------------------------
const { t } = useCommon()
const { dialog, sideWidth, onHide, setSideWidth } = useDialog()
const { nativeShortcut } = useShortcut()
const { newTab } = useRowNote()
const position = ref('right')

const views = computed(() => {
  return [
    { label: t('data.side.sidePeek'), value: 'right', icon: 'icon-peek-side' },
    { label: t('data.side.centerPeek'), value: 'standard', icon: 'icon-peek-center' },
    { label: t('data.side.fullPage'), value: 'fullPage', icon: 'icon-peek-full' },
    { label: t('data.side.newTab'), value: 'newTab', icon: 'icon-tabs' },
  ]
})

function initRow() {
  currentRow.value = data.value
}

// ----------------------------------------------------------------------------
// Database
// ----------------------------------------------------------------------------
const currentRow = ref<Indexable>({})
const databaseStates = computed(() => dialog.value.states)
const databaseActions = computed(() => dialog.value.actions)
const data = computed(() => dialog.value.data)
const rows = computed(() => databaseStates.value.rows)

watch(data, (newValue) => {
  initRow()
})

const noteId = computed(() => {
  return currentRow.value?.id || UUID()
})

const navi = computed(() => {
  const currentIndex = currentRow.value?.index ?? -1
  const total = rows.value?.length ?? 0

  return {
    previous: currentIndex > 0,
    next: currentIndex >= 0 && currentIndex < total - 1
  }
})

function onAction(action: Indexable) {
  switch (action.value) {
    case 'created':
      databaseActions.value.publishRefresh()
      break
    case 'delete':
      onHide()
      databaseActions.value.publishRefresh()
      break
    case 'right':
    case 'standard':
      position.value = action.value
      break
    case 'fullPage':
      router.push({ name: 'note', params: { id: noteId.value } })
      break
    case 'newTab':
      newTab(currentRow.value.original)
      break
    case 'resize':
      setSideWidth(`${action.width}px`)
      break
    case 'previous':
      naviPrevious()
      break
    case 'next':
      naviNext()
      break
  }
}

function naviPrevious() {
  const currentIndex = currentRow.value.index
  if (currentIndex > 0 && rows.value[currentIndex - 1]) {
    currentRow.value = rows.value[currentIndex - 1]
    databaseActions.value.setCurrentRow(currentRow.value)
  }
}

function naviNext() {
  const currentIndex = currentRow.value.index
  if (currentIndex >= 0
    && currentIndex < rows.value.length - 1
    && rows.value[currentIndex + 1]) {
    currentRow.value = rows.value[currentIndex + 1]
    databaseActions.value.setCurrentRow(currentRow.value)
  }
}
</script>

<style lang="scss">
.o-database-side-dialog {
}
</style>
