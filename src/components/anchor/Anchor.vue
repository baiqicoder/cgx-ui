<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { rafThrottle } from '../../utils'
import type { AnchorItem } from './types'

defineOptions({ name: 'CgxAnchor' })

const props = withDefaults(
  defineProps<{
    items: AnchorItem[]
    /** 高亮判定偏移（px） */
    offset?: number
    /** 容器：不传则用 window */
    container?: string | HTMLElement | null
    /** 是否显示左侧竖线 */
    line?: boolean
    /** 吸顶 */
    affix?: boolean
    affixOffset?: number
    /** 点击滚动动效 */
    smooth?: boolean
  }>(),
  { offset: 80, line: true, affix: false, affixOffset: 0, smooth: true },
)

const emit = defineEmits<{ (e: 'change', href: string): void }>()

const { b, e, is, join } = useNamespace('anchor')
const { locale } = useLocale()

const rootRef = ref<HTMLElement | null>(null)
const activeHref = ref('')
const affixed = ref(false)

const flat = computed(() => {
  const out: AnchorItem[] = []
  const walk = (list: AnchorItem[]) => {
    for (const it of list) {
      out.push(it)
      if (it.children?.length) walk(it.children)
    }
  }
  walk(props.items)
  return out
})

const getContainer = (): HTMLElement | Window => {
  if (!props.container) return window
  if (typeof props.container === 'string') {
    return (document.querySelector(props.container) as HTMLElement) ?? window
  }
  return props.container
}

/** 找元素最近的可滚动祖先 */
const findScrollParent = (el: HTMLElement | null): HTMLElement | Window => {
  let cur = el?.parentElement ?? null
  while (cur) {
    const cs = getComputedStyle(cur)
    if (/(auto|scroll|overlay)/.test(cs.overflowY) && cur.scrollHeight > cur.clientHeight) return cur
    cur = cur.parentElement
  }
  return window
}

/** 自动解析出来的容器，解析一次就缓存 */
let cachedContainer: HTMLElement | Window | null = null

/**
 * 实际使用的滚动容器。
 *
 * 不传 container 时不能直接当 window —— 锚点目标常常在页面里某个
 * overflow: auto 的区块中，这时 window.scrollTo 是空操作，点了锚点页面纹丝不动。
 * 所以跟着第一个目标元素最近的可滚动祖先走，实在没有才回退到 window。
 */
const resolveContainer = (): HTMLElement | Window => {
  if (props.container) return getContainer()
  if (cachedContainer) return cachedContainer
  const first = flat.value.length ? document.getElementById(flat.value[0].href) : null
  if (!first) return window
  cachedContainer = findScrollParent(first)
  return cachedContainer
}

const update = () => {
  if (typeof window === 'undefined') return
  const container = resolveContainer()
  const isWindow = container === window

  // 吸顶判定
  if (props.affix && rootRef.value) {
    const top = rootRef.value.getBoundingClientRect().top
    affixed.value = top <= props.affixOffset
  }

  let current = ''
  for (const item of flat.value) {
    const el = document.getElementById(item.href)
    if (!el) continue
    const rect = el.getBoundingClientRect()
    const containerTop = isWindow ? 0 : (container as HTMLElement).getBoundingClientRect().top
    if (rect.top - containerTop - props.offset <= 0) current = item.href
    else break
  }
  if (!current && flat.value.length) current = flat.value[0].href

  if (current && current !== activeHref.value) {
    activeHref.value = current
    emit('change', current)
  }
}

const onScroll = rafThrottle(update)

const scrollTo = (href: string) => {
  const el = document.getElementById(href)
  if (!el) return
  const container = resolveContainer()
  const behavior: ScrollBehavior = props.smooth ? 'smooth' : 'auto'

  if (container === window) {
    const top = el.getBoundingClientRect().top + window.scrollY - props.offset
    window.scrollTo({ top, behavior })
  } else {
    const box = container as HTMLElement
    const top = el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - props.offset
    box.scrollTo({ top, behavior })
  }
  activeHref.value = href
  emit('change', href)
}

const onKeydown = (event: KeyboardEvent, href: string) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    scrollTo(href)
  }
}

onMounted(() => {
  const container = resolveContainer()
  container.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
  update()
})

onBeforeUnmount(() => {
  const container = resolveContainer()
  container.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
})

const classes = computed(() => join(b(), is('line', props.line), is('affixed', affixed.value)))

const style = computed(() =>
  props.affix && affixed.value
    ? { position: 'sticky' as const, top: `${props.affixOffset}px` }
    : {},
)

const isActive = (href: string) => activeHref.value === href

defineExpose({ scrollTo, update, activeHref })
</script>

<template>
  <nav ref="rootRef" :class="classes" :style="style" :aria-label="locale.anchorLabel">
    <ul :class="e('list')">
      <li v-for="item in items" :key="item.href" :class="e('item')">
        <a
          :class="join(e('link'), is('active', isActive(item.href)))"
          :href="`#${item.href}`"
          tabindex="0"
          @click.prevent="scrollTo(item.href)"
          @keydown="onKeydown($event, item.href)"
        >
          <span :class="e('dot')" aria-hidden="true" />
          {{ item.title }}
        </a>
        <ul v-if="item.children?.length" :class="e('sub')">
          <li v-for="child in item.children" :key="child.href">
            <a
              :class="join(e('link'), e('link--sub'), is('active', isActive(child.href)))"
              :href="`#${child.href}`"
              tabindex="0"
              @click.prevent="scrollTo(child.href)"
              @keydown="onKeydown($event, child.href)"
            >
              {{ child.title }}
            </a>
          </li>
        </ul>
      </li>
    </ul>
  </nav>
</template>

<style>
.cgx-anchor {
  position: relative;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-sm);
}

.cgx-anchor__list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.cgx-anchor.cgx-is-line .cgx-anchor__list {
  border-left: 1px solid var(--cgx-color-border);
}

.cgx-anchor__link {
  position: relative;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 0 5px 12px;
  color: var(--cgx-color-text-3);
  text-decoration: none;
  line-height: 1.5;
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-anchor__link:hover {
  color: var(--cgx-color-text);
}

.cgx-anchor__link.cgx-is-active {
  color: var(--cgx-color-primary);
  font-weight: 600;
}

.cgx-anchor__link:focus-visible {
  outline: none;
  box-shadow: inset 0 0 0 2px var(--cgx-color-primary-soft);
  border-radius: var(--cgx-radius-sm);
}

.cgx-anchor__dot {
  position: absolute;
  left: -3px;
  width: 5px;
  height: 5px;
  background: var(--cgx-color-border-strong);
  border-radius: 50%;
  transition: background-color var(--cgx-duration) var(--cgx-ease),
    transform var(--cgx-duration) var(--cgx-ease-out);
}

.cgx-anchor__link.cgx-is-active .cgx-anchor__dot {
  background: var(--cgx-color-primary);
  transform: scale(1.5);
}

.cgx-anchor__sub {
  list-style: none;
  margin: 0;
  padding: 0 0 0 10px;
}

.cgx-anchor__link--sub {
  padding-left: 18px;
  font-size: var(--cgx-font-size-xs);
}

.cgx-anchor__link--sub .cgx-anchor__dot {
  display: none;
}

.cgx-anchor.cgx-is-affixed {
  padding: var(--cgx-space-2);
  background: color-mix(in srgb, var(--cgx-color-surface) 88%, transparent);
  border-radius: var(--cgx-radius-md);
  box-shadow: var(--cgx-shadow-sm);
  backdrop-filter: blur(8px);
  z-index: 10;
}
</style>
