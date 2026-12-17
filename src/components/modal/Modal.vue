<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import {
  useScrollLock,
  useEscapeKey,
  useFocusReturn,
  useFocusTrap,
} from '../../composables/use-overlay'
import { addUnit } from '../../utils'
import CgxIcon from '../icon/Icon.vue'

defineOptions({ name: 'CgxModal' })

const props = withDefaults(
  defineProps<{
    modelValue?: boolean
    title?: string
    subtitle?: string
    /** 宽度，数字按 px */
    width?: number | string
    /** 是否显示底部按钮区 */
    footer?: boolean
    confirmText?: string
    cancelText?: string
    confirmLoading?: boolean
    /** 是否显示右上角关闭 */
    closable?: boolean
    /** 点遮罩关闭 */
    maskClosable?: boolean
    /** Esc 关闭 */
    escClosable?: boolean
    /** 垂直居中 */
    centered?: boolean
    /** 关闭后销毁内容（默认保留，切回来不丢状态） */
    destroyOnClose?: boolean
    /** 全屏 */
    fullscreen?: boolean
    /** 主体内边距 */
    padding?: number | string
    /** 点击遮罩 / 确认按钮时的行为由外部控制 */
    showCloseIcon?: boolean
    /** 挂载节点 */
    to?: string
  }>(),
  {
    width: 480,
    footer: true,
    confirmText: undefined,
    cancelText: undefined,
    closable: true,
    maskClosable: true,
    escClosable: true,
    destroyOnClose: false,
    padding: 20,
    showCloseIcon: true,
    to: 'body',
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'open'): void
  (e: 'close'): void
  (e: 'confirm'): void
  (e: 'cancel'): void
}>()

const { b, e, m, is, join } = useNamespace('modal')
const { locale } = useLocale()
/** 按钮文案没传时用文案包里的 */
const confirmText = computed(() => props.confirmText ?? locale.value.confirm)
const cancelText = computed(() => props.cancelText ?? locale.value.cancel)

const open = computed(() => !!props.modelValue)
const rendered = ref(open.value)

const dialogRef = ref<HTMLElement | null>(null)

useScrollLock(open)
useFocusReturn(open)
useFocusTrap(open, dialogRef)
useEscapeKey(() => {
  if (props.escClosable) close()
}, open)

watch(open, (v) => {
  if (v) {
    rendered.value = true
    emit('open')
  }
})

const close = () => {
  emit('update:modelValue', false)
  emit('close')
}

const onCancel = () => {
  emit('cancel')
  close()
}

const onConfirm = () => emit('confirm')

const onMaskClick = () => {
  if (props.maskClosable) close()
}

const onAfterLeave = () => {
  if (props.destroyOnClose) rendered.value = false
}

const dialogStyle = computed(() => ({
  width: props.fullscreen ? '100%' : addUnit(props.width),
  '--cgx-modal-padding': addUnit(props.padding),
}))

const classes = computed(() =>
  join(
    b(),
    is('centered', props.centered),
    is('fullscreen', props.fullscreen),
  ),
)
</script>

<template>
  <Teleport :to="to">
    <transition name="cgx-fade" appear>
      <div v-if="open" :class="b('mask')" @click="onMaskClick" />
    </transition>

    <transition name="cgx-rise" appear @after-leave="onAfterLeave">
      <div v-if="open" :class="classes" role="dialog" aria-modal="true" :aria-label="title">
        <div
          ref="dialogRef"
          :class="e('dialog')"
          :style="dialogStyle"
          tabindex="-1"
          @click.stop
        >
          <header v-if="title || $slots.header || showCloseIcon" :class="e('header')">
            <div :class="e('heading')">
              <slot name="header">
                <h2 v-if="title" :class="e('title')">{{ title }}</h2>
                <p v-if="subtitle" :class="e('subtitle')">{{ subtitle }}</p>
              </slot>
            </div>
            <button
              v-if="showCloseIcon"
              type="button"
              :class="e('close')"
              :aria-label="locale.close"
              @click="close"
            >
              <CgxIcon name="close" :size="16" :stroke-width="1.8" />
            </button>
          </header>

          <div :class="join(e('body'), 'cgx-scroll')">
            <slot v-if="rendered" />
          </div>

          <footer v-if="footer || $slots.footer" :class="e('footer')">
            <slot name="footer">
              <button type="button" :class="b('btn')" @click="onCancel">{{ cancelText }}</button>
              <button
                type="button"
                :class="join(b('btn'), b('btn--primary'))"
                :disabled="confirmLoading"
                @click="onConfirm"
              >
                <span v-if="confirmLoading" :class="e('spinner')" aria-hidden="true" />
                {{ confirmText }}
              </button>
            </slot>
          </footer>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<style>
