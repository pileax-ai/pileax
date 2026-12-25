<template>
  <div class="relation-options">
    <q-separator class="bg-accent" />
    <o-common-item icon="arrow_outward"
                   :label="$t('data.property.relation.related')"
                   right-side>
      <template #side>
        <o-icon :name="source.icon || 'mdi-database-outline'" />
        <span class="q-ml-xs">{{ source.name }}</span>
      </template>
    </o-common-item>
    <o-common-item icon="123"
                   :label="$t('data.property.relation.limit')"
                   :side-label="getArrayItem(RelationLimits, limit).label"
                   clickable
                   more>
      <o-menu ref="limitMenuRef"
              class="pi-menu show-side-icon"
              anchor="bottom end"
              self="top end"
              maxHeight="50vh"
              :offset="[0, 2]">
        <template v-for="(item, index) in RelationLimits" :key="index">
          <o-common-item v-bind="item"
                         :side-icon="item.value === limit ? 'done' : ''"
                         clickable dense
                         @click="onUpdateLimit(item)" />
        </template>
      </o-menu>
    </o-common-item>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, PropType, shallowRef, watch, onBeforeMount } from 'vue'
import useMetadata from 'src/hooks/useMetadata'
import { dataPropertyService, dataSourceService } from 'src/api/service/remote'
import OMenu from 'core/components/menu/OMenu.vue'

const props = defineProps({
  property: {
    type: Object as PropType<Indexable>,
    required: true
  },
})
const emit = defineEmits(['edit', 'update'])

const { RelationLimits, getArrayItem } = useMetadata()
const source = ref<Indexable>({})
const limitMenuRef = ref<InstanceType<typeof OMenu>>()
const limit = ref('')

const config = computed(() => props.property.config || {})
const targetSource = computed(() => config.value.targetSource)

function initData() {
  dataSourceService.get(targetSource.value).then(res => {
    source.value = res
  })
}

function onUpdateLimit(item: Indexable) {
  emit('update', {
    id: props.property.id,
    config: {
      ...config.value,
      limit: item.value
    }
  })
  limitMenuRef.value?.close()
}

watch(() => props.property, (newValue) => {
  limit.value = config.value.limit || ''
}, { immediate: true, deep: true })

onBeforeMount(initData)
</script>

<style lang="scss">
.select-options {
}
</style>
