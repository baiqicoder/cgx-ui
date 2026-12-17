<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'

defineOptions({ name: 'CgxEllipsis' })

const props = withDefaults(
  defineProps<{
    /** 文本内容 */
    text?: string
    /** text 的兼容别名，两者都传时以 text 为准 */
    content?: string
    /** 折叠时最多显示几行 */
    rows?: number
    /** 是否提供展开 / 收起 */
    expandable?: boolean
    /** 受控展开状态 */
    expanded?: boolean
    expandText?: string
    collapseText?: string
    /** 展开后最多几行，0 表示不限 */
    maxRows?: number
    tag?: string
    /** 是否给折叠文本加 title 提示全文 */
    tooltip?: boolean
  }>(),
  {
    rows: 1,
    expandable: false,
    expandText: undefined,
    collapseText: undefined,
    maxRows: 0,
    tag: 'div',
    tooltip: true,
  },
)

const emit = defineEmits<{
  (e: 'update:expanded', value: boolean): void
  (e: 'expand'): void
  (e: 'collapse'): void
}>()

const { b, e, is, join } = useNamespace('ellipsis')
const { locale } = useLocale()
/** 展开 / 收起文案没传时用文案包里的 */
const expandText = computed(() => props.expandText ?? locale.value.expand)
const collapseText = computed(() => props.collapseText ?? locale.value.collapse)

/** 正文：text 优先，content 是兼容别名 */
const textContent = computed(() => props.text ?? props.content ?? '')

/** 影子节点：始终以「折叠态」渲染，用来测量是否溢出 */
const shadowRef = ref<HTMLElement | null>(null)

const innerExpanded = ref(props.expanded ?? false)
const expandedState = computed(() => (props.expanded !== undefined ? props.expanded : innerExpanded.value))

watch(
  () => props.expanded,
  (v) => {
    if (v !== undefined) innerExpanded.value = v
  },
)

/** 折叠时是否真的被截断了 */
const overflowing = ref(false)

const measure = () => {
  const el = shadowRef.value
  if (!el) return
  overflowing.value = el.scrollHeight - el.clientHeight > 1
}

let observer: ResizeObserver | null = null

onMounted(() => {
  nextTick(measure)
  // 监听影子节点即可：它宽度跟随父容器，高度随折叠行数变化
  const el = shadowRef.value
  if (typeof ResizeObserver !== 'undefined' && el) {
    observer = new ResizeObserver(() => measure())
    observer.observe(el)
  }
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
})

watch(() => [textContent.value, props.rows], () => nextTick(measure))

const toggle = () => {
  const next = !expandedState.value
  innerExpanded.value = next
  emit('update:expanded', next)
  if (next) emit('expand')
  else emit('collapse')
}

const canExpand = computed(() => props.expandable && overflowing.value)

const classes = computed(() =>
  join(b(), is('expanded', expandedState.value), is('rows-1', props.rows === 1)),
)

const style = computed(() => ({
  '--cgx-ellipsis-rows': String(props.rows),
  '--cgx-ellipsis-max-rows': props.maxRows > 0 ? String(props.maxRows) : 'none',
}))
</script>

<template>
  <component :is="tag" :class="classes" :style="style">
    <!-- 测量用的影子节点：视觉上不可见，但参与布局计算 -->
    <div ref="shadowRef" :class="e('shadow')" aria-hidden="true">{{ textContent }}</div>

    <div
      :class="e('text')"
      :title="tooltip && !expandedState ? textContent : undefined"
    >
      <slot>{{ textContent }}</slot>
    </div>

    <button
      v-if="canExpand"
      type="button"
      :class="e('toggle')"
      :aria-expanded="expandedState"
      @click="toggle"
    >
      {{ expandedState ? collapseText : expandText }}
    </button>
  </component>
</template>

<style>
.cgx-ellipsis {
  position: relative;
  min-width: 0;
  font-family: var(--cgx-font-body);
  color: inherit;
}

/* 影子节点：绝对定位、不可见，用来判断折叠时是否溢出 */
.cgx-ellipsis__shadow {
  position: absolute;
  inset-inline: 0;
  top: 0;
  visibility: hidden;
  pointer-events: none;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: var(--cgx-ellipsis-rows, 1);
  line-clamp: var(--cgx-ellipsis-rows, 1);
  overflow: hidden;
}

.cgx-ellipsis__text {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: var(--cgx-ellipsis-rows, 1);
  line-clamp: var(--cgx-ellipsis-rows, 1);
  overflow: hidden;
  word-break: break-word;
}

/* 单行模式用更可靠的 nowrap 方案 */
.cgx-ellipsis.cgx-is-rows-1 .cgx-ellipsis__text {
  display: block;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cgx-ellipsis.cgx-is-rows-1 .cgx-ellipsis__shadow {
  display: block;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cgx-ellipsis.cgx-is-expanded .cgx-ellipsis__text {
  display: block;
  overflow: visible;
  -webkit-line-clamp: unset;
  line-clamp: unset;
  white-space: normal;
  max-height: calc(var(--cgx-ellipsis-max-rows) * 1.6em);
}

.cgx-ellipsis__toggle {
  margin-left: 4px;
  padding: 0;
  font-family: var(--cgx-font-body);
  font-size: inherit;
  color: var(--cgx-color-primary);
  background: transparent;
  border: 0;
  cursor: pointer;
}

.cgx-ellipsis__toggle:hover {
  text-decoration: underline;
  text-underline-offset: 2px;
}

.cgx-ellipsis__toggle:focus-visible {
  outline: none;
  border-radius: 2px;
  box-shadow: 0 0 0 2px var(--cgx-color-primary-soft);
}
</style>
