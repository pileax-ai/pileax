<template>
  <div class="number-options">
    <q-separator class="bg-accent" />
    <div class="row items-center types">
      <q-btn flat class="col"
             :class="{ 'selected': options.showAs === 'number' }" @click="setShowAs('number')">
        <div class="type">56</div>
        <div class="label">{{ $t('data.property.number.number') }}</div>
      </q-btn>
      <q-btn flat class="col"
             :class="{ 'selected': options.showAs === 'bar' }" @click="setShowAs('bar')">
        <div class="type" style="width: 100%;">
          <q-linear-progress
            rounded
            size="5px"
            :value="0.56"
          />
        </div>
        <div class="label">{{ $t('data.property.number.bar') }}</div>
      </q-btn>
      <q-btn flat class="col"
             :class="{ 'selected': options.showAs === 'ring' }" @click="setShowAs('ring')">
        <div class="type">
          <q-circular-progress
            :value="56"
            size="24px"
            :thickness="0.25"
            color="progress"
            track-color="track"
          />
        </div>
        <div class="label">{{ $t('data.property.number.ring') }}</div>
      </q-btn>
    </div>
    <div class="fields">
      <o-field :label="$t('color')"
               content-class="row justify-end"
               side>
        <o-color-select-btn v-model="options.color"
                 class="pi-database-field bg-accent"
                 flat dense show-label
                            @update:modelValue="updateOptions" />
      </o-field>
      <o-field :label="$t('data.property.number.divideBy')"
               content-class="row justify-end"
               side>
        <q-input v-model="options.divideBy"
                 class="pi-database-field"
                 type="number"
                 outlined dense
                 @update:modelValue="updateOptions" />
      </o-field>
      <o-field :label="$t('data.property.number.showNumber')"
               content-class="row justify-end"
               side>
        <q-toggle v-model="options.showNumber"
                 class="pi-database-field"
                 outlined dense
                  @update:modelValue="updateOptions" />
      </o-field>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, PropType, shallowRef, watch } from 'vue'
import OField from 'core/components/form/field/OField.vue'
import OColorSelectBtn from 'core/components/form/OColorSelectBtn.vue'

const props = defineProps({
  property: {
    type: Object as PropType<Indexable>,
    required: true
  },
})
const emit = defineEmits(['update'])

const options = ref<Indexable>({
  showAs: 'number',
  color: 'teal',
  divideBy: 100,
  showNumber: true
})

const config = computed(() => {
  return props.property.config || {}
})

function setShowAs(val: string) {
  options.value.showAs = val
  updateOptions()
}

function updateOptions() {
  emit('update', {
    id: props.property.id,
    config: {
      ...config.value,
      options: options.value
    }
  })
}

watch(() => props.property, (newValue) => {
  options.value = config.value.options || {
    showAs: 'number',
    color: 'teal',
    divideBy: 100,
    showNumber: true
  }
}, { immediate: true, deep: true })
</script>

<style lang="scss">
.number-options {
  .types {
    padding: 0 8px;
    gap: 8px;

    .q-btn {
      border-radius: 12px;
      outline: solid 1px var(--p-table-border-color) !important;

      .q-linear-progress__model--determinate {
        background: var(--p-text-readable);
      }

      .text-track {
        color: var(--p-menu-bg-color) !important;
      }

      .text-progress {
        color: var(--p-text-readable) !important;
      }

      &.selected {
        outline: solid 2px var(--q-primary) !important;

        .label {
          color: var(--q-primary);
        }

        .q-linear-progress__model--determinate {
          background: var(--q-primary);
        }

        .text-progress {
          color: var(--q-primary) !important;
        }
      }
    }

    .type {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 30px;
    }

    .label {
      font-weight: 400;
      color: var(--p-text-tertiary);
    }
  }

  .fields {
    margin: 8px 8px;
    padding: 16px 8px;
    border-radius: 12px;
    background: var(--p-field-bg-color);

    .o-field {
      margin: 0 0 8px 0;
      .q-field {
        width: 100px;
      }
    }
    .main-label {
      font-weight: 400!important;
      width: 100px;
    }
  }
}
</style>
