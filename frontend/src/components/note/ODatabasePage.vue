<template>
  <o-common-page class="o-database-page"
                 scrollable>
    <slot></slot>

    <section>
      <o-note-side-dialog v-bind="side"
                          :navi="navi"
                          scrollable
                          @show="onSideShow"
                          @close="onSideClose"
                          @confirm="onSideConfirm"
                          @action="onSideAction">
        <template #content>
          <o-note :id="noteId" :readonly="readonly" />
        </template>

        <template #note-actions>
          <note-actions :note-hook="useNote" :key="noteId" :readonly="readonly" />
        </template>
      </o-note-side-dialog>
    </section>
  </o-common-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { router } from 'src/router'

import OCommonPage from 'core/page/template/OCommonPage.vue'
import ONoteSideDialog from 'components/note/ONoteSideDialog.vue'
import ONote from './ONote.vue'
import NoteActions from 'components/note/NoteActions.vue'
import useNote from 'src/hooks/useNote'

const { setNoteSideWidth, newTab } = useNote()

const props = defineProps({
  side: {
    type: Object,
    default: function () {
      return {
        show: false,
        style: {width: '375px'},
      }
    }
  },
  rows: {
    type: Array
  },
  currentRow: {
    type: Object
  },
  readonly: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:side', 'sideClose', 'sideConfirm', 'sideAction'])

const navi = computed(() => {
  const currentIndex = props.currentRow?.index ?? -1
  const total = props.rows?.length ?? 0
  // console.log('navi', currentIndex, total)

  return {
    previous: currentIndex > 0,
    next: currentIndex >= 0 && currentIndex < total - 1
  }
})

const noteId = computed(() => {
  return props.currentRow?.id ?? ''
})

function onSideShow () {
  const side = props.side
  side.show = true
  emit('update:side', side)
}

function onSideClose () {
  const side = props.side
  side.show = false
  emit('update:side', side)
  emit('sideClose')
}

function onSideConfirm () {
  emit('sideConfirm')
}

function onSideAction(action: Indexable) {
  switch (action.action) {
    case 'fullPage':
      emit('update:side', { ...props.side, show: false })
      router.push({ name: 'note', params: { id: noteId.value } })
      break
    case 'newTab':
      newTab(props.currentRow?.original)
      break
    case 'resize':
      setNoteSideWidth(`${action.value}px`)
      break
  }
  emit('sideAction', action)
}
</script>

<style lang="scss">
.o-database-page {

}
</style>
