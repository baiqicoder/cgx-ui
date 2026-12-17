<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import CgxIcon from '../icon/Icon.vue'

defineOptions({ name: 'CgxFloatButton' })

const props = withDefaults(
  defineProps<{
    /** 内置图标名 */
    icon?: string
    /** 说明文字 */
    description?: string
    type?: 'default' | 'primary'
    shape?: 'circle' | 'square'
    size?: 'sm' | 'md' | 'lg'
    /** 位置 */
    position?: 'right-bottom' | 'left-bottom' | 'right-top' | 'left-top'
    /** 距离边缘 */
    offset?: [number, number]
    /** 显示回到顶部（配合 position 使用） */
    backTop?: boolean
    /** 回到顶部的触发阈值（px） */
    backTopThreshold?: number
    /** 固定在页面上（默认 true） */
    fixed?: boolean
    /** 横向排列（多个按钮组合时） */
    horizontal?: boolean
    href?: string
  }>(),
  {
    type: 'default',
    shape: 'circle',
    size: 'md',
    position: 'right-bottom',
    offset: () => [24, 24],
    backTop: false,
    backTopThreshold: 320,
    fixed: true,
    horizontal: false,
  },
)

const emit = defineEmits<{
  (e: 'click', event: MouseEvent): void
}>()

const { b, e, m, is, join } = useNamespace('float-button')
const { locale } = useLocale()

const showBackTop = ref(false)

const onScroll = () => {
  if (!props.backTop) return
  showBackTop.value = window.scrollY > props.backTopThreshold
}

onMounted(() => {
  if (props.backTop) {
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
  }
})

onBeforeUnmount(() => {
  if (props.backTop) window.removeEventListener('scroll', onScroll)
})

const classes = computed(() =>
  join(
    b(),
    m(props.type),
    m(props.shape),
    m(props.size),
    m(props.position),
    is('fixed', props.fixed),
    is('horizontal', props.horizontal),
  ),
)

const style = computed(() => {
  const [x, y] = props.offset
  const out: Record<string, string> = {}
  if (props.position.startsWith('right')) out.right = `${x}px`
  else out.left = `${x}px`
  if (props.position.endsWith('bottom')) out.bottom = `${y}px`
  else out.top = `${y}px`
  return out
})

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const onClick = (event: MouseEvent) => {
  emit('click', event)
  if (props.backTop) scrollToTop()
}

const visible = computed(() => !props.backTop || showBackTop.value)
</script>

<template>
  <transition name="cgx-zoom">
    <component
      :is="href ? 'a' : 'button'"
      v-show="visible"
      :href="href"
      :type="href ? undefined : 'button'"
      :class="classes"
      :style="style"
      :aria-label="description ?? locale.floatButton"
      @click="onClick"
    >
      <span :class="e('inner')">
        <CgxIcon
          :name="icon ?? (backTop ? 'chevron-up' : 'plus')"
          :size="size === 'lg' ? 22 : size === 'sm' ? 15 : 18"
          :stroke-width="1.8"
        />
        <span v-if="description" :class="e('desc')">{{ description }}</span>
      </span>
    </component>
  </transition>
</template>

<style>
.cgx-float-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  margin: 0;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  box-shadow: var(--cgx-shadow-md);
  cursor: pointer;
  text-decoration: none;
  transition: transform var(--cgx-duration) var(--cgx-ease-out),
    box-shadow var(--cgx-duration) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-float-button.cgx-is-fixed {
  position: fixed;
  z-index: var(--cgx-z-dropdown);
}

.cgx-float-button--circle {
  border-radius: 50%;
}

.cgx-float-button--square {
  border-radius: var(--cgx-radius-lg);
}

/* 尺寸 */
.cgx-float-button--sm {
  width: 36px;
  height: 36px;
}

.cgx-float-button--md {
  width: 46px;
  height: 46px;
}

.cgx-float-button--lg {
  width: 58px;
  height: 58px;
}

/* 带文字时自动变成胶囊 */
.cgx-float-button:has(.cgx-float-button__desc) {
  width: auto;
  min-width: 46px;
  padding: 0 16px;
  border-radius: var(--cgx-radius-full);
}

.cgx-float-button--primary {
  color: var(--cgx-color-text-inverse);
  background: var(--cgx-color-primary);
  border-color: var(--cgx-color-primary);
}

.cgx-float-button:hover {
  transform: translateY(-2px);
  box-shadow: var(--cgx-shadow-lg);
  border-color: var(--cgx-color-border-strong);
}

.cgx-float-button--primary:hover {
  background: var(--cgx-color-primary-hover);
  border-color: var(--cgx-color-primary-hover);
}

.cgx-float-button:active {
  transform: translateY(0) scale(0.97);
}

.cgx-float-button:focus-visible {
  outline: none;
  box-shadow: 0 0 0 var(--cgx-focus-ring-width) var(--cgx-color-primary-soft);
}

.cgx-float-button__inner {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.cgx-float-button__desc {
  white-space: nowrap;
}

/* 多个按钮横向排列时，交给外层容器定位 */
.cgx-float-button.cgx-is-horizontal {
  position: static;
}

@media (prefers-reduced-motion: reduce) {
  .cgx-float-button,
  .cgx-float-button:hover {
    transform: none;
  }
}
</style>
