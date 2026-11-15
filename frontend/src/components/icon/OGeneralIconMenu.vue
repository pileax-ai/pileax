<template>
  <q-menu class="o-general-icon-menu shadow-5"
          ref="menuRef"
          :anchor="anchor"
          :self="self"
          :offset="offset">
    <nav class="row items-start justify-between">
      <q-tabs v-model="currentTab"
              align="left"
              inline-label narrow-indicator switch-indicator>
        <template v-for="(item, index) in tabs" :key="index">
          <q-tab :name="item.value" :label="item.label" />
        </template>
      </q-tabs>
      <div class="row items-center full-height actions">
        <q-btn :label="$t('remove')" flat
               class="bg-accent"
               @click="emit('select', { value: '' })" />
      </div>
    </nav>

    <q-tab-panels v-model="currentTab"
                  class="bg-transparent"
                  keep-alive>
      <q-tab-panel name="emoji">
        <o-emoji-select :items="emojiGroups"
                        @select="onSelectEmoji"
                        enable-search />
      </q-tab-panel>
      <q-tab-panel name="icon">
        <o-icon-select @select="onSelectIcon" />
      </q-tab-panel>
    </q-tab-panels>
  </q-menu>
</template>

<script setup lang="ts">
import type { PropType} from 'vue'
import { computed, ref } from 'vue'
import { OEmojiSelect } from '@yiitap/vue'
import { emojiGroups } from '@yiitap/util-emoji'
import OIconSelect from 'components/icon/OIconSelect.vue'
import { QMenu } from 'quasar'

const props = defineProps({
  anchor: {
    type: String as PropType<PositionType>,
    default: 'bottom middle'
  },
  self: {
    type: String as PropType<PositionType>,
    default: 'top middle'
  },
  offset: {
    type: Array as PropType<number[]>,
    default: () => {
      return [0, 0]
    }
  },
})
const emit = defineEmits(['select'])
const menuRef = ref<InstanceType<typeof QMenu>>()
const currentTab = ref('emoji')

const tabs = computed(() => {
  return [
    {
      label: 'Emoji',
      value: 'emoji'
    },
    {
      label: 'Icon',
      value: 'icon'
    }
  ]
})

function onSelectEmoji(option: Indexable) {
  emit('select', {...option, value: option.emoji, type: 'emoji'})

  menuRef.value?.hide()
}

function onSelectIcon(option: Indexable) {
  emit('select', {...option, value: option.name, type: 'icon'})

  menuRef.value?.hide()
}
</script>

<style lang="scss">
.o-general-icon-menu {
  padding: 0;
  width: 448px;
  height: 480px;

  nav {
    height: 40px;
    .actions {
      padding: 0 12px;

      .q-btn {
        min-height: 32px;
      }
    }
  }

  .q-tabs {
    .q-tab {
      min-height: 36px;
    }
  }

  .q-tab-panel {
    padding: 0;
    height: 440px;

    .o-emoji-select {
      width: 100%;

      .o-scroll {
        max-height: 344px!important;
        padding: 0 8px 8px 8px;
      }

      .item {
        width: 36px;
        height: 36px;
        font-size: 30px;
      }

      .search {
        padding-top: 1px !important;
      }
    }
  }
}
</style>
