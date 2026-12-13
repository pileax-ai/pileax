<template>
  <span v-bind="$attrs" class="o-icon" v-if="emoji">
    {{ emoji }}
  </span>
  <o-svg-icon v-bind="{...props, ...$attrs}"
              class="o-icon"
              :style="`--svg-icon-size: ${size};`"
              colored
              v-else-if="name.indexOf('icon') === 0" />
  <span :class="`o-icon codicon ${name}`" v-else-if="name.indexOf('codicon') === 0"></span>
  <img :src="$public(pngPath)" alt="icon" class="o-icon" v-bind="$attrs"
       v-else-if="name.indexOf('png') === 0" />
  <img :src="name" alt="icon" class="o-icon" v-bind="$attrs"
       v-else-if="name.indexOf('http') === 0" />
  <q-icon :name="name" class="o-icon" :size="size" :color="color" v-bind="$attrs"
          v-else-if="isIcon(name)" />
  <span class="o-icon" :style="{ fontSize: size }" v-else>{{name}}</span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { isIcon } from 'core/utils/misc'

const props = defineProps({
  name: {
    type: String,
    default: '',
    required: true
  },
  size: {
    type: String,
    default: ''
  },
  color: {
    type: String,
    default: ''
  },
  colored: {
    type: Boolean,
    default: false
  },
  emoji: {
    type: String,
    default: ''
  },
})

const pngPath = computed(() => {
  const name = props.name.replace('png-', '')
  return `/icons/png/${name}.png`
})

</script>

<style lang="scss">
.o-icon {
  &.svg-icon {
    width: var(--svg-icon-size);
    height: var(--svg-icon-size);
    color: var(--svg-icon-color);
    fill: currentColor;
    overflow: hidden;
  }
}
</style>
