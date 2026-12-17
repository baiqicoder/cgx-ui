<script setup lang="ts">
import { computed, ref, useSlots, type Slots } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import CgxIcon from '../icon/Icon.vue'

defineOptions({ name: 'CgxAlert' })

const props = withDefaults(
  defineProps<{
    type?: 'success' | 'info' | 'warning' | 'danger'
    title?: string
    description?: string
    closable?: boolean
    showIcon?: boolean
    /** 视觉风格 */
    effect?: 'light' | 'soft' | 'outline'
    /** 通栏（无圆角、无边框，贴边用） */
    banner?: boolean
    /** 内容居中 */
    center?: boolean
    /** 自定义图标名 */
    icon?: string
  }>(),
  { type: 'info', showIcon: true, effect: 'light' },
)

const emit = defineEmits<{ (e: 'close', event: MouseEvent): void }>()

const { b, e, m, is, join } = useNamespace('alert')
const { locale } = useLocale()
const slots: Slots = useSlots()

const visible = ref(true)

const ICONS: Record<string, string> = {
  success: 'success',
  info: 'info',
  warning: 'warning',
  danger: 'error',
}

const iconName = computed(() => props.icon ?? ICONS[props.type])

const classes = computed(() =>
  join(
    b(),
    m(props.type),
    m(props.effect),
    is('banner', props.banner),
    is('center', props.center),
    is('with-description', !!(props.description || slots.description)),
  ),
)

const onClose = (event: MouseEvent) => {
  visible.value = false
  emit('close', event)
}
</script>

<template>
  <transition name="cgx-fade">
    <div v-if="visible" :class="classes" role="alert">
      <CgxIcon
        v-if="showIcon"
        :class="e('icon')"
        :name="iconName"
        :size="16"
        :stroke-width="1.8"
      />

      <div :class="e('content')">
        <slot name="title">
          <p v-if="title" :class="e('title')">{{ title }}</p>
        </slot>
        <slot>
          <p v-if="description" :class="e('description')">{{ description }}</p>
        </slot>
      </div>

      <slot name="action" />

      <button
        v-if="closable"
        type="button"
        :class="e('close')"
        :aria-label="locale.close"
        @click="onClose"
      >
        <CgxIcon name="close" :size="13" :stroke-width="2" />
      </button>
    </div>
  </transition>
</template>

<style>
.cgx-alert {
  --cgx-alert-color: var(--cgx-color-info);
  --cgx-alert-soft: var(--cgx-color-info-soft);

  display: flex;
  align-items: flex-start;
  gap: var(--cgx-space-2);
  width: 100%;
  padding: 10px 14px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-sm);
  line-height: 1.55;
  color: var(--cgx-color-text-2);
  background: var(--cgx-alert-soft);
  border: 1px solid transparent;
  border-radius: var(--cgx-radius-md);
}

.cgx-alert--success {
  --cgx-alert-color: var(--cgx-color-success);
  --cgx-alert-soft: var(--cgx-color-success-soft);
}
.cgx-alert--warning {
  --cgx-alert-color: var(--cgx-color-warning);
  --cgx-alert-soft: var(--cgx-color-warning-soft);
}
.cgx-alert--danger {
  --cgx-alert-color: var(--cgx-color-danger);
  --cgx-alert-soft: var(--cgx-color-danger-soft);
}

/* light：纯淡色底 */
.cgx-alert--light {
  background: var(--cgx-alert-soft);
}

/* soft：底色 + 左侧强调条 */
.cgx-alert--soft {
  background: var(--cgx-alert-soft);
  border-left: 3px solid var(--cgx-alert-color);
  border-radius: var(--cgx-radius-sm);
}

/* outline：只有描边 */
.cgx-alert--outline {
  background: var(--cgx-color-surface);
  border-color: color-mix(in srgb, var(--cgx-alert-color) 34%, transparent);
}

.cgx-alert.cgx-is-banner {
  border-radius: 0;
  border-left: 0;
  border-right: 0;
}

.cgx-alert.cgx-is-center {
  justify-content: center;
  text-align: center;
}

.cgx-alert__icon {
  flex: none;
  margin-top: 1px;
  color: var(--cgx-alert-color);
}

.cgx-alert__content {
  flex: 1;
  min-width: 0;
}

.cgx-alert__title {
  margin: 0;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-md);
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--cgx-alert-color);
}

.cgx-alert__description {
  margin: 0;
  color: var(--cgx-color-text-2);
}

.cgx-alert.cgx-is-with-description .cgx-alert__title {
  margin-bottom: 2px;
}

.cgx-alert__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 20px;
  height: 20px;
  margin: -1px -4px 0 0;
  padding: 0;
  color: var(--cgx-color-text-3);
  background: transparent;
  border: 0;
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-alert__close:hover {
  color: var(--cgx-color-text);
  background: rgba(0, 0, 0, 0.06);
}
</style>
