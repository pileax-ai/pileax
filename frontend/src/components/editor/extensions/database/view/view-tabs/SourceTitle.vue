<template>
  <section class="row items-center source-title" v-if="hasLink && showTitle">
    <div class="icon-wrap" @click="openTarget" v-if="isLink">
      <o-icon :name="icon || 'mdi-database-outline'" />
      <o-icon name="icon-arrow-up-right" class="link" size="16px" />
    </div>
    <div class="icon-wrap" @click="openTarget" v-else-if="icon">
      <o-icon :name="icon" />
    </div>
    <div class="name" @click="openTarget">
      <o-editable-label ref="titleInputRef"
                        v-model="name"
                        :data-placeholder="$t('data.database.new')"
                        @update:modelValue="onSaveName"
                        :editable="!isLink" />
    </div>
    <o-menu-btn icon="more_horiz" size="0.8rem" flat dense icon-only>
      <template #menu>
        <template v-for="(item, index) in actions" :key="index">
          <template v-if="item.show">
            <q-separator class="bg-accent" v-if="item.separator" />
            <q-item-label class="text-tips q-py-xs" v-if="item.group">
              {{ item.group }}
            </q-item-label>
            <o-common-item v-bind="item"
                           clickable closable
                           dense
                           @click="onAction(item)" />
          </template>
        </template>
      </template>
    </o-menu-btn>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch, nextTick } from 'vue'
import OEditableLabel from 'core/components/form/OEditableLabel.vue'
import OMenuBtn from 'core/components/menu/OMenuBtn.vue'

import useCommon from 'core/hooks/useCommon'
import { databaseViewProps } from 'src/types/database'
import { router } from 'src/router'
import { nodeViewProps } from '@tiptap/vue-3'

const props = defineProps({
  ...nodeViewProps,
  ...databaseViewProps
})
const emit = defineEmits(['action', 'delete', 'duplicate'])

const { targetId, targetRole } = props.extension.options
const { t, confirm } = useCommon()
const titleInputRef = ref<InstanceType<typeof OEditableLabel>>()
const icon = ref('')
const name = ref('')

const isLink = computed(() => {
  return targetId !== props.activeView.source?.targetId
})

const hasLink = computed(() => {
  for (const view of props.views) {
    if (targetId !== view.source?.targetId) {
      return true
    }
  }
  return targetRole !== 'database'
})

const source = computed(() => {
  return props.activeView.source ?? {}
})

const properties = computed(() => {
  return props.database.properties ?? {}
})

const showTitle = computed(() => {
  if (Object.hasOwn(properties.value, 'dataSourceTitle')) {
    return properties.value.dataSourceTitle === true
  } else {
    return true
  }
})

const actions = computed(() => {
  return [
    {
      label: t('editTitle'),
      value: 'edit-title',
      icon: 'mdi-square-edit-outline',
      show: true,
    },
    {
      label: t('editIcon'),
      value: 'edit-icon',
      icon: 'sentiment_satisfied',
      show: true,
    },
    {
      label: t('data.source.showTitle'),
      value: 'show',
      icon: 'visibility',
      separator: true,
      show: !showTitle.value,
    },
    {
      label: t('data.source.hideTitle'),
      value: 'hide',
      icon: 'visibility_off',
      separator: true,
      show: showTitle.value,
    },
  ] as Indexable[]
})

function onAction(action: Indexable) {
  switch (action.value) {
    case 'edit-title':
      // wait popup closed
      setTimeout(() => {
        titleInputRef.value?.startEdit()
      }, 50)
      break
    case 'show':
      setDataSourceTitle(true)
      break
    case 'hide':
      setDataSourceTitle(false)
      break
    default:
      emit('action', action)
      break
  }
}

function onSaveName(val: string) {
  props.viewActions.saveDataSource({
    id: props.activeView.dataSourceId,
    name: val
  })
}

function openTarget() {
  const id = source.value.targetId
  if (isLink.value && id) {
    router.push({
      name: 'note',
      params: { id }
    })
  }
}

function setDataSourceTitle(val: boolean) {
  props.viewActions.updateDatabase({
    id: props.database.id,
    properties: {
      ...properties.value,
      dataSourceTitle: val
    }
  })
}

function init() {
  icon.value = source.value.icon || source.value.pageIcon
  name.value = source.value.name
}

watch(() => props.activeView, (newValue) => {
  init()
}, { deep: true })

onMounted(init)
</script>

<style lang="scss">
.source-title {
  gap: 4px;
  padding-block: 4px;

  &:hover {
    .q-btn {
      visibility: visible;
    }
  }

  &:has(.link) {
    .icon-wrap, .o-editable-label {
      cursor: pointer;
    }
  }

  .icon-wrap {
    position: relative;
    display: flex;
    align-items: center;
    width: 28px;
    height: 32px;

    .link {
      position: absolute;
      right: -2px;
      bottom: 4px;
      background: var(--q-secondary);
      border-radius: 50%;
    }
  }

  .name {
    font-size: 1.5rem;
  }

  .q-btn {
    visibility: hidden;

    &.menu-shown {
      visibility: visible !important;
    }
  }
}
</style>
