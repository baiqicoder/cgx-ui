<script setup lang="ts">
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import CgxIcon from '../icon/Icon.vue'
import type { MessageItem } from './types'

defineOptions({ name: 'CgxMessageContainer' })

defineProps<{ items: MessageItem[] }>()

const emit = defineEmits<{
  (e: 'close', id: number): void
  /** 鼠标移到某条消息上：暂停全部倒计时 */
  (e: 'pause'): void
  /** 鼠标移开：从剩余时间继续倒数 */
  (e: 'resume'): void
}>()

const { b, e, m, is, join } = useNamespace('message')
const { locale } = useLocale()

const ICON_MAP: Record<string, string> = {
  success: 'success',
  error: 'error',
  warning: 'warning',
  info: 'info',
  loading: 'refresh',
}
</script>

<template>
  <div :class="b('container')" role="status" aria-live="polite">
    <transition-group name="cgx-message">
      <div
        v-for="item in items"
        :key="item.id"
        :class="join(b(), m(item.type), is('closable', item.closable))"
        @mouseenter="emit('pause')"
        @mouseleave="emit('resume')"
      >
        <CgxIcon
          v-if="item.showIcon"
          :class="e('icon')"
          :name="ICON_MAP[item.type]"
          :size="15"
          :stroke-width="2"
          :spin="item.type === 'loading'"
        />
        <span :class="e('text')">{{ item.message }}</span>
        <button
          v-if="item.closable"
          type="button"
          :class="e('close')"
          :aria-label="locale.close"
          @click="emit('close', item.id)"
        >
          <CgxIcon name="close" :size="12" :stroke-width="2.2" />
        </button>
      </div>
    </transition-group>
  </div>
</template>

<style>
.cgx-message__container {
  position: fixed;
  top: 24px;
  left: 50%;
  transform: translateX(-50%);
  z-index: var(--cgx-z-message);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  pointer-events: none;
  max-width: min(90vw, 520px);
}

.cgx-message {
  --cgx-message-color: var(--cgx-color-info);

  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  padding: 9px 14px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-md);
  line-height: 1.5;
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-left: 3px solid var(--cgx-message-color);
  border-radius: var(--cgx-radius-md);
  box-shadow: var(--cgx-shadow-md);
  pointer-events: auto;
}

.cgx-message--success {
  --cgx-message-color: var(--cgx-color-success);
}
.cgx-message--error {
  --cgx-message-color: var(--cgx-color-danger);
}
.cgx-message--warning {
  --cgx-message-color: var(--cgx-color-warning);
}
.cgx-message--info {
  --cgx-message-color: var(--cgx-color-info);
}
.cgx-message--loading {
  --cgx-message-color: var(--cgx-color-primary);
}

.cgx-message__icon {
  flex: none;
  color: var(--cgx-message-color);
}

.cgx-message__text {
  flex: 1;
  min-width: 0;
}

.cgx-message__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 18px;
  height: 18px;
  margin-right: -4px;
  padding: 0;
  color: var(--cgx-color-text-3);
  background: transparent;
  border: 0;
  border-radius: 50%;
  cursor: pointer;
}

.cgx-message__close:hover {
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface-hover);
}
</style>
