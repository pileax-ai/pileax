<template>
  <q-item class="o-common-item"
          :class="{ 'active': active, 'dense': dense, 'round': round }"
          :to="to"
          :clickable="clickable"
          v-close-popup="closable" exact>
    <q-item-section avatar v-if="emoji || icon">
      <q-avatar :size="size" :textColor="color" class="themed" :class="iconClass">
        <o-icon :name="icon" :emoji="emoji" />
      </q-avatar>
    </q-item-section>
    <q-item-section>
      <slot name="main"></slot>
      <q-item-label :lines="lines">
        <span v-html="label"></span>
        <slot name="label"></slot>
        <q-icon name="help" class="q-ml-xs" v-if="help">
          <o-tooltip position="top">{{ help }}</o-tooltip>
        </q-icon>
      </q-item-label>
      <q-item-label caption v-if="subLabel">
        <template v-if="typeof subLabel === 'string'">
          {{ subLabel }}
        </template>
        <slot name="sublabel"></slot>
      </q-item-label>
    </q-item-section>
    <q-item-section class="side-label" side v-if="sideIcon || sideLabel || rightSide || more">
      <div class="row items-center">
        <q-item-label v-if="sideLabel">{{sideLabel}}</q-item-label>
        <q-item-label caption v-if="sideSublabel">{{sideSublabel}}</q-item-label>
        <slot name="side"></slot>
        <o-icon :name="sideIcon" class="side-icon" v-if="sideIcon" />
        <o-icon name="chevron_right" v-if="more" />
      </div>
    </q-item-section>

    <slot></slot>

    <div class="row items-center" v-if="active && activeIcon">
      <q-icon name="done" size="1rem" color="primary" />
    </div>
  </q-item>
</template>

<script setup lang="ts">
const props = defineProps({
  clickable: {
    type: Boolean,
    default: false
  },
  closable: {
    type: [Boolean, String],
    default: false
  },
  dense: {
    type: Boolean,
    default: false
  },
  round: {
    type: Boolean,
    default: false
  },
  id: {
    type: String,
    default: ''
  },
  to: {
    type: String,
    default: ''
  },
  size: {
    type: String,
    default: '3rem'
  },
  color: {
    type: String,
    default: ''
  },
  icon: {
    type: String,
    default: ''
  },
  iconClass: {
    type: String,
    default: ''
  },
  emoji: {
    type: String,
    default: ''
  },
  label: {
    type: String,
    default: ''
  },
  subLabel: {
    type: [String, Boolean],
    default: false
  },
  help: {
    type: String,
    default: ''
  },
  lines: {
    type: String,
    default: '1'
  },
  sideIcon: {
    type: String,
    default: ''
  },
  sideLabel: {
    type: String,
    default: ''
  },
  sideSublabel: {
    type: String,
    default: ''
  },
  rightSide: {
    type: Boolean,
    default: false
  },
  more: {
    type: Boolean,
    default: false
  },
  active: {
    type: Boolean,
    default: false
  },
  activeIcon: {
    type: Boolean,
    default: false
  }
})
</script>

<style lang="scss">
.o-common-item {
  padding: 0;
  .q-item__section--avatar {
    min-width: unset;

    svg {
      width: 1.5rem;
      height: 1.5rem;
    }
  }

 .q-item__section--side {
   font-size: 0.8rem;
   padding-right: 0;
 }

  &.padding {
    padding: 0 1rem;
  }

  &.active {
    background: var(--q-accent);
  }

  &.round, &.rounded {
    border-radius: 4px;
  }

  .side-icon {
    font-size: 1rem;
  }

  .side-label {
    .q-btn--round {
      width: 28px;
      height: 28px;
      min-width: unset;
      min-height: unset;
    }
  }

  &.dense {
    min-height: unset;
    max-height: 32px;

    .q-avatar {
      font-size: 2.4rem !important;
    }
  }

  &.drag-item {
    .q-avatar {
      opacity: 0.5;
      cursor: grab;
    }
  }
}
</style>
