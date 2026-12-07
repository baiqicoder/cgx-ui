<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref, useSlots, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { COLLAPSE_CONTEXT_KEY, type CollapseValue } from './context'
import CgxIcon from '../icon/Icon.vue'

defineOptions({ name: 'CgxCollapseItem' })

const props = withDefaults(
  defineProps<{
    name: CollapseValue
    title?: string
    disabled?: boolean
    /** 展开图标位置 */
    iconPosition?: 'left' | 'right'
    /** 标题右侧的附加文字 */
    extra?: string
  }>(),
  { iconPosition: 'right' },
)

const { b, e, is, join } = useNamespace('collapse-item')
const slots = useSlots()
const collapse = inject(COLLAPSE_CONTEXT_KEY, null)

const nameRef = ref<CollapseValue>(props.name)

onMounted(() => collapse?.register(nameRef))
onBeforeUnmount(() => collapse?.unregister(nameRef))
watch(
  () => props.name,
  (v) => {
    collapse?.unregister(nameRef)
    nameRef.value = v
    collapse?.register(nameRef)
  },
)

const active = computed(() => collapse?.isActive(props.name) ?? false)

const classes = computed(() =>
  join(
    b(),
    is('active', active.value),
    is('disabled', props.disabled),
    is('bordered', collapse?.bordered.value ?? true),
  ),
)

const onClick = () => {
  if (props.disabled) return
  collapse?.toggle(props.name)
}
</script>

<template>
  <div :class="classes">
    <button
      type="button"
      :class="e('header')"
      :aria-expanded="active"
      :aria-disabled="disabled || undefined"
      :disabled="disabled"
      @click="onClick"
    >
      <CgxIcon
        v-if="iconPosition === 'left'"
        name="chevron-right"
        :size="14"
        :class="e('icon')"
      />
      <span :class="e('title')">
        <slot name="title">{{ title }}</slot>
      </span>
      <span v-if="extra || $slots.extra" :class="e('extra')">
        <slot name="extra">{{ extra }}</slot>
      </span>
      <CgxIcon
        v-if="iconPosition === 'right'"
        name="chevron-right"
        :size="14"
        :class="e('icon')"
      />
    </button>

    <transition name="cgx-collapse">
      <div v-show="active" :class="e('wrap')">
        <div v-if="slots.default" :class="e('content')">
          <slot />
        </div>
      </div>
    </transition>
  </div>
</template>

<style>
.cgx-collapse-item {
  border-bottom: 1px solid var(--cgx-color-border);
}

.cgx-collapse-item:last-child {
  border-bottom: 0;
}

.cgx-collapse-item__header {
  display: flex;
  align-items: center;
  gap: var(--cgx-space-2);
  width: 100%;
  min-height: 48px;
  padding: 10px 16px;
  margin: 0;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-md);
  font-weight: 500;
  letter-spacing: 0.03em;
  color: var(--cgx-color-text);
  text-align: left;
  background: transparent;
  border: 0;
  cursor: pointer;
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease),
    color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-collapse-item__header:hover:not(:disabled) {
  background: var(--cgx-color-surface-hover);
}

.cgx-collapse-item__header:focus-visible {
  outline: none;
  box-shadow: inset 0 0 0 2px var(--cgx-color-primary-soft);
}

.cgx-collapse-item.cgx-is-disabled .cgx-collapse-item__header {
  opacity: 0.5;
  cursor: not-allowed;
}

.cgx-collapse-item.cgx-is-active > .cgx-collapse-item__header {
  color: var(--cgx-color-primary);
}

.cgx-collapse-item__title {
  flex: 1;
  min-width: 0;
}

.cgx-collapse-item__extra {
  flex: none;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
}

.cgx-collapse-item__icon {
  flex: none;
  color: var(--cgx-color-text-3);
  transition: transform var(--cgx-duration) var(--cgx-ease-out),
    color var(--cgx-duration) var(--cgx-ease);
}

.cgx-collapse-item.cgx-is-active .cgx-collapse-item__icon {
  transform: rotate(90deg);
  color: var(--cgx-color-primary);
}

.cgx-collapse-item__content {
  padding: 4px 16px 18px;
  font-size: var(--cgx-font-size-md);
  line-height: var(--cgx-line-height);
  color: var(--cgx-color-text-2);
}

.cgx-collapse-item.cgx-is-ghost .cgx-collapse-item__header {
  padding-left: 0;
  padding-right: 0;
}
</style>
