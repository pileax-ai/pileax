<template>
  <o-menu ref="menuRef"
          class="pi-menu placeholder-menu"
          anchor="bottom end"
          self="top end" :offset="[10, 14]"
          @before-show="onShown">
    <template v-for="(item, index) in actions" :key="index">
      <template v-if="item.show">
        <q-separator class="bg-accent" v-if="item.separator" />
        <q-item-label class="text-readable" v-if="item.group">
          <div>{{ item.group }}</div>
        </q-item-label>
        <o-common-item v-bind="item"
                       closable
                       clickable
                       @click="onAction(item)" />
      </template>
    </template>

    <q-separator class="bg-accent" />
    <q-item-label class="text-readable q-mb-sm">
      {{ $t('data.source.linktoExisting') }}
    </q-item-label>
    <template v-for="(item, index) in sources" :key="index">
      <o-common-item v-bind="item"
                     size="1rem"
                     icon-class="source"
                     closable
                     clickable
                     @click="onAction(item)" />
    </template>
  </o-menu>
</template>

<script setup lang="ts">
import { computed,  ref } from 'vue'

import useCommon from 'core/hooks/useCommon'
import OMenu from 'core/components/menu/OMenu.vue'
import { databaseService, dataSourceService, dataViewService } from 'src/api/service/remote'

const props = defineProps({
  targetId: {
    type: String,
    required: true
  },
  targetType: {
    type: String,
    default: 'note'
  },
})
const emit = defineEmits(['set-view'])

const { t } = useCommon()
const menuRef = ref<InstanceType<typeof OMenu>>()
const dsTotal = ref(0)
const dsList = ref<Indexable[]>([])

const sources = computed(() => {
  return dsList.value.map(item => {
    return {
      label: item.name,
      subLabel: item.pageTitle,
      value: 'add-source-view',
      icon: item.icon || 'mdi-database-outline',
      original: item
    }
  })
})

const actions = computed(() => {
  return [
    {
      label: t('data.source.new'),
      value: 'add-empty',
      icon: 'add',
      show: true,
    },
  ] as Indexable[]
})

function onAction(action: Indexable) {
  switch (action.value) {
    case 'add-empty':
      addEmpty()
      break
    case 'add-source-view':
      addSourceView(action.original)
      break
    default:
      break
  }
}

function addEmpty() {
  databaseService.init({
    targetId: props.targetId,
    targetType: props.targetType,
  }).then(res => {
    emit('set-view', {
      databaseId: res.databaseId,
      viewId: res.id
    })
  })
}

function addSourceView(source: Indexable) {
  databaseService.init({
    targetId: props.targetId,
    targetType: props.targetType,
    sourceId: source.id,
    viewLayout: 'table'
  }).then(res => {
    emit('set-view', {
      databaseId: res.databaseId,
      viewId: res.id
    })
  })
}

function onShown() {
  const body = {
    pageSize: 10,
    sort: {
      update_time: 'desc'
    }
  }
  dataSourceService.queryDetails(body).then(res => {
    dsTotal.value = res.total
    dsList.value = res.list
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
.placeholder-menu {
  .o-common-item {
    .q-item__section--avatar:has(.source) {
      justify-content: start;
      padding: 0 5px;
      .q-avatar {
        width: 1.2rem !important;
        height: 1.2rem !important;
        .o-icon {
          font-size: 1.2rem;
        }
      }
    }
  }
}
</style>
