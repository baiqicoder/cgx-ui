/**
 * 从 src/components 下的 .vue 源码里提取组件 API（props / events / slots / exposed），
 * 生成 playground/docs/api.generated.ts，供文档站渲染「属性 / 事件 / 插槽 / 方法」表格。
 *
 * 用法：npm run gen:api
 *
 * 说明：纯正则 + 括号配对，不依赖 TS 编译器；只解析 <script setup> 里的
 * defineOptions / defineProps / withDefaults / defineEmits / defineExpose 和模板里的 <slot>。
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs'
import { join, dirname, basename } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const compRoot = join(root, 'src/components')
const outFile = join(root, 'playground/docs/api.generated.ts')

/* ---------------- 基础工具 ---------------- */

/** 从 src[start] === '{' 开始找到配对的 '}' 下标 */
function matchBrace(src, start) {
  let depth = 0
  let quote = null
  for (let i = start; i < src.length; i++) {
    const c = src[i]
    if (quote) {
      if (c === quote && src[i - 1] !== '\\') quote = null
      continue
    }
    if (c === '"' || c === "'" || c === '`') {
      quote = c
      continue
    }
    if (c === '{') depth++
    else if (c === '}') {
      depth--
      if (depth === 0) return i
    }
  }
  return -1
}

/** 按顶层分隔符切分（忽略字符串与嵌套括号内部的分隔符） */
function splitTopLevel(src, seps) {
  const out = []
  let cur = ''
  let depth = 0
  let quote = null
  for (let i = 0; i < src.length; i++) {
    const c = src[i]
    if (quote) {
      cur += c
      if (c === quote && src[i - 1] !== '\\') quote = null
      continue
    }
    if (c === '"' || c === "'" || c === '`') {
      quote = c
      cur += c
      continue
    }
    if (c === '{' || c === '[' || c === '(' || c === '<') {
      depth++
      cur += c
      continue
    }
    if (c === '}' || c === ']' || c === ')' || (c === '>' && src[i - 1] !== '=')) {
      depth--
      cur += c
      continue
    }
    if (depth <= 0 && seps.includes(c)) {
      out.push(cur)
      cur = ''
      continue
    }
    cur += c
  }
  out.push(cur)
  return out.map((s) => s.trim()).filter(Boolean)
}

/** 注释 → 占位符，避免注释里的换行 / 分隔符干扰切分 */
function stashComments(src) {
  const docs = []
  const text = src
    .replace(/\/\*\*([\s\S]*?)\*\//g, (_, inner) => {
      docs.push(inner)
      return `\u0001D${docs.length - 1}\u0001`
    })
    .replace(/\/\*([\s\S]*?)\*\//g, (_, inner) => {
      docs.push(inner)
      return `\u0001D${docs.length - 1}\u0001`
    })
  return { text, docs }
}

function cleanComment(raw) {
  return raw
    .split('\n')
    .map((l) => l.replace(/^\s*\*\s?/, '').trim())
    .filter((l) => l && !l.startsWith('@'))
    .join(' ')
    .trim()
}

function tidyType(raw) {
  return raw
    .replace(/\s+/g, ' ')
    .replace(/,\s*}/g, ' }')
    .replace(/\s*,\s*/g, ', ')
    .trim()
}

/* ---------------- 解析 ---------------- */

