<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'

defineOptions({ name: 'CgxHighlight' })

const props = withDefaults(
  defineProps<{
    text?: string
    /** 一个或多个关键词 */
    keyword?: string | string[]
    caseSensitive?: boolean
    /** 高亮用的标签，默认 mark */
    tag?: string
    type?: 'default' | 'primary' | 'success' | 'warning' | 'danger'
  }>(),
  { caseSensitive: false, tag: 'mark', type: 'default' },
)

const { b, m, join } = useNamespace('highlight')

/** 转义正则元字符，关键词里带 . * ( 也不会炸 */
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

interface Segment {
  text: string
  hit: boolean
}

const segments = computed<Segment[]>(() => {
  const text = props.text ?? ''
  const raw = Array.isArray(props.keyword) ? props.keyword : [props.keyword ?? '']
  const keywords = raw.map((k) => (k ?? '').trim()).filter(Boolean)

  if (!text || !keywords.length) return [{ text, hit: false }]

  // 长词优先，避免短词把长词切碎
  const pattern = [...keywords]
    .sort((a, b) => b.length - a.length)
    .map(escapeRe)
    .join('|')

  const re = new RegExp(`(${pattern})`, props.caseSensitive ? 'g' : 'gi')
  const out: Segment[] = []
  let last = 0

  for (const match of text.matchAll(re)) {
    const index = match.index ?? 0
    if (index > last) out.push({ text: text.slice(last, index), hit: false })
    out.push({ text: match[0], hit: true })
    last = index + match[0].length
  }
  if (last < text.length) out.push({ text: text.slice(last), hit: false })

  return out.length ? out : [{ text, hit: false }]
})

const classes = computed(() => join(b(), m(props.type)))
</script>

<template>
  <span :class="classes">
    <template v-for="(seg, index) in segments" :key="index">
      <component :is="tag" v-if="seg.hit" :class="b('mark')">{{ seg.text }}</component>
      <template v-else>{{ seg.text }}</template>
    </template>
  </span>
</template>

<style>
.cgx-highlight__mark {
  padding: 0 2px;
  color: inherit;
  background: color-mix(in srgb, var(--cgx-color-accent) 42%, transparent);
  border-radius: 2px;
  /* 保持原文字基线，不撑高行距 */
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
}

.cgx-highlight--primary .cgx-highlight__mark {
  color: var(--cgx-color-primary);
  background: var(--cgx-color-primary-soft);
}

.cgx-highlight--success .cgx-highlight__mark {
  color: var(--cgx-color-success);
  background: color-mix(in srgb, var(--cgx-color-success) 16%, transparent);
}

.cgx-highlight--warning .cgx-highlight__mark {
  color: var(--cgx-color-warning);
  background: color-mix(in srgb, var(--cgx-color-warning) 20%, transparent);
}

.cgx-highlight--danger .cgx-highlight__mark {
  color: var(--cgx-color-danger);
  background: var(--cgx-color-danger-soft);
}
</style>
