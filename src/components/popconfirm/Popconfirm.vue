<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useSlots } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { useFloating, type Placement } from '../../composables/use-floating'
import CgxIcon from '../icon/Icon.vue'

defineOptions({ name: 'CgxPopconfirm', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    title?: string
    /** 描述文字 */
    description?: string
    confirmText?: string
    cancelText?: string
    placement?: Placement
    /** 确认按钮类型 */
    type?: 'primary' | 'danger' | 'warning'
    /** 图标 */
    icon?: string
    /** 确认中（外部异步控制） */
    loading?: boolean
    disabled?: boolean
    /** 点外部是否关闭 */
    closeOnOutside?: boolean
    width?: number
    offset?: number
  }>(),
  {
    title: undefined,
    confirmText: undefined,
    cancelText: undefined,
    placement: 'top',
    type: 'primary',
    icon: 'warning',
    closeOnOutside: true,
    width: 240,
    offset: 10,
  },
)

const emit = defineEmits<{
  (e: 'confirm'): void
  (e: 'cancel'): void
  (e: 'update:modelValue', value: boolean): void
}>()

const { b, e, is, join } = useNamespace('popconfirm')
const { locale } = useLocale()
/** 标题 / 按钮文案没传时用文案包里的 */
const title = computed(() => props.title ?? locale.value.popconfirmTitle)
const confirmText = computed(() => props.confirmText ?? locale.value.confirm)
const cancelText = computed(() => props.cancelText ?? locale.value.cancel)

const triggerRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const visible = ref(false)

const floating = useFloating({
  reference: triggerRef,
  floating: panelRef,
  placement: computed(() => props.placement),
  offset: props.offset,
  visible: () => visible.value,
})

const show = () => {
  if (props.disabled) return
  visible.value = true
  emit('update:modelValue', true)
}

const hide = () => {
  if (!visible.value) return
  visible.value = false
  emit('update:modelValue', false)
}

const toggle = () => (visible.value ? hide() : show())

const onConfirm = () => {
  emit('confirm')
  hide()
}

const onCancel = () => {
  emit('cancel')
  hide()
}

const onDocumentPointer = (event: PointerEvent) => {
  if (!visible.value || !props.closeOnOutside) return
  const path = event.composedPath()
  if (triggerRef.value && path.includes(triggerRef.value)) return
  if (panelRef.value && path.includes(panelRef.value)) return
  hide()
}

const onDocumentKey = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && visible.value) hide()
}

onMounted(() => {
  if (typeof document === 'undefined') return
  document.addEventListener('pointerdown', onDocumentPointer, true)
  document.addEventListener('keydown', onDocumentKey)
})

onBeforeUnmount(() => {
  if (typeof document === 'undefined') return
  document.removeEventListener('pointerdown', onDocumentPointer, true)
  document.removeEventListener('keydown', onDocumentKey)
})

const panelStyle = computed(() => ({
  ...floating.floatingStyle.value,
  width: `${props.width}px`,
}))

const slots = useSlots()

/** 没写 #reference 时，默认插槽被拿去当触发器了 */
const descFromDefault = computed(() => !!slots.reference && !!slots.default)
const hasDescription = computed(
  () => !!(props.description || descFromDefault.value || slots.description),
)

const sideClass = computed(() => `cgx-popconfirm--${floating.actualSide.value}`)

const classes = computed(() =>
  join(b(), is('shown', visible.value), is('loading', props.loading)),
)

defineExpose({ show, hide, toggle })
</script>

