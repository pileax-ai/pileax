<template>
  <o-common-dialog class="o-tips-dialog dialog-theme"
                   ref="dialogRef"
                   :content-style="style"
                   :ok="okLabel"
                   @ok="onOk"
                   show-cancel
                   show-ok>
    <o-dialog-header v-model:pos="pos" class="row justify-center items-center">
      <o-icon :name="icon || 'info'" />
    </o-dialog-header>
    <section class="content">
      <div class="title" v-if="title">
        {{ needTranslate ? $t(title) : title }}
      </div>
      <div class="message q-py-md" v-if="isString(messages)">
        {{ needTranslate ? $t(messages as string) : messages }}
      </div>
      <div class="message row items-center" v-else>
        <template v-for="(item, index) in messages as Indexable[]" :key="index">
          <component :is="item.component"
                     v-bind="item.props"
                     v-if="item.type === 'component'" />
          <span v-else v-html="item.content"></span>
        </template>
      </div>
    </section>
  </o-common-dialog>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

import OCommonDialog from 'core/components/dialog/OCommonDialog.vue'
import ODialogHeader from 'core/components/dialog/ODialogHeader.vue'

interface Props {
  messages: string | Indexable[]
  icon?: string
  title?: string
  okLabel?: string
  okHandler?: (res?: any) => void
  cancelHandler?: () => void
  needTranslate?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  icon: '',
  title: '',
  okLabel: '',
})

const dialogRef = ref<InstanceType<typeof OCommonDialog>>()

const pos = ref({ x: 0, y: 0 })
const style = computed(() => {
  return {
    minWidth: '540px',
    maxWidth: '540px',
    padding: '0px',
    transform: `translate(${pos.value.x}px, ${pos.value.y}px)`
  }
})

const isString = (value: unknown): boolean => {
  return typeof value === 'string'
}

const onOk = () => {
  dialogRef.value?.hide()
  props.okHandler?.()
}
</script>
