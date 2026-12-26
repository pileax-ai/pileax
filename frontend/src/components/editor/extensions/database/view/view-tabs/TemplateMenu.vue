<template>
  <q-btn-dropdown :label="$t('new')"
                  class="bg-primary text-white"
                  content-class="pi-menu show-side-icon"
                  color="white"
                  split flat
                  :menu-offset="[0, 4]"
                  aria-haspopup="menu"
                  @before-show="queryTemplate"
                  @click="emit('new-row', { templateId })">
    <q-list role="menu" style="min-width: 280px;">
      <q-item-label class="text-tips q-py-sm">
        {{ $t('data.source.template.templateFor', { source: activeView.source.name }) }}
      </q-item-label>

      <!-- Templates -->
      <template v-for="(item, index) in templates" :key="index">
        <o-common-item :icon="item.icon || NoteDefaultIcon"
                       :label="item.title"
                       clickable dense
                       right-side
                       @click="onTemplate(item)">
          <template #side>
            <span v-if="item.id === templateId">
              Default
            </span>

            <q-btn icon="more_horiz" flat dense @click.stop>
              <o-popup class="pi-menu">
                <template v-for="(action, index) in actions" :key="index">
                  <o-common-item v-bind="action"
                                 clickable
                                 closable="1"
                                 @click="onAction(action, item)" />
                </template>
              </o-popup>
            </q-btn>
          </template>
        </o-common-item>
      </template>

      <!-- Actions -->
      <o-common-item icon="mdi-file-outline"
                     :label="$t('data.database.emptyPage')"
                     clickable closable
                     @click="emit('new-row')" />
      <q-separator class="bg-accent" />
      <o-common-item icon="add"
                     :label="$t('data.source.template.new')"
                     clickable closable
                     @click="emit('new-template')" />
    </q-list>
  </q-btn-dropdown>
</template>

<script setup lang="ts">
import { computed, PropType, ref } from 'vue'

import useCommon from 'core/hooks/useCommon'
import useCrud from 'src/hooks/useCrud'
import { databaseViewProps } from 'src/types/database'
import { noteService } from 'src/api/service/remote'
import { NoteDefaultIcon } from 'core/constants/constant'

const props = defineProps({
  ...databaseViewProps
})
const emit = defineEmits(['action', 'new-row', 'new-template', 'open-template'])

const { t, confirm } = useCommon()
const { crud } = useCrud()
const templates = ref<Indexable[]>([])

const config = computed(() => props.activeView.config || {})
const templateId = computed(() => config.value.templateId)

const actions = computed(() => {
  return [
    { label: t('setDefault'), value: 'default', icon: 'o_flag' },
    { label: t('edit'), value: 'edit', icon: 'mdi-square-edit-outline' },
    { label: t('note.duplicate'), value: 'duplicate', icon: 'copy_all' },
    { label: t('delete'), value: 'delete', icon: 'o_delete' },
  ]
})

function onAction(action: Indexable, item: Indexable) {
  switch (action.value) {
    case 'default':
      onSetDefault(item)
      break
    case 'edit':
      emit('open-template', item)
      break
    case 'delete':
      onDelete(item)
      break
    case 'duplicate':
      onDuplicate(item)
      break
    default:
      break
  }
}

function onSetDefault(item: Indexable) {
  props.viewActions.saveDataView({
    id: props.activeView.id,
    config: {
      ...config.value,
      templateId: item.id
    }
  })
}

function onDelete(item: Indexable) {
  crud.remove('note', item.id, {
    label: item.title,
    onOk: () => {
      queryTemplate()
    }
  })
}

function onDuplicate(item: Indexable) {
  noteService.duplicate(item.id).then(() => {
    queryTemplate()
  })
}

function onTemplate(item: Indexable) {
  emit('new-row', { templateId: item.id })
}

function queryTemplate() {
  const body = {
    pageSize: 100,
    condition: {
      dataSourceId: props.activeView.dataSourceId,
      status: 1
    }
  }
  noteService.queryTemplate(body).then(res => {
    templates.value = res.list
  })
}
</script>