<template>
  <span v-bind="$attrs" ref="triggerRef" :class="b('trigger')" @click="toggle">
    <!-- 写了 #reference 就用它，否则把默认插槽当触发器 -->
    <slot v-if="$slots.reference" name="reference" />
    <slot v-if="!$slots.reference" />
  </span>

  <Teleport to="body">
    <transition name="cgx-zoom">
      <div
        v-if="visible"
        ref="panelRef"
        :class="[classes, sideClass]"
        :style="panelStyle"
        role="dialog"
      >
        <span :class="e('arrow')" aria-hidden="true" />

        <div :class="e('body')">
          <CgxIcon
            v-if="icon"
            :class="e('icon')"
            :name="icon"
            :size="16"
            :stroke-width="1.8"
          />
          <div :class="e('text')">
            <div :class="e('title')">{{ title }}</div>
            <div v-if="hasDescription" :class="e('description')">
              <!-- 没写 #reference 时默认插槽已经拿去当触发器了，正文走 description / #description -->
              <slot v-if="descFromDefault" />
              <slot v-else name="description">{{ description }}</slot>
            </div>
          </div>
        </div>

        <div :class="e('actions')">
          <button type="button" :class="e('btn')" @click="onCancel">{{ cancelText }}</button>
          <button
            type="button"
            :class="[e('btn'), e(`btn--${type}`)]"
            :disabled="loading"
            @click="onConfirm"
          >
            <span v-if="loading" :class="e('spinner')" aria-hidden="true" />
            {{ confirmText }}
          </button>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<style>
.cgx-popconfirm__trigger {
  display: inline-flex;
  max-width: 100%;
}

.cgx-popconfirm {
  z-index: var(--cgx-z-dropdown);
  padding: 12px 14px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-sm);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  box-shadow: var(--cgx-shadow-lg);
}

.cgx-popconfirm__body {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.cgx-popconfirm__icon {
  flex: none;
  margin-top: 1px;
  color: var(--cgx-color-warning);
}

.cgx-popconfirm__text {
  flex: 1;
  min-width: 0;
}

.cgx-popconfirm__title {
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-md);
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.45;
  color: var(--cgx-color-text);
}

.cgx-popconfirm__description {
  margin-top: 4px;
  font-size: var(--cgx-font-size-xs);
  line-height: 1.55;
  color: var(--cgx-color-text-3);
}

.cgx-popconfirm__actions {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
  margin-top: 12px;
}

.cgx-popconfirm__btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 28px;
  padding: 0 12px;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-xs);
  letter-spacing: 0.03em;
  color: var(--cgx-color-text-2);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease),
    color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-popconfirm__btn:hover {
  background: var(--cgx-color-surface-hover);
  border-color: var(--cgx-color-border-strong);
}

.cgx-popconfirm__btn--primary {
  color: var(--cgx-color-text-inverse);
  background: var(--cgx-color-primary);
  border-color: var(--cgx-color-primary);
}

.cgx-popconfirm__btn--primary:hover {
  background: var(--cgx-color-primary-hover);
  border-color: var(--cgx-color-primary-hover);
}

.cgx-popconfirm__btn--danger {
  color: var(--cgx-color-text-inverse);
  background: var(--cgx-color-danger);
  border-color: var(--cgx-color-danger);
}

.cgx-popconfirm__btn--warning {
  color: var(--cgx-color-text-inverse);
  background: var(--cgx-color-warning);
  border-color: var(--cgx-color-warning);
}

.cgx-popconfirm__btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.cgx-popconfirm__spinner {
  width: 10px;
  height: 10px;
  border: 1.5px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: cgx-popconfirm-spin 0.7s linear infinite;
}

@keyframes cgx-popconfirm-spin {
  to {
    transform: rotate(360deg);
  }
}

.cgx-popconfirm__arrow {
  position: absolute;
  width: 8px;
  height: 8px;
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  transform: rotate(45deg);
}

.cgx-popconfirm--top .cgx-popconfirm__arrow {
  bottom: -5px;
  left: calc(50% - 4px);
  border-left: 0;
  border-top: 0;
}

.cgx-popconfirm--bottom .cgx-popconfirm__arrow {
  top: -5px;
  left: calc(50% - 4px);
  border-right: 0;
  border-bottom: 0;
}

.cgx-popconfirm--left .cgx-popconfirm__arrow {
  right: -5px;
  top: calc(50% - 4px);
  border-left: 0;
  border-bottom: 0;
}

.cgx-popconfirm--right .cgx-popconfirm__arrow {
  left: -5px;
  top: calc(50% - 4px);
  border-right: 0;
  border-top: 0;
}
</style>
