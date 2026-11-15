<template>
  <q-input ref="inputRef"
           v-model="rawValue"
           class="o-secret-input"
           :placeholder="placeholder"
           :readonly="!hasMasterKey"
           @blur="onStopEdit"
           @keyup.enter="onStopEdit"
           v-if="isEditing">
  </q-input>
  <div class="o-secret-input display"
           @click="onStartEdit" v-else>
    <template v-if="value">
      <div class="value">
        <template v-if="revealed">
          {{ rawValue }}
        </template>
        <span class="row items-center text-tertiary stars" v-else>
          ******
        </span>
      </div>
    </template>
    <span class="text-tips" v-else>
      {{ placeholder }}
    </span>

    <o-menu ref="menuRef"
            class="pi-menu"
            :offset="[0, 4]"
            no-parent-event
            @before-hide="onBeforeHide">
      <header class="text-tertiary">
        {{ $t('data.encryption.verifyPassword') }}
      </header>
      <section>
        <q-input v-model="password" class="pi-database-field"
                 :class="{ 'q-field--error': error.error }"
                 type="password"
                 :placeholder="$t('password')"
                 outlined dense autofocus
                 clearable bottom-slots
                 @update:modelValue="onUpdate"
                 @keyup.enter="onVerify">
          <template #prepend>
            <q-icon name="lock_outline" size="1.2rem" />
          </template>
          <template #append>
            <q-icon name="keyboard_return"
                    class="cursor-pointer"
                    @click="onVerify"
                    v-if="password" />
          </template>

          <template #hint>
            <div v-if="error.error">
              {{ error.message }}
            </div>
            <template v-else>
              <q-icon name="o_help" />
              {{ meta?.tips }}
            </template>
          </template>
        </q-input>
      </section>
    </o-menu>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, PropType, ref } from 'vue'
import { QInput } from 'quasar'
import { arrayToBase64 } from '@yiitap/core'
import { decryptText, encryptText, MasterKeys, MasterPasswordMeta, verifyMasterPassword } from '@yiitap/vue'
import OMenu from 'core/components/menu/OMenu.vue'
import useCommon from 'core/hooks/useCommon'

const props = defineProps({
  modelValue: {
    type: [Object, String] as PropType<Indexable>,
    default: () => {}
  },
  property: {
    type: Object as PropType<Indexable>,
    required: true
  },
  dataSource: {
    type: Object as PropType<Indexable>,
    required: true
  },
  revealed: {
    type: Boolean,
    default: false
  },
  placeholder: {
    type: String,
    default: ''
  },
})

const emit = defineEmits(['update:modelValue', 'update:revealed', 'blur', 'cancel'])

const { t } = useCommon()
const inputRef = ref<InstanceType<typeof QInput>>()
const menuRef = ref<InstanceType<typeof OMenu>>()
const rawValue = ref('')
const isEditing = ref(false)
const isEditingWhenVerified = ref(false)
const hasMasterKey = ref(false)
const password = ref('')
const error = ref<Indexable>({})

const value = computed({
  get() {
    return props.modelValue
  },
  set(value) {
    emit('update:modelValue', value)
  }
})

const meta = computed(() => {
  return props.dataSource.config?.encryption
})

const masterKey = computed({
  get() {
    if (meta.value?.salt) {
      const id = arrayToBase64(meta.value.salt)
      return MasterKeys.get(id) ?? null
    } else {
      return null
    }
  },
  set(value: CryptoKey) {
    if (meta.value?.salt) {
      const id = arrayToBase64(meta.value.salt)
      MasterKeys.set(id, value)
    }
  },
})

function onUpdate() {
  error.value = {}
}

function onStartEdit() {
  if (!masterKey.value) {
    isEditingWhenVerified.value = true
    menuRef.value?.show()
  } else {
    isEditing.value = true
    hasMasterKey.value = true
    onDecrypt()

    nextTick(() => {
      inputRef.value?.focus()
    })
  }
}

async function onStopEdit(event: any) {
  emit('blur', event)
  isEditing.value = false
  if (!rawValue.value) return

  if (masterKey.value) {
    const obj = await encryptText(rawValue.value, masterKey.value)
    value.value = obj
  }
}

async function onVerify() {
  try {
    if (!meta.value) {
      return
    }
    const attrs = meta.value as MasterPasswordMeta
    const result = await verifyMasterPassword(password.value, attrs)
    if (result.ok) {
      menuRef.value?.close()
      masterKey.value = result.key
      hasMasterKey.value = true

      await onDecrypt()

      if (isEditingWhenVerified.value) {
        isEditing.value = true
        nextTick(() => {
          inputRef.value?.focus()
        })
      }
    } else {
      error.value = {
        error: true,
        message: t('data.encryption.incorrectPassword'),
      }
    }
  } catch (err: any) {
    error.value = {
      error: true,
      message: err.message,
    }
  }
}

async function onDecrypt(updateRevealed = false) {
  if (!masterKey.value) {
    menuRef.value?.show()
    return
  }

  if (!value.value) {
    return
  }

  try {
    const { ciphertext, iv } = value.value
    rawValue.value = await decryptText(ciphertext, iv, masterKey.value)

    if (updateRevealed) {
      emit('update:revealed', true)
    }
  } catch (err) {
    console.error(err)
    error.value = { error: false, message: 'label.encryted.errorDecrypt' }
  }
}

function toggleReveal() {
  if (props.revealed) {
    emit('update:revealed', false)
  } else {
    return onDecrypt(true)
  }
}

function onBeforeHide() {
  if (!masterKey.value) {
    emit('cancel')
  }
}

defineExpose({
  toggleReveal: toggleReveal,
})
</script>
