<template>
  <o-menu ref="menuRef"
          class="property-menu pi-menu show-side-icon"
          min-width="240px"
          :offset="[0, 2]">
    <template v-for="(item, index) in actions" :key="index">
      <template v-if="item.show">
        <q-separator class="bg-accent" v-if="item.separator" />
        <q-item-label class="text-tips q-py-xs" v-if="item.group">
          {{ item.group }}
        </q-item-label>
        <o-common-item v-bind="item"
                       clickable
                       dense
                       @click="onAction(item)" />
      </template>
    </template>
  </o-menu>
</template>

<script setup lang="ts">
import { computed, PropType, ref } from 'vue'

import useCommon from 'core/hooks/useCommon'
import OMenu from 'core/components/menu/OMenu.vue'
import { databaseViewProps } from 'src/types/database'

const props = defineProps({
  view: {
    type: Object as PropType<Indexable>,
    required: true
  },
  ...databaseViewProps
})
const emit = defineEmits(['action', 'delete', 'duplicate'])

const { t, confirm } = useCommon()
const menuRef = ref<InstanceType<typeof OMenu>>()

const properties = computed(() => {
  return props.database.properties ?? {}
})

const showDst = computed(() => {
  if (Object.hasOwn(properties.value, 'dataSourceTitle')) {
    return properties.value.dataSourceTitle === true
  } else {
    return true
  }
})

const actions = computed(() => {
  return [
    {
      label: t('rename'),
      value: 'rename',
      icon: 'mdi-square-edit-outline',
      show: true,
    },
    {
      label: t('data.view.edit'),
      value: 'edit',
      icon: 'mdi-tune-variant',
      show: true,
    },
    {
      label: t('data.source._'),
      value: 'source',
      icon: 'route',
      sideLabel: props.view?.source?.name,
      sideIcon: 'chevron_right',
      show: true,
    },
    {
      label: t('data.source.showTitle'),
      value: 'show-dst',
      icon: 'visibility',
      separator: true,
      show: !showDst.value,
    },
    {
      label: t('data.source.hideTitle'),
      value: 'hide-dst',
      icon: 'visibility_off',
      separator: true,
      show: showDst.value,
    },
    {
      label: t('data.view.duplicate'),
      value: 'duplicate',
      icon: 'copy_all',
      separator: true,
      show: true,
    },
    {
      label: t('data.view.delete'),
      value: 'delete',
      icon: 'o_delete',
      class: 'text-red',
      show: !!props.views?.length,
    },
  ] as Indexable[]
})

function onAction(action: Indexable) {
  switch (action.value) {
    case 'show-dst':
      setDataSourceTitle(true)
      break
    case 'hide-dst':
      setDataSourceTitle(false)
      break
    case 'delete':
      deleteView()
      break
    case 'duplicate':
      duplicateView()
      break
    default:
      emit('action', action)
      menuRef.value?.close()
      break
  }
}

function deleteView() {
  const id = props.view.id
  confirm(t('deleteConfirm'), {
    label: props.view.label,
    onOk: () => {
      props.viewActions.deleteDataView(id).then(() => {
        menuRef.value?.close()
      })
    }
  })
}

function duplicateView() {
  const { databaseId, dataSourceId, name, icon, layout, filter, sort, config, sortKey } = props.view.data
  props.viewActions.saveDataView({
    databaseId, dataSourceId, name, icon, layout, filter, sort, config, sortKey
  }).then(res => {
    emit('duplicate', res.id)
    menuRef.value?.close()
  })
}

function setDataSourceTitle(val: boolean) {
  props.viewActions.updateDatabase({
    id: props.database.id,
    properties: {
      ...properties.value,
      dataSourceTitle: val
    }
  }).then(() => {
    menuRef.value?.close()
  })
}

const close = () => {
  menuRef.value?.close()
}

const show = () => {
  menuRef.value?.show()
}

defineExpose({
  close,
  show,
})
</script>

<style lang="scss">
.view-menu {
}
</style>