function parseProps(src) {
  const props = []
  const defaults = parseDefaults(src)

  // 1) 内联类型字面量：defineProps<{ ... }>()
  let m = /defineProps\s*<\s*\{/.exec(src)
  let body = ''
  if (m) {
    const braceStart = src.indexOf('{', m.index + m[0].length - 1)
    const end = matchBrace(src, braceStart)
    if (end > 0) body = src.slice(braceStart + 1, end)
  } else {
    // 2) 引用了具名类型：defineProps<Props>() + interface Props { ... }
    m = /defineProps\s*<\s*([A-Za-z_$][\w$]*)\s*>/.exec(src)
    if (m) {
      const name = m[1]
      const iface = new RegExp(`(?:interface|type)\\s+${name}\\s*=?\\s*\\{`).exec(src)
      if (iface) {
        const braceStart = src.indexOf('{', iface.index + iface[0].length - 1)
        const end = matchBrace(src, braceStart)
        if (end > 0) body = src.slice(braceStart + 1, end)
      }
    }
  }
  if (!body) return props

  const { text, docs } = stashComments(body)
  for (const part of splitTopLevel(text, [';', '\n'])) {
    const docRefs = [...part.matchAll(/\u0001D(\d+)\u0001/g)].map((x) => cleanComment(docs[Number(x[1])] ?? ''))
    const desc = docRefs.filter(Boolean).join(' ')
    const clean = part.replace(/\u0001D\d+\u0001/g, '').trim()
    const mm = /^([A-Za-z_$][\w$]*|'[^']+'|"[^"]+")\s*(\?)?\s*:\s*([\s\S]+)$/.exec(clean)
    if (!mm) continue
    const name = mm[1].replace(/['"]/g, '')
    props.push({
      name,
      type: tidyType(mm[3]),
      required: !mm[2],
      default: defaults[name] ?? '',
      description: desc,
    })
  }
  return props
}

/** withDefaults(defineProps<...>(), { a: 1, b: () => [] }) 的第二个参数 */
function parseDefaults(src) {
  const out = {}
  const idx = src.indexOf('withDefaults(')
  if (idx < 0) return out
  let i = idx + 'withDefaults('.length
  let depth = 0
  let quote = null
  let secondArgStart = -1
  for (; i < src.length; i++) {
    const c = src[i]
    if (quote) {
      if (c === quote && src[i - 1] !== '\\') quote = null
      continue
    }
    if (c === '"' || c === "'" || c === '`') {
      quote = c
      continue
    }
    if (c === '{' || c === '[' || c === '(' || c === '<') depth++
    else if (c === '}' || c === ']' || c === ')' || (c === '>' && src[i - 1] !== '=')) depth--
    else if (c === ',' && depth === 0) {
      secondArgStart = i + 1
      break
    }
  }
  if (secondArgStart < 0) return out
  const braceStart = src.indexOf('{', secondArgStart)
  if (braceStart < 0) return out
  const end = matchBrace(src, braceStart)
  if (end < 0) return out
  const body = src.slice(braceStart + 1, end)
  for (const part of splitTopLevel(body, [',', '\n'])) {
    const mm = /^([A-Za-z_$][\w$]*|'[^']+')\s*:\s*([\s\S]+)$/.exec(part.trim())
    if (!mm) continue
    out[mm[1].replace(/['"]/g, '')] = tidyType(mm[2])
  }
  return out
}

function parseEmits(src) {
  const emits = []
  const m = /defineEmits\s*<\s*\{/.exec(src)
  let body = ''
  if (m) {
    const braceStart = src.indexOf('{', m.index + m[0].length - 1)
    const end = matchBrace(src, braceStart)
    if (end > 0) body = src.slice(braceStart + 1, end)
  } else {
    const arr = /defineEmits\s*\(\s*\[([\s\S]*?)\]\s*\)/.exec(src)
    if (arr) {
      for (const q of arr[1].matchAll(/['"]([^'"]+)['"]/g)) emits.push({ name: q[1], params: '' })
      return emits
    }
  }
  if (!body) return emits
  const { text, docs } = stashComments(body)
  for (const part of splitTopLevel(text, [';', '\n'])) {
    const docRefs = [...part.matchAll(/\u0001D(\d+)\u0001/g)].map((x) => cleanComment(docs[Number(x[1])] ?? ''))
    const desc = docRefs.filter(Boolean).join(' ')
    const clean = part.replace(/\u0001D\d+\u0001/g, '').trim()
    if (!clean) continue

    // 函数签名形式：(e: 'change', value: string): void
    const paren = /^\(\s*e\s*:\s*['"]([^'"]+)['"]\s*(?:,([\s\S]*))?\)/.exec(clean)
    if (paren) {
      const params = (paren[2] ?? '')
        .replace(/\)\s*:[\s\S]*$/, '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => s.replace(/\s*\?$/, '?'))
        .join(', ')
      emits.push({ name: paren[1], params, description: desc })
      continue
    }
    // 对象形式：'update:modelValue': [value: string]
    const obj = /^['"]?([\w:.-]+)['"]?\s*:\s*\[([\s\S]*)\]$/.exec(clean)
    if (obj) {
      emits.push({ name: obj[1], params: tidyType(obj[2]), description: desc })
    }
  }
  return emits
}

function parseExpose(src) {
  const m = /defineExpose\s*\(\s*\{/.exec(src)
  if (!m) return []
  const braceStart = src.indexOf('{', m.index + m[0].length - 1)
  const end = matchBrace(src, braceStart)
  if (end < 0) return []
  const body = src.slice(braceStart + 1, end)
  const names = []
  for (const part of splitTopLevel(body, [',', '\n'])) {
    const mm = /^([A-Za-z_$][\w$]*)\s*(?::|$)/.exec(part.trim())
    if (mm && !names.includes(mm[1])) names.push(mm[1])
  }
  return names
}

function parseSlots(src) {
  const tpl = /<template>([\s\S]*)<\/template>\s*$/.exec(src)
  const scope = tpl ? tpl[1] : src
  const names = []
  for (const m of scope.matchAll(/<slot\b([^>]*)>/g)) {
    const attr = m[1]
    if (/\bname\s*=\s*["'][^"']*["']/.test(attr) === false) {
      if (!names.includes('default')) names.push('default')
      continue
    }
    const nm = /\bname\s*=\s*["']([^"']+)["']/.exec(attr)
    if (nm && !names.includes(nm[1])) names.push(nm[1])
  }
  return names
}

/* ---------------- 遍历 ---------------- */

const toKebab = (s) => s.replace(/^Cgx/, '').replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()

const result = {}
const files = []
for (const dir of readdirSync(compRoot)) {
  const abs = join(compRoot, dir)
  if (!statSync(abs).isDirectory()) continue
  for (const f of readdirSync(abs)) {
    if (f.endsWith('.vue')) files.push(join(dir, f))
  }
}

for (const rel of files) {
  const src = readFileSync(join(compRoot, rel), 'utf8')
  const nameM = /defineOptions\s*\(\s*\{[\s\S]*?name\s*:\s*['"]([^'"]+)['"]/.exec(src)
  const name = nameM ? nameM[1] : `Cgx${basename(rel, '.vue')}`
  const id = toKebab(name)
  const props = parseProps(src)
  const events = parseEmits(src)
  const slots = parseSlots(src).map((n) => ({ name: n }))
  const methods = parseExpose(src)
  if (!props.length && !events.length && !slots.length && !methods.length) continue
  result[id] = {
    name,
    file: `src/components/${rel.replace(/\\/g, '/')}`,
    props,
    events,
    slots,
    methods,
  }
}

const json = JSON.stringify(result, null, 2)
const banner = `/* eslint-disable */
/**
 * 本文件由 scripts/gen-api.mjs 自动生成，请勿手改。
 * 重新生成：npm run gen:api
 */
export interface ApiProp {
  name: string
  type: string
  required: boolean
  default: string
  description: string
}
export interface ApiEvent {
  name: string
  params: string
  description: string
}
export interface ApiSlot {
  name: string
}
export interface ComponentApi {
  name: string
  file: string
  props: ApiProp[]
  events: ApiEvent[]
  slots: ApiSlot[]
  methods: string[]
}
export const API: Record<string, ComponentApi> = ${json}
`
mkdirSync(dirname(outFile), { recursive: true })
writeFileSync(outFile, banner, 'utf8')
console.log(`[gen-api] ${Object.keys(result).length} 个组件 → playground/docs/api.generated.ts`)