.cgx-modal__mask {
  position: fixed;
  inset: 0;
  z-index: var(--cgx-z-modal);
  background: var(--cgx-color-mask);
  backdrop-filter: blur(3px) saturate(0.92);
}

.cgx-modal {
  position: fixed;
  inset: 0;
  z-index: var(--cgx-z-modal);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 8vh var(--cgx-space-4) var(--cgx-space-4);
  overflow-y: auto;
  pointer-events: none;
}

.cgx-modal.cgx-is-centered {
  align-items: center;
  padding-top: var(--cgx-space-4);
}

.cgx-modal.cgx-is-fullscreen {
  padding: 0;
}

.cgx-modal__dialog {
  position: relative;
  display: flex;
  flex-direction: column;
  max-width: 100%;
  max-height: calc(100vh - 16vh);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-lg);
  box-shadow: var(--cgx-shadow-lg);
  pointer-events: auto;
  overflow: hidden;
}

.cgx-modal.cgx-is-fullscreen .cgx-modal__dialog {
  max-height: 100vh;
  height: 100vh;
  border-radius: 0;
  border: 0;
}

.cgx-modal__header {
  display: flex;
  align-items: flex-start;
  gap: var(--cgx-space-3);
  padding: var(--cgx-modal-padding) var(--cgx-modal-padding) 0;
}

.cgx-modal__heading {
  flex: 1;
  min-width: 0;
}

.cgx-modal__title {
  margin: 0;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-xl);
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--cgx-color-text);
}

.cgx-modal__subtitle {
  margin: 6px 0 0;
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text-3);
}

.cgx-modal__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 28px;
  height: 28px;
  margin: -4px -4px 0 0;
  padding: 0;
  color: var(--cgx-color-text-3);
  background: transparent;
  border: 0;
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-modal__close:hover {
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface-hover);
}

.cgx-modal__body {
  flex: 1;
  min-height: 0;
  padding: var(--cgx-modal-padding);
  overflow-y: auto;
  font-size: var(--cgx-font-size-md);
  line-height: var(--cgx-line-height);
  color: var(--cgx-color-text-2);
}

.cgx-modal__footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--cgx-space-2);
  flex: none;
  padding: 0 var(--cgx-modal-padding) var(--cgx-modal-padding);
}

.cgx-modal__btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: var(--cgx-control-height-md);
  padding: 0 18px;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-md);
  letter-spacing: 0.04em;
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  cursor: pointer;
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-modal__btn:hover {
  background: var(--cgx-color-surface-hover);
  border-color: var(--cgx-color-border-strong);
}

.cgx-modal__btn--primary {
  color: var(--cgx-color-text-inverse);
  background: var(--cgx-color-primary);
  border-color: var(--cgx-color-primary);
}

.cgx-modal__btn--primary:hover {
  background: var(--cgx-color-primary-hover);
  border-color: var(--cgx-color-primary-hover);
}

.cgx-modal__btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.cgx-modal__spinner {
  width: 12px;
  height: 12px;
  border: 1.6px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: cgx-modal-spin 0.7s linear infinite;
}

@keyframes cgx-modal-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
