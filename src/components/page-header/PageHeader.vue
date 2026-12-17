<script setup lang="ts">
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import CgxIcon from '../icon/Icon.vue'

defineOptions({ name: 'CgxPageHeader' })

withDefaults(
  defineProps<{
    title?: string
    subtitle?: string
    /** 显示返回按钮 */
    back?: boolean
    /** 底部细线 */
    bordered?: boolean
    /** 底部加浅色背景 */
    ghost?: boolean
    /** 标题左侧图标 */
    icon?: string
  }>(),
  { bordered: true },
)

const emit = defineEmits<{ (e: 'back', event: MouseEvent): void }>()

const { b, e, is, join } = useNamespace('page-header')
const { locale } = useLocale()
</script>

<template>
  <header :class="join(b(), is('bordered', bordered), is('ghost', ghost))">
    <div :class="e('main')">
      <button
        v-if="back"
        type="button"
        :class="e('back')"
        :aria-label="locale.back"
        @click="emit('back', $event)"
      >
        <CgxIcon name="arrow-left" :size="16" :stroke-width="1.8" />
      </button>

      <CgxIcon v-if="icon" :name="icon" :size="20" :class="e('icon')" />

      <div :class="e('heading')">
        <slot name="title">
          <h1 v-if="title" :class="e('title')">{{ title }}</h1>
        </slot>
        <slot name="subtitle">
          <p v-if="subtitle" :class="e('subtitle')">{{ subtitle }}</p>
        </slot>
      </div>

      <div v-if="$slots.extra" :class="e('extra')">
        <slot name="extra" />
      </div>
    </div>

    <div v-if="$slots.breadcrumb" :class="e('breadcrumb')">
      <slot name="breadcrumb" />
    </div>

    <div v-if="$slots.tabs" :class="e('tabs')">
      <slot name="tabs" />
    </div>

    <div v-if="$slots.content" :class="e('content')">
      <slot name="content" />
    </div>
  </header>
</template>

<style>
.cgx-page-header {
  display: flex;
  flex-direction: column;
  gap: var(--cgx-space-3);
  padding: var(--cgx-space-4) var(--cgx-space-5);
  background: var(--cgx-color-surface);
}

.cgx-page-header.cgx-is-bordered {
  border-bottom: 1px solid var(--cgx-color-border);
}

.cgx-page-header.cgx-is-ghost {
  background: var(--cgx-color-surface-2);
}

.cgx-page-header__main {
  display: flex;
  align-items: flex-start;
  gap: var(--cgx-space-3);
}

.cgx-page-header__back {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 30px;
  height: 30px;
  margin-top: 2px;
  padding: 0;
  color: var(--cgx-color-text-2);
  background: transparent;
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-page-header__back:hover {
  color: var(--cgx-color-primary);
  background: var(--cgx-color-primary-soft);
  border-color: var(--cgx-color-primary-border);
}

.cgx-page-header__icon {
  flex: none;
  margin-top: 4px;
  color: var(--cgx-color-primary);
}

.cgx-page-header__heading {
  flex: 1;
  min-width: 0;
}

.cgx-page-header__title {
  margin: 0;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-xl);
  font-weight: 600;
  line-height: 1.35;
  letter-spacing: 0.03em;
  color: var(--cgx-color-text);
}

.cgx-page-header__subtitle {
  margin: 4px 0 0;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-sm);
  line-height: 1.5;
  color: var(--cgx-color-text-3);
}

.cgx-page-header__extra {
  display: flex;
  align-items: center;
  gap: var(--cgx-space-2);
  flex: none;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.cgx-page-header__breadcrumb {
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text-3);
}

.cgx-page-header__content {
  font-size: var(--cgx-font-size-sm);
  line-height: 1.6;
  color: var(--cgx-color-text-2);
}

.cgx-page-header__tabs {
  margin-bottom: calc(var(--cgx-space-3) * -1);
}
</style>
