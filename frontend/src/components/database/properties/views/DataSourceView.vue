<template>
  <section class="data-source-view">
    <q-item-label class="text-readable q-mb-sm">
      {{ $t('data.source.linktoExisting') }}
    </q-item-label>
    <template v-for="(item, index) in sources" :key="index">
      <o-common-item v-bind="item"
                     size="1rem"
                     icon-class="source"
                     clickable
                     dense
                     @click="emit('selected', item.original)" />
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, PropType, ref } from 'vue'

import useCommon from 'core/hooks/useCommon'
import { iconByType } from 'src/utils/database'
import { dataSourceService } from 'src/api/service/remote'

const props = defineProps({
  dataSource: {
    type: Object as PropType<Indexable>,
    required: true
  },
})
const emit = defineEmits(['selected'])

const { t } = useCommon()
const dsTotal = ref(0)
const dsList = ref<Indexable[]>([])

const sources = computed(() => {
  return dsList.value.map(item => {
    return {
      label: item.name,
      subLabel: item.pageTitle,
      value: item.id,
      icon: item.icon || 'mdi-database-outline',
      original: item
    }
  })
})

function query() {
  const body = {
    pageSize: 10,
    condition: {
      id__ne: props.dataSource.id
    },
    sort: {
      update_time: 'desc'
    }
  }
  dataSourceService.queryDetails(body).then(res => {
    dsTotal.value = res.total
    dsList.value = res.list
  })
}

onMounted(query)
</script>

<style lang="scss">
.data-source-view {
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
