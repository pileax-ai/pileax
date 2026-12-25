<template>
  <div role="row" class="row col-12 items-center property-row">
    <div role="cell" class="col-auto label-cell text-readable">
      <q-btn :icon="item.icon || iconByType(item.type)"
             :label="item.label"
             class="property"
             flat>
        <property-menu :property="item"
                       :data-source="dataSource"
                       @delete="emit('delete', $event)"
                       @duplicate="emit('duplicate')"
                       @edit="emit('edit', $event)" />
      </q-btn>
    </div>
    <div role="cell" class="col value-cell full-height">
      <div class="row items-center full-height pi-database-property-fields">
        <o-url-input v-model="values[item.name]"
                        :property="item"
                        :placeholder="$t('data.empty')"
                        dense outlined
                        @blur="onSaveValue"
                        v-if="item.type === 'url'" />
        <o-number-input v-model="values[item.name]"
                        :property="item"
                 :placeholder="$t('data.empty')"
                 type="number"
                 dense outlined
                 @blur="onSaveValue"
                 v-else-if="item.type === 'number'" />
        <o-select v-model="values[item.name]"
                  :property="item"
                  :options="item.config?.options ?? []"
                  dense outlined
                  @update:modelValue="onSaveValue"
                  @update-property="emit('edit', $event)"
                  v-else-if="item.type === 'select'" />
        <o-select v-model="values[item.name]"
                  :property="item"
                  :options="item.config?.options ?? []"
                  dense outlined multiple
                  @update-property="emit('edit', $event)"
                  @update:modelValue="onSaveValue"
                  v-else-if="item.type === 'multiSelect'" />
        <o-relation v-model="values[item.name]"
                  :property="item"
                  :options="item.config?.options ?? []"
                  dense outlined
                  @update-property="emit('edit', $event)"
                  @update:modelValue="onSaveValue"
                  v-else-if="item.type === 'relation'" />
        <q-checkbox v-model="values[item.name]"
                    dense outlined
                    @update:modelValue="onSaveValue"
                    v-else-if="item.type === 'checkbox'" />
        <o-date-input :property="item"
                      :model-value="(currentNote as Indexable)[item.type]"
                      dense outlined readonly
                      v-else-if="['createTime', 'updateTime'].includes(item.type)" />
        <o-secret-input ref="secretInputRef"
                        v-model="values[item.name]"
                        v-model:revealed="secretRevealed"
                        :property="item"
                        :data-source="dataSource"
                        :placeholder="$t('data.empty')"
                        dense outlined
                        @update:modelValue="onSaveValue"
                        v-else-if="['secret'].includes(item.type)" />
        <o-input v-model="values[item.name]"
                 :property="item"
                 :placeholder="$t('data.empty')"
                 dense outlined
                 @blur="onSaveValue"
                 v-else-if="['email', 'phone'].includes(item.type)" />
        <o-input v-model="values[item.name]"
                 :property="item"
                 :placeholder="$t('data.empty')"
                 type="email"
                 dense outlined
                 @blur="onSaveValue"
                 v-else />
      </div>
    </div>
    <div class="col-auto action-cell">
      <o-copy-btn :value="`${(currentNote as Indexable)[item.type]}`"
                  size="0.6rem"
                  class="text-readable"
                  round flat v-if="['createTime', 'updateTime'].includes(item.type)" />
      <o-copy-btn :value="`${values[item.name]}`"
                  size="0.6rem"
                  class="text-readable"
                  round flat
                  v-else-if="['text', 'number', 'url', 'email', 'phone'].includes(item.type)" />
      <q-btn :icon="secretRevealed ? 'visibility_off' : 'visibility'" size="0.6rem"
             class="text-readable"
             round flat
             @click="onToggleReveal"
             v-else-if="['secret'].includes(item.type)" />
      <q-btn icon="visibility" size="0.6rem" round flat v-else style="opacity: 0" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, PropType, ref } from 'vue'

import { iconByType } from 'src/utils/database'
import PropertyMenu from './PropertyMenu.vue'
import ODateInput from './fields/ODateInput.vue'
import ONumberInput from './fields/ONumberInput.vue'
import OSelect from './fields/OSelect.vue'
import OUrlInput from './fields/OUrlInput.vue'
import OInput from './fields/OInput.vue'
import OSecretInput from './fields/OSecretInput.vue'
import ORelation from './fields/ORelation.vue'

const props = defineProps({
  modelValue: {
    type: Object as PropType<Indexable>,
    required: true
  },
  item: {
    type: Object as PropType<Indexable>,
    required: true
  },
  dataSource: {
    type: Object as PropType<Indexable>,
    required: true
  },
  noteHook: {
    type: Function,
    required: true
  },
  noteCollabHook: {
    type: Function,
    required: true
  }
})
const emit = defineEmits(['update:modelValue', 'delete', 'duplicate', 'edit'])

const { currentNote } = props.noteHook()
const secretInputRef = ref<InstanceType<typeof OSecretInput>>()
const secretRevealed = ref(false)

const values = computed({
  get() {
    return props.modelValue
  },
  set(value) {
    emit('update:modelValue', value)
  }
})

function onSaveValue() {
  emit('update:modelValue', values.value)
}

function onToggleReveal() {
  secretInputRef.value?.toggleReveal()
}
</script>

<style lang="scss">
.property-row {
  &:hover {
    background: var(--p-row-hover-color);
    border-radius: 6px;
    .action-cell .q-btn {
      visibility: visible;
    }
  }

  .property {
    .q-icon:hover {
      cursor: grab;
    }
  }
  .label-cell {
    .block {
      font-weight: 400;
    }
  }
  .value-cell {
    .display {
      padding: 0 5px;
    }
  }

  .action-cell .q-btn {
    visibility: hidden;
  }
}
</style>
