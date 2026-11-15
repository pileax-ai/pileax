<template>
  <o-child-section class="source-view"
                   :title="$t('data.source._')"
                   @back="emit('back')">
    <q-input v-model="term" class="pi-database-field"
             :placeholder="$t('data.source.linkto')"
             outlined dense />

    <q-item-label class="q-mt-md text-readable group">
      <div>{{ $t('data.source.existing') }}</div>
    </q-item-label>
    <template v-for="(item, index) in list" :key="index">
      <q-item icon="drag_indicator"
              class="o-common-item"
              clickable
              :disable="item.id === activeView.source?.id"
              @click="onSetSource(item)">
        <q-item-section class="icon-start" avatar>
          <q-avatar class="themed" size="1rem">
            <o-icon :name="item.icon || 'mdi-database-outline'" size="1.2rem" class="text-readable" />
          </q-avatar>
        </q-item-section>
        <q-item-section>
          <q-item-label>
            {{ item.name }}
          </q-item-label>
          <q-item-label caption line="2">
            {{ item.pageTitle }}
          </q-item-label>
        </q-item-section>
        <q-item-section side>
        </q-item-section>
      </q-item>
    </template>
  </o-child-section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import OChildSection from 'core/page/section/OChildSection.vue'
import { databaseProps, databaseViewProps } from 'src/types/database'
import { dataSourceService } from 'src/api/service/remote'

const props = defineProps({
  ...databaseProps,
  ...databaseViewProps,
})
const emit = defineEmits(['back', 'next'])
const term = ref('')
const total = ref(0)
const list = ref<Indexable[]>([])

function init() {
  const body = {
    pageSize: 5
  }
  dataSourceService.queryDetails(body).then(res => {
    total.value = res.total
    list.value = res.list
  })
}

function onSetSource(item: Indexable) {
  props.viewActions.saveDataView({
    id: props.activeView.id,
    dataSourceId: item.id
  }).then(res => {
    emit('back')
  })
}

onMounted(init)
</script>
