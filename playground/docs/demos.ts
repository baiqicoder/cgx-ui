import { defineAsyncComponent, type Component } from 'vue'

/**
 * 示例自动注册：playground/docs/demos/<组件 id>/<顺序>-<名字>.vue
 * 文件开头的两个 HTML 注释分别作为示例标题与说明：
 *   <!-- 基础用法 -->
 *   <!-- 不同类型的按钮放在一起，一眼看出层级。 -->
 * 加示例只要新建一个 .vue 文件，不用改任何注册代码。
 */
export interface DemoItem {
  slug: string
  title: string
  desc: string
  comp: Component
  code: string
}

const loaders = import.meta.glob('./demos/*/*.vue') as Record<string, () => Promise<unknown>>
const sources = import.meta.glob('./demos/*/*.vue', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

function readMeta(raw: string) {
  const idx = raw.search(/<(script|template)/)
  const head = idx < 0 ? raw : raw.slice(0, idx)
  const comments = [...head.matchAll(/<!--([\s\S]*?)-->/g)].map((m) => m[1].trim())
  return { title: comments[0] ?? '', desc: comments[1] ?? '' }
}

const buckets: Record<string, { order: number; item: DemoItem }[]> = {}

for (const [path, raw] of Object.entries(sources)) {
  const m = /^\.\/demos\/([^/]+)\/([^/]+)\.vue$/.exec(path)
  if (!m) continue
  const [, id, file] = m
  const loader = loaders[path]
  if (!loader) continue
  const slug = file.replace(/^\d+[-_]/, '')
  const meta = readMeta(raw)
  buckets[id] ??= []
  buckets[id].push({
    order: Number(/^(\d+)/.exec(file)?.[1] ?? 999),
    item: {
      slug,
      title: meta.title || slug,
      desc: meta.desc,
      comp: defineAsyncComponent(loader as () => Promise<Component>),
      code: raw.trim(),
    },
  })
}

export const DEMOS: Record<string, DemoItem[]> = {}
for (const [id, list] of Object.entries(buckets)) {
  DEMOS[id] = list.sort((a, b) => a.order - b.order).map((x) => x.item)
}

export function demosOf(id: string): DemoItem[] {
  return DEMOS[id] ?? []
}

/** 有示例的组件数量，首页用来显示覆盖率 */
export const demoCount = Object.keys(DEMOS).length
