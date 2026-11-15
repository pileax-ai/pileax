<template>
  <o-child-section class="encryption-view"
                   :title="$t('data.source.encryption')"
                   @back="emit('back')">
    <q-item-label class="row justify-between items-center q-mt-sm text-readable group">
      <div class="text-bold">{{ $t('password') }}</div>
      <div v-if="enabled">
        <o-chip :label="$t('data.encryption.enabled')" dense flat square />
      </div>
    </q-item-label>

    <q-form v-if="enabled">
      <q-btn :label="$t('data.encryption.changePassword')"
             class="bg-accent text-readable"
             flat clickable />
    </q-form>

    <q-form @submit="onSetMasterPassword" v-else>
      <q-banner class="bg-warning q-mb-md" dense rounded>
        <template #avatar>
          <q-icon name="info" size="1.2rem" />
        </template>
        {{ $t('data.encryption.tips') }}
      </q-banner>
      <q-input v-model="form.password" class="pi-database-field"
               type="password"
               :placeholder="$t('password')"
               outlined dense
               :error="v$.password.$errors.length > 0"
               :error-message="$t('auth.signup.passwordError')">
        <template #prepend>
          <q-icon name="lock_outline" size="1rem" />
        </template>
      </q-input>
      <q-input v-model="form.confirmPassword" class="pi-database-field"
               type="password"
               :placeholder="$t('auth.signup.confirmPassword')"
               outlined dense
               :error="v$.confirmPassword.$errors.length > 0"
               :error-message="$t('auth.signup.confirmPasswordError')">
        <template #prepend>
          <q-icon name="lock_outline" size="1rem" />
        </template>
      </q-input>
      <q-input v-model="form.tips" class="pi-database-field"
               :placeholder="$t('tips')"
               outlined dense>
        <template #prepend>
          <q-icon name="o_info" size="1rem" />
        </template>
      </q-input>
      <q-btn type="submit"
             :label="$t('submit')"
             class="bg-primary text-white q-mt-sm"
             flat clickable />
    </q-form>
  </o-child-section>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import {
  arrayToBase64,
  setupMasterPassword,
  CurrentEncryptionVersion,
} from '@yiitap/core'
import { MasterKeys } from '@yiitap/vue'

import type { BaseValidation } from '@vuelidate/core'
import useVuelidate from '@vuelidate/core'
import {maxLength, minLength, required, sameAs} from '@vuelidate/validators'
import OChildSection from 'core/page/section/OChildSection.vue'
import { databaseProps, databaseViewProps } from 'src/types/database'
import type { Ref } from 'vue-demi'

const props = defineProps({
  ...databaseProps,
  ...databaseViewProps,
})
const emit = defineEmits(['back', 'next'])

const form = reactive<Indexable>({
  password: '',
  confirmPassword: '',
  tips: ''
})

const passwordRef = computed(() => form.password)
const type = ref<'text' | 'password'>('password')
const rules = {
  password: { required },
  confirmPassword: { sameAsPassword: sameAs(passwordRef) }
}
const v$ = useVuelidate(rules, form)
const vuelidate: Ref<BaseValidation | null> = ref(null)

const enabled = computed(() => {
  return !!props.activeView.source.config?.encryption
})

function init() {

}

async function onSetMasterPassword() {
  vuelidate.value = v$.value
  v$.value.$touch()
  if (v$.value.$error) {
    return
  }

  const { version, salt, ciphertext, iv, key } = await setupMasterPassword(
    CurrentEncryptionVersion,
    form.password
  )

  const config = props.activeView.source.config ?? {}
  props.viewActions.saveDataSource({
    id: props.activeView.dataSourceId,
    config: {
      ...config,
      encryption: {
        version,
        salt,
        ciphertext,
        iv,
        tips: form.tips
      }
    }
  }).then(() => {
    const id = arrayToBase64(salt)
    MasterKeys.set(id, key)
  })
}

onMounted(init)
</script>

<style lang="scss">
.encryption-view {

  .q-form {
    padding: 8px 6px;

    .pi-database-field {
      margin-bottom: 8px;

      &.q-field--error {
        .q-field__bottom {
          display: block;
        }
      }

      .q-field__bottom {
        display: none;
      }
    }

    .q-btn {
      border-radius: 6px;
      height: 28px;
      min-height: unset;
      width: 100%;
      padding: 0;
    }
  }
}
</style>
