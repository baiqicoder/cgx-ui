<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import CgxIcon from '../icon/Icon.vue'
import type { NotificationItem, NotificationPosition } from './types'

defineOptions({ name: 'CgxNotificationContainer' })

const props = defineProps<{ items: NotificationItem[] }>()

const emit = defineEmits<{
  (e: 'close', id: number): void
  (e: 'click', id: number): void
  /** 鼠标悬停：暂停全部倒计时 */
  (e: 'pause'): void
  /** 鼠标移开：从剩余时间继续倒数 */
  (e: 'resume'): void
}>()

const { b, e, m, is, join } = useNamespace('notification')
const { locale } = useLocale()

const ICON_MAP: Record<string, string> = {
  success: 'success',
  error: 'error',
  warning: 'warning',
  info: 'info',
}

const POSITIONS: NotificationPosition[] = ['topRight', 'topLeft', 'bottomRight', 'bottomLeft']

const groups = computed(() =>
  POSITIONS.map((position) => ({
    position,
    list: props.items.filter((i) => (i.position ?? 'topRight') === position),
  })).filter((g) => g.list.length > 0),
)

const positionClass = (position: NotificationPosition) => m(position)
</script>

<template>
  <div :class="b('host')">
    <div
      v-for="group in groups"
      :key="group.position"
      :class="join(b('container'), positionClass(group.position))"
      role="status"
      aria-live="polite"
    >
      <transition-group name="cgx-message">
        <div
          v-for="item in group.list"
          :key="item.id"
          :class="join(b(), m(item.type ?? 'info'), is('closable', item.closable))"
          @click="emit('click', item.id)"
          @mouseenter="emit('pause')"
          @mouseleave="emit('resume')"
        >
          <CgxIcon
            v-if="item.showIcon !== false"
            :class="e('icon')"
            :name="ICON_MAP[item.type ?? 'info']"
            :size="17"
            :stroke-width="1.9"
          />
          <div :class="e('content')">
            <div v-if="item.title" :class="e('title')">{{ item.title }}</div>
            <div v-if="item.description" :class="e('description')">{{ item.description }}</div>
          </div>
          <button
            v-if="item.closable !== false"
            type="button"
            :class="e('close')"
            :aria-label="locale.closeNotification"
            @click.stop="emit('close', item.id)"
          >
            <CgxIcon name="close" :size="12" :stroke-width="2.2" />
          </button>
        </div>
      </transition-group>
    </div>
  </div>
</template>

<style>
.cgx-notification__host {
  position: fixed;
  inset: 0;
  z-index: var(--cgx-z-message);
  pointer-events: none;
}

.cgx-notification__container {
  position: fixed;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: min(92vw, 360px);
}

.cgx-notification--topRight {
  top: 24px;
  right: 24px;
  align-items: flex-end;
}

.cgx-notification--topLeft {
  top: 24px;
  left: 24px;
  align-items: flex-start;
}

.cgx-notification--bottomRight {
  bottom: 24px;
  right: 24px;
  flex-direction: column-reverse;
  align-items: flex-end;
}

.cgx-notification--bottomLeft {
  bottom: 24px;
  left: 24px;
  flex-direction: column-reverse;
  align-items: flex-start;
}

.cgx-notification {
  --cgx-notification-color: var(--cgx-color-info);

  display: flex;
  align-items: flex-start;
  gap: 10px;
  width: 100%;
  padding: 14px 16px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-left: 3px solid var(--cgx-notification-color);
  border-radius: var(--cgx-radius-md);
  box-shadow: var(--cgx-shadow-lg);
  pointer-events: auto;
}

.cgx-notification--success {
  --cgx-notification-color: var(--cgx-color-success);
}
.cgx-notification--error {
  --cgx-notification-color: var(--cgx-color-danger);
}
.cgx-notification--warning {
  --cgx-notification-color: var(--cgx-color-warning);
}

.cgx-notification__icon {
  flex: none;
  margin-top: 1px;
  color: var(--cgx-notification-color);
}

.cgx-notification__content {
  flex: 1;
  min-width: 0;
}

.cgx-notification__title {
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-md);
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.45;
}

.cgx-notification__description {
  margin-top: 3px;
  font-size: var(--cgx-font-size-xs);
  line-height: 1.6;
  color: var(--cgx-color-text-2);
}

.cgx-notification__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 20px;
  height: 20px;
  margin: -2px -4px 0 0;
  padding: 0;
  color: var(--cgx-color-text-3);
  background: transparent;
  border: 0;
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-notification__close:hover {
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface-hover);
}
</style>
