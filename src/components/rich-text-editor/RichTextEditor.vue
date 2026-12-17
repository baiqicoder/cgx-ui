<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useMergedDisabled, useMergedSize } from '../config-provider/context'
import { zhCN } from '../config-provider/locales'
import { addUnit } from '../../utils'
import { hexToHsv, hsvToHex, isLightColor } from '../color-picker/color-utils'
import { DEFAULT_TOOLS, TOOL_DEFS } from './types'
import { useLocale } from '../../composables/use-locale'
import type { RichTextMediaKind, RichTextTool } from './types'
import {
  CODE_ATTR,
  IGNORE_ATTR,
  closestCodeWidget,
  closeCodeLangMenu,
  codeOf,
  createCodeWidget,
  isCodeInput,
  isCodeWidget,
  renderCodeWidget,
  serializeCodeWidget,
  setCodeWidgetLabels,
} from './code-widget'

defineOptions({ name: 'CgxRichTextEditor' })

const props = withDefaults(
  defineProps<{
    /** HTML 字符串 */
    modelValue?: string
    placeholder?: string
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    readonly?: boolean
    /** 编辑区最小高度，数字按 px 处理 */
    minHeight?: number | string
    /** 编辑区最大高度，超出内部滚动 */
    maxHeight?: number | string
    /** 工具栏按钮列表，false 表示不显示工具栏 */
    toolbar?: RichTextTool[] | false
    /** 显示右下角字数统计 */
    showCount?: boolean
    /** 纯文本字数上限，超出时回退这次输入 */
    maxlength?: number
    /** 粘贴时只保留纯文本（默认会清掉样式 / 脚本后保留结构） */
    pasteAsPlainText?: boolean
    status?: 'default' | 'error'
    /** 媒体上传处理：返回可访问的 URL；不传时把文件读成 dataURL 内嵌 */
    upload?: (file: File, kind: RichTextMediaKind) => Promise<string> | string
    /** 图片 / 视频 / 音频文件选择器的 accept */
    imageAccept?: string
    videoAccept?: string
    audioAccept?: string
  }>(),
  {
    modelValue: '',
    placeholder: '',
    minHeight: 160,
    // 类型里带 Boolean，不给默认值 Vue 会把未传的 prop 强转成 false，工具栏就没了
    toolbar: () => DEFAULT_TOOLS,
    showCount: false,
    pasteAsPlainText: false,
    status: 'default',
    imageAccept: 'image/*',
    videoAccept: 'video/*',
    audioAccept: 'audio/*',
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'change', value: string): void
  (e: 'focus', event: FocusEvent): void
  (e: 'blur', event: FocusEvent): void
  /** 超出 maxlength 被拦下 */
  (e: 'limit', max: number): void
  /** 媒体上传失败 */
  (e: 'upload-error', payload: { file: File; kind: RichTextMediaKind; error: unknown }): void
}>()

const { b, e, m, is, join } = useNamespace('rich-text-editor')
const { locale, t } = useLocale()
/** 工具栏 / 表格菜单标题：文案包优先，缺了回落到 TOOL_DEFS 里的中文 */
const rtLabel = (key: string, fallback = '') => locale.value.richTextTools[key] ?? fallback
const toolLabel = (tool: keyof typeof TOOL_DEFS) => rtLabel(tool, TOOL_DEFS[tool].label)
/** 媒体名称（图片 / 视频 / 音频） */
const mediaLabel = (kind: RichTextMediaKind) => locale.value.richTextMedia[kind] ?? kind
/** 代码块挂件的标题也跟着语言走 */
watch(
  locale,
  (L) =>
    setCodeWidgetLabels({
      lang: L.codeLang,
      copy: L.codeCopy,
      copied: L.codeCopied,
      remove: L.codeRemove,
      content: L.codeContent,
      plainText: L.plainText,
    }),
  { immediate: true },
)

const rootRef = ref<HTMLElement | null>(null)
const bodyRef = ref<HTMLElement | null>(null)
const editorRef = ref<HTMLElement | null>(null)
const linkInputRef = ref<HTMLInputElement | null>(null)
const fileInputRef = ref<HTMLInputElement | null>(null)

const focused = ref(false)
const empty = ref(true)
const count = ref(0)
/** 当前选区所在位置的激活态按钮 */
const active = ref<string[]>([])
/** 链接输入条 */
const linkOpen = ref(false)
const linkUrl = ref('')
/** 正在上传的媒体类型（上传中工具栏按钮置灰） */
const uploading = ref<RichTextMediaKind | null>(null)
/** 当前展开的工具栏浮层（一次只开一个） */
type RichTextPopover = 'table' | 'color' | 'line-height'
const pop = ref<RichTextPopover | ''>('')
const TABLE_GRID = 6
const tableHover = ref<{ rows: number; cols: number } | null>(null)
/** 浮层用 fixed 定位（root 有 overflow: hidden，绝对定位会被裁掉） */
const popStyle = ref<Record<string, string>>({})
const gridCells = Array.from({ length: TABLE_GRID * TABLE_GRID }, (_, i) => ({
  index: i,
  rows: Math.floor(i / TABLE_GRID) + 1,
  cols: (i % TABLE_GRID) + 1,
}))
/** 光标处实际的字体颜色 / 行高（激活态与色带用） */
const activeColor = ref('')
const activeLineHeight = ref('')
/** 颜色浮层：预设色板 / 自选取色两屏 */
const colorView = ref<'preset' | 'custom'>('preset')
/** 自选取色：HSV（色相 0-360，饱和 / 明度 0-1） */
const pickHue = ref(0)
const pickSat = ref(0.78)
const pickVal = ref(0.88)
const customHex = ref('#e03131')
/** 正在拖的 SV 面板（window 上监听的 move / up 靠它算坐标） */
let svEl: HTMLElement | null = null
/** 表格浮动操作条：贴在当前表格右上角 */
const tableActions = ref({ visible: false, top: 0, left: 0 })

/** 预设字体颜色 */
const COLORS = [
  '#1f2328',
  '#57606a',
  '#8c959f',
  '#e03131',
  '#f76707',
  '#f08c00',
  '#2f9e44',
  '#0ca678',
  '#1971c2',
  '#4c6ef5',
  '#7048e8',
  '#d6336c',
]

/** 行高预设（基准就是 1 倍行高：编辑器默认 line-height 也是 1） */
const LINE_HEIGHTS = [1, 1.2, 1.5, 1.75, 2, 2.5]

/** 上一次同步出去的 HTML，用来判断是否需要 emit / 回退 */
let lastHtml = ''

const size = useMergedSize(() => props.size)
const disabled = useMergedDisabled(() => props.disabled)
const editable = computed(() => !disabled.value && !props.readonly)

const tools = computed<RichTextTool[]>(() =>
  props.toolbar === false ? [] : (props.toolbar ?? DEFAULT_TOOLS),
)

/** 工具栏按钮是否高亮：激活态或它自己的浮层正开着 */
const isToolActive = (tool: Exclude<RichTextTool, '|'>) =>
  active.value.includes(tool) ||
  (tool === 'table' && pop.value === 'table') ||
  (tool === 'color' && pop.value === 'color') ||
  (tool === 'line-height' && pop.value === 'line-height')

const classes = computed(() =>
  join(
    b(),
    m(size.value),
    m(`status-${props.status}`),
    is('focused', focused.value),
    is('disabled', disabled.value),
    is('readonly', props.readonly),
  ),
)

const bodyStyle = computed(() => ({
  minHeight: addUnit(props.minHeight),
  maxHeight: props.maxHeight === undefined ? undefined : addUnit(props.maxHeight),
}))

const countText = computed(() =>
  props.maxlength ? `${count.value} / ${props.maxlength}` : String(count.value),
)
const overLimit = computed(() => !!props.maxlength && count.value > props.maxlength)

/* ---------------- 内容同步 ---------------- */

const textOf = (el: HTMLElement | null) => {
  if (!el) return ''
  let out = ''
  const walk = (node: Node) => {
    if (node.nodeType === 3) {
      out += node.nodeValue ?? ''
      return
    }
    if (node.nodeType !== 1) return
    const h = node as HTMLElement
    // 代码控件里生成的行号 / 高亮层不算字数（真值在隐藏的 <code> 里，会算进去）
    if (h.getAttribute(IGNORE_ATTR) === '1' || h.tagName === 'TEXTAREA') return
    for (const child of Array.from(h.childNodes)) walk(child)
  }
  walk(el)
  return out.replace(/\u200b/g, '')
}

const updateMeta = () => {
  const el = editorRef.value
  if (!el) return
  count.value = textOf(el).length
  empty.value =
    count.value === 0 && !el.querySelector('img, hr, table, video, audio, iframe, pre[data-rte-code]')
}

const sync = () => {
  const el = editorRef.value
  if (!el) return
  updateMeta()
  const html = serialize()
  if (html === lastHtml) return
  lastHtml = html
  emit('update:modelValue', html)
  emit('change', html)
}

/** 导出 HTML：代码控件还原成干净的 <pre><code>…</code></pre> */
const serialize = () => {
  const el = editorRef.value
  if (!el) return ''
  const clone = el.cloneNode(true) as HTMLElement
  clone.querySelectorAll(`pre[${CODE_ATTR}]`).forEach((pre) => {
    pre.replaceWith(serializeCodeWidget(pre as HTMLElement))
  })
  return clone.innerHTML
}

/** 表头里只能有一行：多出来的行（以前加行加进了 thead）搬到 tbody，th 换成 td */
const normalizeTables = (scope: HTMLElement) => {
  scope.querySelectorAll('table').forEach((table) => {
    const thead = (table as HTMLTableElement).tHead
    if (!thead || thead.rows.length <= 1) return
    const extra = Array.from(thead.rows).slice(1)
    let tbody = (table as HTMLTableElement).tBodies[0]
    if (!tbody) {
      tbody = document.createElement('tbody')
      table.appendChild(tbody)
    }
    extra.forEach((tr, i) => {
      Array.from(tr.cells).forEach((cell) => {
        if (cell.tagName !== 'TH') return
        const td = document.createElement('td')
        while (cell.firstChild) td.appendChild(cell.firstChild)
        cell.replaceWith(td)
      })
      tbody.insertBefore(tr, tbody.children[i] ?? null)
    })
  })
}

/** 把普通 <pre> 升级成代码控件（模型值 / 粘贴进来的老格式都走这里） */
const upgradeCodeBlocks = (scope: HTMLElement) => {
  const pres = Array.from(scope.querySelectorAll('pre')).filter(
    (pre) => !isCodeWidget(pre) && !pre.closest(`[${CODE_ATTR}]`),
  )
  for (const pre of pres) {
    // 老的 <pre>a<br>b</pre> 也认：<br> 当换行
    const clone = pre.cloneNode(true) as HTMLElement
    clone.querySelectorAll('br').forEach((br) => br.replaceWith('\n'))
    const code = (clone.textContent ?? '').replace(/\u200b/g, '').replace(/\n$/, '')
    const widget = createCodeWidget(b(), code, pre.getAttribute('data-lang') ?? undefined)
    pre.replaceWith(widget)
    // 挂进文档后再量一次高度（创建时还不在布局里）
    renderCodeWidget(widget, b())
  }
}

const setHtml = (html: string) => {
  const el = editorRef.value
  if (!el) return
  el.innerHTML = html
  normalizeTables(el)
  upgradeCodeBlocks(el)
  lastHtml = serialize()
  updateMeta()
  resetHistory()
}

watch(
  () => props.modelValue,
  (v) => {
    const next = v ?? ''
    const el = editorRef.value
    if (!el || next === serialize()) return
    setHtml(next)
  },
)

/* ---------------- 选区工具 ---------------- */

const currentRange = (): Range | null => {
  const el = editorRef.value
  const sel = window.getSelection()
  if (!el || !sel || !sel.rangeCount) return null
  const range = sel.getRangeAt(0)
  return el.contains(range.commonAncestorContainer) ? range : null
}

/** 把光标放到编辑区末尾（编辑器没聚焦 / 选区不在编辑器里时用） */
const placeCaretAtEnd = () => {
  const el = editorRef.value
  const sel = window.getSelection()
  if (!el || !sel) return
  const range = document.createRange()
  range.selectNodeContents(el)
  range.collapse(false)
  sel.removeAllRanges()
  sel.addRange(range)
}

const ensureSelection = () => {
  const el = editorRef.value
  if (!el) return
  if (!currentRange()) {
    el.focus()
    placeCaretAtEnd()
  }
}

/** 打开浮层时记下的选区：点浮层里的输入框后 DOM 选区不在编辑区了，靠它找回来 */
let popRange: Range | null = null

const restorePopRange = (): Range | null => {
  const el = editorRef.value
  if (!popRange || !el || !el.contains(popRange.commonAncestorContainer)) return null
  el.focus()
  const sel = window.getSelection()
  sel?.removeAllRanges()
  sel?.addRange(popRange)
  return currentRange()
}

/** 浮层操作取选区：先用编辑区里现有的选区，丢了就用打开浮层时记下的那份，都没才兜底到末尾 */
const popSelection = (): Range | null => {
  const existing = currentRange() ?? restorePopRange()
  if (existing) return existing
  ensureSelection()
  return currentRange()
}

const closestBlock = (node: Node | null): HTMLElement | null => {
  const el = editorRef.value
  let cur: Node | null = node
  while (cur && cur !== el) {
    if (cur.nodeType === 1) {
      const tag = (cur as HTMLElement).tagName
      if (/^(H1|H2|H3|BLOCKQUOTE|PRE|P|DIV)$/.test(tag)) return cur as HTMLElement
    }
    cur = cur.parentNode
  }
  return null
}

/** 光标所在的表格单元格 */
const closestCell = (node: Node | null): HTMLTableCellElement | null => {
  const el = editorRef.value
  let cur: Node | null = node
  while (cur && cur !== el) {
    if (cur.nodeType === 1 && /^(TD|TH)$/.test((cur as HTMLElement).tagName)) {
      return cur as HTMLTableCellElement
    }
    cur = cur.parentNode
  }
  return null
}

/* ---------------- 命令执行 ---------------- */

const exec = (cmd: string, value?: string) => {
  if (!editable.value) return
  ensureSelection()
  document.execCommand(cmd, false, value)
  sync()
}

/* ---------------- 块级格式 ----------------
 * 不用 execCommand('formatBlock')：在已有标题里再点标题会套出 <h1><h1>…</h1></h1>，
 * 字号一层层乘下去越变越大。这里直接改 DOM 标签，保证不嵌套。 */

const BLOCK_TAGS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'div', 'blockquote', 'pre', 'li']

const isBlockTag = (el: Element) => BLOCK_TAGS.includes(el.tagName.toLowerCase())

/** 范围内所有「叶子块」：块级元素，且内部不再有块级子元素 */
const collectLeafBlocks = (scope: HTMLElement): HTMLElement[] => {
  const out: HTMLElement[] = []
  const walk = (node: HTMLElement) => {
    for (const child of Array.from(node.children)) {
      const childEl = child as HTMLElement
      // 代码控件是原子块：换标签 / 调行高都不能碰它
      if (isCodeWidget(childEl)) continue
      if (isBlockTag(childEl) && !Array.from(childEl.children).some(isBlockTag)) {
        out.push(childEl)
        continue
      }
      walk(childEl)
    }
  }
  walk(scope)
  return out
}

/** (container, offset) → 距编辑器开头的字符数，改完 DOM 再按它恢复选区 */
const textIndexAt = (root: HTMLElement, container: Node, offset: number) => {
  const r = document.createRange()
  r.selectNodeContents(root)
  r.setEnd(container, offset)
  return r.toString().length
}

const restoreByTextIndex = (root: HTMLElement, start: number, end: number) => {
  const sel = window.getSelection()
  if (!sel) return
  const locate = (index: number): { node: Node; offset: number } => {
    let remain = index
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    let last: Text | null = null
    while (walker.nextNode()) {
      const t = walker.currentNode as Text
      if (remain <= t.length) return { node: t, offset: remain }
      remain -= t.length
      last = t
    }
    return last
      ? { node: last, offset: last.length }
      : { node: root, offset: root.childNodes.length }
  }
  const range = document.createRange()
  const s = locate(start)
  const e = locate(end)
  range.setStart(s.node, s.offset)
  range.setEnd(e.node, e.offset)
  sel.removeAllRanges()
  sel.addRange(range)
}

/** 换标签：只保留 style（对齐），子节点整体搬过去，不产生嵌套 */
const retagBlock = (leaf: HTMLElement, tag: string): HTMLElement => {
  const next = document.createElement(tag)
  const style = leaf.getAttribute('style')
  if (style) next.setAttribute('style', style)
  while (leaf.firstChild) next.appendChild(leaf.firstChild)
  return next
}

/** 叶子块换标签；列表项换标签时从列表里拆出来，列表空了就删掉 */
const replaceLeaf = (
  leaf: HTMLElement,
  tag: string,
  listAnchor: Map<Element, Element>,
): HTMLElement => {
  const next = retagBlock(leaf, tag)
  const parent = leaf.parentElement
  if (leaf.tagName === 'LI' && parent && /^(UL|OL)$/.test(parent.tagName)) {
    if (!leaf.previousElementSibling) {
      // 列表第一项：新块放到列表前面，保持阅读顺序
      parent.insertAdjacentElement('beforebegin', next)
    } else {
      const anchor = listAnchor.get(parent) ?? parent
      anchor.insertAdjacentElement('afterend', next)
      listAnchor.set(parent, next)
    }
    leaf.remove()
    if (!parent.children.length) parent.remove()
    return next
  }
  leaf.replaceWith(next)
  return next
}

/** 应用块级格式；同一个标签再点一次回到正文（paragraph 永远是正文） */
const applyBlock = (tag: string) => {
  const el = editorRef.value
  if (!el || !editable.value) return
  ensureSelection()
  const sel = window.getSelection()
  if (!sel || !sel.rangeCount) return
  const range = sel.getRangeAt(0)
  const startAt = textIndexAt(el, range.startContainer, range.startOffset)
  const endAt = textIndexAt(el, range.endContainer, range.endOffset)

  const cell = closestCell(range.startContainer)
  const scope: HTMLElement = cell ?? el

  let leaves = collectLeafBlocks(scope)
  if (!leaves.length) {
    // 空编辑器 / 单元格里只有裸文本：先包一层 <p>
    const p = document.createElement('p')
    while (scope.firstChild) p.appendChild(scope.firstChild)
    scope.appendChild(p)
    leaves = [p]
  }

  const picked = range.collapsed
    ? leaves.filter((leaf) => leaf.contains(range.startContainer))
    : leaves.filter((leaf) => range.intersectsNode(leaf))
  const targets = picked.length ? picked : leaves.slice(0, 1)

  const lower = tag.toLowerCase()
  const allSame = targets.every((leaf) => leaf.tagName.toLowerCase() === lower)
  const finalTag = lower !== 'p' && allSame ? 'p' : lower

  const listAnchor = new Map<Element, Element>()
  const replaced = targets.map((leaf) => replaceLeaf(leaf, finalTag, listAnchor))

  // 回到正文时把只剩这一块的引用 / 代码块外壳也拆掉
  if (finalTag === 'p') {
    const wrappers = new Set<HTMLElement>()
    for (const node of replaced) {
      let cur = node.parentElement
      while (cur && cur !== el) {
        if (/^(BLOCKQUOTE|PRE)$/.test(cur.tagName) && cur.children.length === 1) wrappers.add(cur)
        cur = cur.parentElement
      }
    }
    wrappers.forEach((w) => {
      const parent = w.parentElement
      if (!parent) return
      while (w.firstChild) parent.insertBefore(w.firstChild, w)
      w.remove()
    })
  }

  restoreByTextIndex(el, startAt, endAt)
  sync()
}

const toggleBlock = (tag: string) => applyBlock(tag)

const clearFormat = () => {
  if (!editable.value) return
  flushHistory()
  // 一个动作里改了好几处（removeFormat 还会发 input 事件），中间不记步
  historyBatch += 1
  try {
    ensureSelection()
    document.execCommand('removeFormat')
    applyLineHeight(null, false)
    applyBlock('p')
  } finally {
    historyBatch -= 1
  }
  pushHistory()
}

/* ---------------- 内联格式（字体颜色 / 行内代码） ---------------- */

/** 从节点往上找指定标签（限定在编辑区内） */
const closestTag = (node: Node | null, tag: string): HTMLElement | null => {
  const el = editorRef.value
  let cur: Node | null = node
  while (cur && cur !== el) {
    if (cur.nodeType === 1 && (cur as HTMLElement).tagName === tag) return cur as HTMLElement
    cur = cur.parentNode
  }
  return null
}

/** 把元素拆掉，只留子节点 */
const unwrap = (el: HTMLElement) => {
  const parent = el.parentElement
  if (!parent) return
  while (el.firstChild) parent.insertBefore(el.firstChild, el)
  el.remove()
}

/** 选区覆盖到的文本节点；会按选区边界就地拆分，返回的节点都完整落在选区内 */
const selectedTextNodes = (range: Range): Text[] => {
  const root = editorRef.value
  if (!root) return []
  const all: Text[] = []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) all.push(walker.currentNode as Text)
  const out: Text[] = []
  for (const t of all) {
    if (!t.length) continue
    if (range.startContainer !== t && !range.isPointInRange(t, 0)) continue
    if (range.endContainer !== t && !range.isPointInRange(t, t.length)) continue
    const s = range.startContainer === t ? range.startOffset : 0
    const e = range.endContainer === t ? range.endOffset : t.length
    if (e <= s) continue
    let node = t
    if (e < node.length) node.splitText(e)
    if (s > 0) node = node.splitText(s)
    out.push(node)
  }
  return out
}

/** 给一个文本节点上色 / 取消颜色（value 传空串表示恢复默认） */
const styleTextNode = (node: Text, prop: string, value: string) => {
  const root = editorRef.value
  const parent = node.parentElement
  if (!value) {
    let cur: HTMLElement | null = parent
    while (cur && cur !== root) {
      const next = cur.parentElement
      if (cur.style?.getPropertyValue(prop)) {
        cur.style.removeProperty(prop)
        if (!cur.getAttribute('style')) unwrap(cur)
      }
      cur = next
    }
    return
  }
  if (parent && parent.tagName === 'SPAN' && parent.childNodes.length === 1) {
    parent.style.setProperty(prop, value)
    return
  }
  const span = document.createElement('span')
  span.style.setProperty(prop, value)
  node.replaceWith(span)
  span.appendChild(node)
}

const applyColor = (color: string, keepOpen = false) => {
  const el = editorRef.value
  if (!el || !editable.value) return
  flushHistory()
  // 点浮层里的取色器 / hex 输入框时选区会丢，得先把打开浮层时记下的选区找回来
  const range = popSelection()
  if (!range) return
  const sel = window.getSelection()
  if (!keepOpen) pop.value = ''

  if (range.collapsed) {
    if (!color) return
    // 没有选区：插一个零宽占位，后面的输入就直接带上颜色
    // 已经在占位里（拖取色器连续上色）就只改颜色，别叠一层 span
    const holder =
      range.startContainer.nodeType === 1
        ? (range.startContainer as HTMLElement)
        : range.startContainer.parentElement
    if (holder?.tagName === 'SPAN' && holder.textContent === '\u200b') {
      holder.style.color = color
      sync()
      refreshActive()
      scheduleHistory()
      return
    }
    const span = document.createElement('span')
    span.style.color = color
    span.textContent = '\u200b'
    range.insertNode(span)
    const r = document.createRange()
    r.setStart(span.firstChild as Text, 1)
    r.collapse(true)
    sel?.removeAllRanges()
    sel?.addRange(r)
    sync()
    refreshActive()
    scheduleHistory()
    return
  }

  const startAt = textIndexAt(el, range.startContainer, range.startOffset)
  const endAt = textIndexAt(el, range.endContainer, range.endOffset)
  for (const node of selectedTextNodes(range)) styleTextNode(node, 'color', color)
  restoreByTextIndex(el, startAt, endAt)
  sync()
  refreshActive()
  // 拖取色器会连续调很多次：合并成一步（停手 500ms 才落盘）
  scheduleHistory()
}

/* ---------------- 自选颜色 ---------------- */

/** 把颜色归一化成 rgb()，预设色板和当前颜色才能对得上（inline style 拿到的是 rgb） */
const normalizeColor = (input: string): string => {
  if (!input) return ''
  const probe = document.createElement('span')
  probe.style.color = input
  if (!probe.style.color) return ''
  document.body.appendChild(probe)
  const computed = getComputedStyle(probe).color
  probe.remove()
  return computed
}

/** 手输的 hex：支持 #abc / abc / #aabbcc */
const normalizeHex = (input: string): string => {
  const raw = input.trim().replace(/^#/, '')
  if (/^[0-9a-fA-F]{3}$/.test(raw)) return `#${raw.split('').map((c) => c + c).join('')}`
  if (/^[0-9a-fA-F]{6}$/.test(raw)) return `#${raw.toLowerCase()}`
  return ''
}

/** 任意颜色写法 → #rrggbb（走浏览器计算，rgb() / hsl() / 预设色都能转） */
const toHex = (color: string): string => {
  const m = normalizeColor(color).match(/(\d+),\s*(\d+),\s*(\d+)/)
  if (!m) return ''
  return `#${[m[1], m[2], m[3]].map((n) => Number(n).toString(16).padStart(2, '0')).join('')}`
}

/** 取色面板当前颜色（色值换算直接用 ColorPicker 那套工具） */
const pickHex = computed(() => hsvToHex({ h: pickHue.value, s: pickSat.value, v: pickVal.value }))
/** SV 面板底色：白→透明（饱和度）+ 黑→透明（明度），底下的纯色相跟着色相走 */
const svStyle = computed(() => ({
  background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, ${hsvToHex(
    { h: pickHue.value, s: 1, v: 1 },
  )})`,
}))
const svKnobStyle = computed(() => ({
  left: `${pickSat.value * 100}%`,
  top: `${(1 - pickVal.value) * 100}%`,
  background: pickHex.value,
  borderColor: isLightColor(pickHex.value) ? 'rgba(0, 0, 0, 0.45)' : 'rgba(255, 255, 255, 0.85)',
}))

/** 用某个颜色把取色面板同步过去（打开浮层 / hex 输入 / 选预设都会用到） */
const syncPickerFrom = (color: string) => {
  const hex = normalizeHex(color) || toHex(color)
  const hsv = hexToHsv(hex)
  if (!hsv) return
  pickHue.value = hsv.h
  pickSat.value = hsv.s
  pickVal.value = hsv.v
  customHex.value = hex
}

/** hex 输入框里打字时同步取色面板（不回写输入框，免得打断输入） */
const onHexInput = () => {
  const hsv = hexToHsv(normalizeHex(customHex.value))
  if (!hsv) return
  pickHue.value = hsv.h
  pickSat.value = hsv.s
  pickVal.value = hsv.v
}

/** 色相滑条（原生 range，和 CgxColorPicker 一致） */
const onHueInput = (event: Event) => {
  pickHue.value = Number((event.target as HTMLInputElement).value)
  customHex.value = pickHex.value
}

/* SV 面板：按下就跟着指针改饱和度 / 明度，松手上色（浮层不关，方便接着微调） */
const pickAtSv = (box: HTMLElement | null, event: PointerEvent) => {
  if (!box) return
  const rect = box.getBoundingClientRect()
  const ratio = (v: number, total: number) => (total ? Math.min(1, Math.max(0, v / total)) : 0)
  pickSat.value = ratio(event.clientX - rect.left, rect.width)
  pickVal.value = 1 - ratio(event.clientY - rect.top, rect.height)
  customHex.value = pickHex.value
}

const onSvMove = (event: PointerEvent) => pickAtSv(svEl, event)

const onSvUp = () => {
  window.removeEventListener('pointermove', onSvMove)
  window.removeEventListener('pointerup', onSvUp)
  svEl = null
  applyColor(pickHex.value, true)
}

const onSvDown = (event: PointerEvent) => {
  if (event.pointerType === 'mouse' && event.button !== 0) return
  event.preventDefault()
  event.stopPropagation()
  svEl = event.currentTarget as HTMLElement | null
  pickAtSv(svEl, event)
  window.addEventListener('pointermove', onSvMove)
  window.addEventListener('pointerup', onSvUp)
}

/** hex 输入框回车 / 「应用」按钮 */
const applyCustomColor = () => {
  const hex = normalizeHex(customHex.value) || pickHex.value
  if (!hex) return
  syncPickerFrom(hex)
  applyColor(hex)
}

/* ---------------- 行高 ---------------- */

const applyLineHeight = (value: number | null, record = true) => {
  const el = editorRef.value
  if (!el || !editable.value) return
  flushHistory()
  const range = popSelection()
  if (!range) return
  const startAt = textIndexAt(el, range.startContainer, range.startOffset)
  const endAt = textIndexAt(el, range.endContainer, range.endOffset)

  const cell = closestCell(range.startContainer)
  const scope: HTMLElement = cell ?? el
  let leaves = collectLeafBlocks(scope)
  if (!leaves.length) {
    const p = document.createElement('p')
    while (scope.firstChild) p.appendChild(scope.firstChild)
    scope.appendChild(p)
    leaves = [p]
  }
  const picked = range.collapsed
    ? leaves.filter((leaf) => leaf.contains(range.startContainer))
    : leaves.filter((leaf) => range.intersectsNode(leaf))
  const targets = picked.length ? picked : leaves.slice(0, 1)

  for (const leaf of targets) {
    if (value === null) leaf.style.removeProperty('line-height')
    else leaf.style.lineHeight = String(value)
    if (!leaf.getAttribute('style')) leaf.removeAttribute('style')
  }

  pop.value = ''
  restoreByTextIndex(el, startAt, endAt)
  sync()
  refreshActive()
  if (record) pushHistory()
}

/* ---------------- 行内代码 ---------------- */

const toggleInlineCode = () => {
  const el = editorRef.value
  if (!el || !editable.value) return
  flushHistory()
  ensureSelection()
  const range = currentRange()
  const sel = window.getSelection()
  if (!range || !sel) return

  // 代码块里的 <code> 不归行内代码管
  const start = rangeStartNode(range)
  const existing = closestTag(start, 'CODE')
  if (existing && !closestTag(start, 'PRE')) {
    const startAt = textIndexAt(el, range.startContainer, range.startOffset)
    const endAt = textIndexAt(el, range.endContainer, range.endOffset)
    unwrap(existing)
    restoreByTextIndex(el, startAt, endAt)
    sync()
    refreshActive()
    pushHistory()
    return
  }

  if (range.collapsed) {
    const code = document.createElement('code')
    code.textContent = '\u200b'
    range.insertNode(code)
    const r = document.createRange()
    r.setStart(code.firstChild as Text, 1)
    r.collapse(true)
    sel.removeAllRanges()
    sel.addRange(r)
    sync()
    refreshActive()
    pushHistory()
    return
  }

  const startAt = textIndexAt(el, range.startContainer, range.startOffset)
  const endAt = textIndexAt(el, range.endContainer, range.endOffset)
  for (const node of selectedTextNodes(range)) {
    if (closestTag(node, 'CODE')) continue
    const code = document.createElement('code')
    node.replaceWith(code)
    code.appendChild(node)
  }
  restoreByTextIndex(el, startAt, endAt)
  sync()
  refreshActive()
  pushHistory()
}

/* ---------------- 代码块（行号 / 高亮 / 缩进的代码控件） ---------------- */

/** 把光标放到代码块后面（没有段落就补一个） */
const caretAfter = (widget: HTMLElement) => {
  const el = editorRef.value
  const sel = window.getSelection()
  if (!el || !sel) return
  let after = widget.nextElementSibling as HTMLElement | null
  if (!after || isCodeWidget(after)) {
    after = document.createElement('p')
    after.appendChild(document.createElement('br'))
    widget.after(after)
  }
  const range = document.createRange()
  range.setStart(after, 0)
  range.collapse(true)
  el.focus()
  sel.removeAllRanges()
  sel.addRange(range)
}

const focusCodeInput = (widget: HTMLElement, atEnd = true) => {
  const input = widget.querySelector('textarea') as HTMLTextAreaElement | null
  if (!input) return
  input.focus()
  const pos = atEnd ? input.value.length : 0
  input.setSelectionRange(pos, pos)
  refreshActive()
}

/** 在光标处插入代码块；选中的文字 / 当前段落有字就一起搬进代码块 */
const insertCodeBlock = (code = '') => {
  const el = editorRef.value
  if (!el || !editable.value) return
  flushHistory()
  ensureSelection()
  const range = currentRange()
  if (!range) return

  let source = code
  const block = closestBlock(rangeStartNode(range))
  /** 代码是从当前段落 / 选中文字里搬过来的（搬完这段就没了） */
  let tookFromBlock = false
  if (!source) {
    source = (range.collapsed ? '' : range.toString()).replace(/\u200b/g, '')
    if (!source && range.collapsed) {
      source = (block?.textContent ?? '').replace(/\u200b/g, '')
      tookFromBlock = !!source
    }
  }

  // 代码控件是块级原子元素：先插一个占位段落定位，插完再删掉占位
  const marker = document.createElement('p')
  marker.appendChild(document.createElement('br'))
  const blockHasText = !!(block?.textContent ?? '').replace(/\u200b/g, '').trim()
  if (block && (tookFromBlock || (!blockHasText && /^(P|H1|H2|H3|DIV)$/.test(block.tagName)))) {
    block.replaceWith(marker)
  } else if (block && /^(P|H1|H2|H3|DIV|BLOCKQUOTE)$/.test(block.tagName)) {
    // 传入的代码不该把当前段落顶掉：插到它后面
    block.insertAdjacentElement('afterend', marker)
  } else {
    if (!range.collapsed) range.deleteContents()
    range.insertNode(marker)
  }

  const widget = createCodeWidget(b(), source)
  marker.before(widget)
  const after = document.createElement('p')
  after.appendChild(document.createElement('br'))
  widget.after(after)
  marker.remove()
  renderCodeWidget(widget, b())

  sync()
  focusCodeInput(widget, true)
  pushHistory()
}

/** 工具栏「代码块」：不在代码块里就插入；在代码块里且没内容就去掉，有内容就把光标挪出去 */
const toggleCodeBlock = () => {
  const el = editorRef.value
  if (!el || !editable.value) return
  flushHistory()
  const widget = closestCodeWidget(document.activeElement, el)
  if (!widget) {
    insertCodeBlock()
    return
  }
  if (!codeOf(widget).trim()) {
    // 空的就直接去掉；后面已经有段落就复用，别多塞一个空行
    let after = widget.nextElementSibling as HTMLElement | null
    if (!after || after.tagName !== 'P') {
      after = document.createElement('p')
      after.appendChild(document.createElement('br'))
      widget.after(after)
    }
    widget.remove()
    const sel = window.getSelection()
    const range = document.createRange()
    range.setStart(after, 0)
    range.collapse(true)
    el.focus()
    sel?.removeAllRanges()
    sel?.addRange(range)
    sync()
  } else {
    caretAfter(widget)
  }
  refreshActive()
  pushHistory()
}

/** 代码控件里的键盘：Tab 缩进、Shift+Tab 反缩进、Enter 自动缩进、Esc 退出 */
const onCodeKeydown = (event: KeyboardEvent, input: HTMLTextAreaElement) => {
  const widget = closestCodeWidget(input, editorRef.value)
  if (!widget) return
  const value = input.value
  const start = input.selectionStart
  const end = input.selectionEnd
  const lineStartOf = (pos: number) => value.lastIndexOf('\n', pos - 1) + 1
  const lineEndOf = (pos: number) => {
    const i = value.indexOf('\n', pos)
    return i === -1 ? value.length : i
  }
  const redraw = () => {
    renderCodeWidget(widget, b())
    sync()
  }

  if (event.key === 'Tab') {
    event.preventDefault()
    const from = lineStartOf(start)
    const to = lineEndOf(end)
    const chunk = value.slice(from, to)
    if (!event.shiftKey) {
      if (chunk.includes('\n')) {
        const next = chunk
          .split('\n')
          .map((line) => `  ${line}`)
          .join('\n')
        input.setRangeText(next, from, to, 'select')
        input.setSelectionRange(from, from + next.length)
      } else {
        input.setRangeText('  ', start, end, 'end')
      }
    } else {
      const next = chunk
        .split('\n')
        .map((line) => line.replace(/^ {1,2}/, ''))
        .join('\n')
      input.setRangeText(next, from, to, 'select')
      input.setSelectionRange(from, from + next.length)
    }
    redraw()
    return
  }

  if (event.key === 'Enter' && !event.shiftKey && !event.ctrlKey && !event.metaKey) {
    event.preventDefault()
    const before = value.slice(lineStartOf(start), start)
    const indent = /^[ \t]*/.exec(before)?.[0] ?? ''
    const extra = /[{[(:]\s*$/.test(before) ? '  ' : ''
    input.setRangeText(`\n${indent}${extra}`, start, end, 'end')
    redraw()
    return
  }

  if (event.key === 'Escape') {
    event.preventDefault()
    caretAfter(widget)
    refreshActive()
    return
  }

  if (event.key === 'Backspace' && !value && start === 0) {
    event.preventDefault()
    toggleCodeBlock()
  }
}

/* ---------------- 工具栏激活态 ---------------- */

const STATE_CMDS: Record<string, string> = {
  bold: 'bold',
  italic: 'italic',
  underline: 'underline',
  strike: 'strikeThrough',
  ul: 'insertUnorderedList',
  ol: 'insertOrderedList',
  'align-left': 'justifyLeft',
  'align-center': 'justifyCenter',
  'align-right': 'justifyRight',
}

/** 编辑区里 from 之后的下一个非空文本节点 */
const nextTextNode = (from: Text): Text | null => {
  const el = editorRef.value
  if (!el) return null
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  walker.currentNode = from
  let next = walker.nextNode() as Text | null
  while (next && !next.length) next = walker.nextNode() as Text | null
  return next
}

/** 选区起点真正落到的节点：
 *  - 起点是元素时往内部落一层；
 *  - 起点正好在文本末尾（上一段结尾）时往后挪一个字符节点；
 *  否则整段选中时拿不到包在里面的 span / code，颜色 / 行内代码的激活态会不准 */
const rangeStartNode = (range: Range): Node => {
  let node: Node = range.startContainer
  if (node.nodeType === 3) {
    const text = node as Text
    if (range.startOffset >= text.length) {
      const next = nextTextNode(text)
      if (next && closestBlock(next) === closestBlock(text)) return next
    }
    return node
  }
  if (node.nodeType === 1) {
    node = node.childNodes[Math.min(range.startOffset, node.childNodes.length - 1)] ?? node
    while (node.nodeType === 1 && (node as HTMLElement).firstChild) {
      node = (node as HTMLElement).firstChild as Node
    }
  }
  return node
}

/** 从选区起点往上找内联样式值（字体颜色 / 行高） */
const styleValueAt = (range: Range, prop: 'color' | 'lineHeight'): string => {
  const el = editorRef.value
  let cur: Node | null = rangeStartNode(range)
  while (cur && cur !== el) {
    if (cur.nodeType === 1) {
      const v = (cur as HTMLElement).style?.[prop]
      if (v) return v
    }
    cur = cur.parentNode
  }
  return ''
}

const refreshActive = () => {
  const el = editorRef.value
  // 光标在代码控件里（textarea / 语言选择）时 DOM 选区不在编辑区，直接点亮「代码块」
  if (el && closestCodeWidget(document.activeElement, el)) {
    active.value = ['code']
    activeColor.value = ''
    activeLineHeight.value = ''
    tableActions.value.visible = false
    return
  }
  const range = currentRange()
  if (!range) return
  const list: string[] = []
  for (const key in STATE_CMDS) {
    try {
      if (document.queryCommandState(STATE_CMDS[key])) list.push(key)
    } catch {
      /* 某些命令在部分浏览器不支持，忽略 */
    }
  }
  const start = rangeStartNode(range)
  const block = closestBlock(start)
  if (block) {
    const tag = block.tagName.toLowerCase()
    if (tag === 'h1' || tag === 'h2' || tag === 'h3') list.push(tag)
    else if (tag === 'blockquote') list.push('quote')
    else if (tag === 'pre') list.push('code')
    else list.push('paragraph')
  }
  // 行内代码（代码块里的 code 不算）
  if (closestTag(start, 'CODE') && !closestTag(start, 'PRE')) {
    list.push('inline-code')
  }
  activeColor.value = styleValueAt(range, 'color')
  activeLineHeight.value = styleValueAt(range, 'lineHeight')
  if (activeColor.value) list.push('color')
  if (activeLineHeight.value) list.push('line-height')
  active.value = list
  updateTableActions()
}

const onSelectionChange = () => {
  if (!focused.value) return
  refreshActive()
}

/* ---------------- 链接输入条 ---------------- */

let savedRange: Range | null = null

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) =>
    c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '"' ? '&quot;' : '&#39;',
  )

const openLink = () => {
  if (!editable.value) return
  savedRange = currentRange()?.cloneRange() ?? null
  linkUrl.value = ''
  linkOpen.value = true
  nextTick(() => linkInputRef.value?.focus())
}

const closeLink = () => {
  linkOpen.value = false
  linkUrl.value = ''
  savedRange = null
}

const confirmLink = () => {
  const url = linkUrl.value.trim()
  if (!url) return closeLink()
  const href = /^(https?:|mailto:|tel:|#|\/)/i.test(url) ? url : `https://${url}`
  linkOpen.value = false
  linkUrl.value = ''
  flushHistory()

  const el = editorRef.value
  const sel = window.getSelection()
  if (!el || !sel) return
  el.focus()
  if (savedRange && el.contains(savedRange.commonAncestorContainer)) {
    sel.removeAllRanges()
    sel.addRange(savedRange)
  } else if (!currentRange()) {
    placeCaretAtEnd()
  }
  savedRange = null

  const range = sel.rangeCount ? sel.getRangeAt(0) : null
  if (!range || range.collapsed) {
    document.execCommand(
      'insertHTML',
      false,
      `<a href="${escapeHtml(href)}" target="_blank" rel="noopener">${escapeHtml(url)}</a>`,
    )
  } else {
    document.execCommand('createLink', false, href)
    // execCommand 建出来的链接没有 target / rel，补上
    el.querySelectorAll('a').forEach((a) => {
      if (a.getAttribute('href') === href) {
        a.setAttribute('target', '_blank')
        a.setAttribute('rel', 'noopener')
      }
    })
  }
  sync()
  pushHistory()
}

/* ---------------- 媒体上传 ---------------- */

let pendingKind: RichTextMediaKind | null = null
let uploadSeq = 0

const kindOfFile = (file: File): RichTextMediaKind | null => {
  if (file.type.startsWith('image/')) return 'image'
  if (file.type.startsWith('video/')) return 'video'
  if (file.type.startsWith('audio/')) return 'audio'
  return null
}

const acceptOf = (kind: RichTextMediaKind) =>
  kind === 'image'
    ? props.imageAccept
    : kind === 'video'
      ? props.videoAccept
      : props.audioAccept

/** 上传中把媒体按钮置灰，避免连点；撤销 / 重做没得撤时也置灰 */
const isBusy = (tool: string) => {
  if (tool === 'undo') return !canUndo.value
  if (tool === 'redo') return !canRedo.value
  return !!uploading.value && (tool === 'image' || tool === 'video' || tool === 'audio')
}

const readAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(reader.error ?? new Error(locale.value.richTextFileReadFailed))
    reader.readAsDataURL(file)
  })

const resolveMediaUrl = async (file: File, kind: RichTextMediaKind) => {
  if (props.upload) return await props.upload(file, kind)
  return await readAsDataUrl(file)
}

const mediaHtml = (kind: RichTextMediaKind, url: string, name: string) => {
  const src = escapeHtml(url)
  if (kind === 'image') return `<img src="${src}" alt="${escapeHtml(name)}">`
  if (kind === 'video') return `<video src="${src}" controls></video>`
  return `<audio src="${src}" controls></audio>`
}

/** 在指定选区（没有就在光标处 / 末尾）插入 HTML */
const insertHtmlAtRange = (range: Range | null, html: string) => {
  const el = editorRef.value
  const sel = window.getSelection()
  if (!el || !sel) return
  el.focus()
  if (range && el.contains(range.commonAncestorContainer)) {
    sel.removeAllRanges()
    sel.addRange(range)
  } else if (!currentRange()) {
    placeCaretAtEnd()
  }
  document.execCommand('insertHTML', false, html)
  sync()
}

const insertHtml = (html: string) => {
  const range = savedRange
  savedRange = null
  flushHistory()
  insertHtmlAtRange(range, html)
  pushHistory()
}

const insertImage = (url: string, alt = '') => insertHtml(mediaHtml('image', url, alt))

const insertMedia = (kind: RichTextMediaKind, url: string, name = '') =>
  insertHtml(mediaHtml(kind, url, name))

const insertMediaFile = async (file: File, kind: RichTextMediaKind) => {
  const el = editorRef.value
  if (!el || !editable.value) return
  flushHistory()
  const range = savedRange
  savedRange = null
  uploadSeq += 1
  const token = `u${uploadSeq}`
  const label = mediaLabel(kind)

  // 先插一个占位，传完再换成真正的媒体标签
  insertHtmlAtRange(
    range,
    `<span class="cgx-rich-text-editor__uploading" data-rte-upload="${token}" contenteditable="false">${t(locale.value.richTextUploading, { kind: label })}</span>`,
  )

  uploading.value = kind
  try {
    const url = await resolveMediaUrl(file, kind)
    const holder = el.querySelector(`[data-rte-upload="${token}"]`)
    const html = mediaHtml(kind, url, file.name || label)
    if (holder) {
      holder.insertAdjacentHTML('afterend', html)
      holder.remove()
    } else {
      insertHtmlAtRange(null, html)
    }
    sync()
  } catch (error) {
    el.querySelector(`[data-rte-upload="${token}"]`)?.remove()
    sync()
    emit('upload-error', { file, kind, error })
  } finally {
    uploading.value = null
    // 占位 → 真媒体是一整个动作，只记一步
    pushHistory()
  }
}

const insertFiles = async (files: FileList | File[] | null | undefined) => {
  const list = Array.from(files ?? [])
    .map((file) => ({ file, kind: kindOfFile(file) }))
    .filter((item): item is { file: File; kind: RichTextMediaKind } => !!item.kind)
  if (!list.length) return
  for (const item of list) {
    savedRange = currentRange()?.cloneRange() ?? null
    await insertMediaFile(item.file, item.kind)
  }
}

const pickMedia = (kind: RichTextMediaKind) => {
  if (!editable.value || uploading.value) return
  savedRange = currentRange()?.cloneRange() ?? null
  pendingKind = kind
  const input = fileInputRef.value
  if (!input) return
  input.accept = acceptOf(kind)
  input.value = ''
  input.click()
}

const onFileChange = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  const kind = pendingKind
  pendingKind = null
  input.value = ''
  if (file && kind) void insertMediaFile(file, kind)
}

/* ---------------- 表格 ---------------- */

const focusCell = (cell: HTMLElement | null | undefined) => {
  const el = editorRef.value
  const sel = window.getSelection()
  if (!el || !sel || !cell) return
  el.focus()
  const range = document.createRange()
  range.selectNodeContents(cell)
  range.collapse(true)
  sel.removeAllRanges()
  sel.addRange(range)
}

const insertTable = (rows = 3, cols = 3) => {
  if (!editable.value) return
  const r = Math.max(1, Math.min(20, Math.floor(rows) || 1))
  const c = Math.max(1, Math.min(12, Math.floor(cols) || 1))
  const head = `<tr>${'<th><br></th>'.repeat(c)}</tr>`
  const body = `<tr>${'<td><br></td>'.repeat(c)}</tr>`.repeat(Math.max(0, r - 1))
  const html = `<table><thead>${head}</thead>${body ? `<tbody>${body}</tbody>` : ''}</table><p><br></p>`
  insertHtml(html)
  const first = editorRef.value?.querySelector('table th, table td') as HTMLElement | null
  if (first) focusCell(first)
  refreshActive()
  // 光标已经落到第一个格子里，刷新快照里的光标位置
  pushHistory()
}

const pickTable = (rows: number, cols: number) => {
  pop.value = ''
  tableHover.value = null
  insertTable(rows, cols)
}

const currentCell = (): HTMLTableCellElement | null => {
  const range = currentRange()
  return range ? closestCell(range.startContainer) : null
}

type TableOp = 'row-add' | 'row-del' | 'col-add' | 'col-del' | 'remove'

/** 贴在表格上的浮动操作按钮（标题取中文文案包，运行时由 locale 覆盖） */
const TABLE_ACTIONS: { op: TableOp; label: string; path: string }[] = [
  {
    op: 'row-add',
    label: zhCN.richTextTools['row-add'] ?? 'row-add',
    path: '<rect x="3" y="4" width="18" height="8" rx="1.5"/><path d="M3 8h18M9 4v8M15 4v8"/><path d="M12 15v6M9 18h6"/>',
  },
  {
    op: 'row-del',
    label: zhCN.richTextTools['row-del'] ?? 'row-del',
    path: '<rect x="3" y="4" width="18" height="8" rx="1.5"/><path d="M3 8h18M9 4v8M15 4v8"/><path d="M9 18h6"/>',
  },
  {
    op: 'col-add',
    label: zhCN.richTextTools['col-add'] ?? 'col-add',
    path: '<rect x="3" y="4" width="8" height="16" rx="1.5"/><path d="M7 4v16M3 9h8M3 15h8"/><path d="M16 12h5M18.5 9.5v5"/>',
  },
  {
    op: 'col-del',
    label: zhCN.richTextTools['col-del'] ?? 'col-del',
    path: '<rect x="3" y="4" width="8" height="16" rx="1.5"/><path d="M7 4v16M3 9h8M3 15h8"/><path d="M15.5 12h5"/>',
  },
  {
    op: 'remove',
    label: zhCN.richTextTools.remove ?? 'remove',
    path: '<path d="M4 7h16"/><path d="M9 7V5h6v2"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/>',
  },
]

/** 浮动操作条宽（5 个 24px 按钮 + 间距 + 内边距），算位置用 */
const TABLE_BAR_WIDTH = 138

/** 根据光标所在表格的位置，把操作条贴到表格右上角 */
const updateTableActions = () => {
  const root = rootRef.value
  const body = bodyRef.value
  const range = currentRange()
  const table = range
    ? (closestCell(range.startContainer)?.closest('table') as HTMLElement | null)
    : null
  if (!root || !table || !editable.value) {
    tableActions.value.visible = false
    return
  }
  const rr = root.getBoundingClientRect()
  const tr = table.getBoundingClientRect()
  const br = body?.getBoundingClientRect()
  // 表格滚出可视区就藏起来
  if (br && (tr.bottom < br.top + 2 || tr.top > br.bottom - 2)) {
    tableActions.value.visible = false
    return
  }
  const bodyTop = br ? br.top - rr.top : 0
  // 操作条高 32，往上留 4px 空隙
  const above = tr.top - rr.top - 36
  const top = Math.max(bodyTop + 4, above >= bodyTop + 4 ? above : tr.top - rr.top + 4)
  // 默认右对齐表格右边；表格比操作条还窄时改贴左边
  let left = tr.width < TABLE_BAR_WIDTH + 8 ? tr.left - rr.left : tr.right - rr.left - TABLE_BAR_WIDTH
  left = Math.max(4, Math.min(left, rr.width - TABLE_BAR_WIDTH - 4))
  tableActions.value = { visible: true, top, left }
}

/** 窗口缩放 / 任意容器滚动：表格操作条与工具栏浮层都要重新摆位 */
const onViewportChange = () => {
  updateTableActions()
  if (pop.value) placePop()
}

const tableOp = (op: TableOp) => {
  if (!editable.value) return
  flushHistory()
  const cell = currentCell()
  if (!cell) return
  const row = cell.parentElement as HTMLTableRowElement | null
  const table = cell.closest('table')
  if (!row || !table) return
  const rows = Array.from(table.rows)
  const index = cell.cellIndex

  if (op === 'remove') {
    table.remove()
    placeCaretAtEnd()
  } else if (op === 'row-add') {
    const isHead = row.parentElement?.tagName === 'THEAD'
    const tr = document.createElement('tr')
    for (let i = 0; i < row.cells.length; i += 1) {
      const td = document.createElement('td')
      td.appendChild(document.createElement('br'))
      tr.appendChild(td)
    }
    if (isHead) {
      // 表头下面加行要落到 tbody：塞进 thead 的行之后加列会跟着变成 th，整列带上背景
      let tbody = table.tBodies[0]
      if (!tbody) {
        tbody = document.createElement('tbody')
        table.appendChild(tbody)
      }
      tbody.insertBefore(tr, tbody.firstChild ?? null)
    } else {
      row.insertAdjacentElement('afterend', tr)
    }
    focusCell(tr.cells[0])
  } else if (op === 'row-del') {
    if (rows.length <= 1) {
      table.remove()
      placeCaretAtEnd()
    } else {
      const nextRow = (row.nextElementSibling ??
        row.previousElementSibling) as HTMLTableRowElement | null
      row.remove()
      focusCell(nextRow?.cells[Math.min(index, nextRow.cells.length - 1)])
    }
  } else if (op === 'col-add') {
    for (const r of rows) {
      const tag = r.parentElement?.tagName === 'THEAD' ? 'th' : 'td'
      const cellEl = document.createElement(tag)
      cellEl.appendChild(document.createElement('br'))
      const ref = r.cells[index + 1] ?? null
      if (ref) r.insertBefore(cellEl, ref)
      else r.appendChild(cellEl)
    }
  } else if (op === 'col-del') {
    const total = rows[0]?.cells.length ?? 0
    if (total <= 1) {
      table.remove()
      placeCaretAtEnd()
    } else {
      for (const r of rows) r.cells[index]?.remove()
      // 光标所在的格子被删了，把光标移到旁边的格子
      const targetRow = rows.find((r) => r.isConnected) as HTMLTableRowElement | undefined
      if (targetRow) focusCell(targetRow.cells[Math.min(index, targetRow.cells.length - 1)])
    }
  }
  sync()
  refreshActive()
  pushHistory()
}

/** 点别处关掉浮层 */
const onDocMouseDown = (event: MouseEvent) => {
  if (!pop.value) return
  const target = event.target as HTMLElement | null
  if (target?.closest?.('[data-rte-pop], [data-tool]')) return
  pop.value = ''
}

const openTablePicker = () => {
  tableHover.value = null
  togglePop('table')
}

/** 把浮层定位到触发按钮下方（不够放就翻到上方，并夹在视口内） */
const placePop = () => {
  const root = rootRef.value
  const el = root?.querySelector('[data-rte-pop]') as HTMLElement | null
  const anchor = el?.parentElement?.getBoundingClientRect()
  if (!el || !anchor) return
  const rect = el.getBoundingClientRect()
  const gap = 4
  const pad = 8
  let left = anchor.left
  if (left + rect.width > window.innerWidth - pad) left = Math.max(pad, anchor.right - rect.width)
  let top = anchor.bottom + gap
  if (top + rect.height > window.innerHeight - pad) {
    const above = anchor.top - gap - rect.height
    top = above >= pad ? above : Math.max(pad, window.innerHeight - pad - rect.height)
  }
  popStyle.value = { position: 'fixed', top: `${Math.round(top)}px`, left: `${Math.round(left)}px` }
}

/** 打开工具栏浮层 */
const togglePop = (key: RichTextPopover) => {
  if (pop.value === key) {
    pop.value = ''
    return
  }
  pop.value = key
  if (key === 'color') {
    // 每次打开都回到预设色板，取色面板按光标处实际颜色初始化
    colorView.value = 'preset'
    if (activeColor.value) syncPickerFrom(activeColor.value)
  }
  popRange = currentRange()?.cloneRange() ?? null
}

/** 浮层内容尺寸变了（预设 ↔ 自选）或窗口滚动时重新摆位 */
watch([pop, colorView], () => {
  if (pop.value) nextTick(placePop)
})

/* ---------------- 撤销 / 重做（快照栈） ----------------
 * execCommand('undo') 只认浏览器原生编辑，自己改 DOM 的操作（块级格式、颜色、行高、
 * 行内代码、表格、代码控件、媒体、链接…）都不在它的栈里。所以这里自己维护一套快照：
 * 每次内容变化存一份 serialize 后的 HTML + 光标的文本偏移，撤销时整份还原。 */

type HistoryEntry = { html: string; start: number; end: number }

/** 最多留多少步 */
const HISTORY_LIMIT = 100
/** 打字合并窗口：这段时间内的连续输入算一步 */
const HISTORY_DELAY = 500

const history = ref<HistoryEntry[]>([])
const historyIndex = ref(-1)
/** 有还没落盘的打字（延迟合并中）——撤销按钮得马上能用，不能等 500ms */
const historyPending = ref(false)
/** 工具栏撤销 / 重做按钮是否可用 */
const canUndo = computed(() => historyIndex.value > 0 || historyPending.value)
const canRedo = computed(
  () => !historyPending.value && historyIndex.value < history.value.length - 1,
)
let historyTimer: number | null = null

/** 当前状态快照：干净的 HTML + 光标（选区）的文本偏移 */
const snapshot = (): HistoryEntry => {
  const el = editorRef.value
  const range = currentRange()
  let start = -1
  let end = -1
  if (el && range) {
    start = textIndexAt(el, range.startContainer, range.startOffset)
    end = textIndexAt(el, range.endContainer, range.endOffset)
  }
  return { html: serialize(), start, end }
}

const pushHistory = () => {
  // 记完这一下，之前排队的打字（比如 execCommand 触发的 input）就不用再记了
  if (historyTimer !== null) {
    window.clearTimeout(historyTimer)
    historyTimer = null
  }
  historyPending.value = false
  const snap = snapshot()
  const list = history.value
  const cur = list[historyIndex.value]
  if (cur && cur.html === snap.html) {
    // 内容没变（只是挪了光标 / 开关浮层）：只刷新光标位置
    cur.start = snap.start
    cur.end = snap.end
    return
  }
  list.splice(historyIndex.value + 1)
  list.push(snap)
  if (list.length > HISTORY_LIMIT) list.shift()
  historyIndex.value = list.length - 1
}

/** 一个动作里改了好几处 DOM（比如清除格式）：中间不记步，只记最终结果 */
let historyBatch = 0

/** 打字：延迟合并成一步；撤销之后又打字则把后面的重做栈作废 */
const scheduleHistory = () => {
  if (historyBatch) return
  if (historyIndex.value < history.value.length - 1) {
    history.value.splice(historyIndex.value + 1)
  }
  if (historyTimer !== null) window.clearTimeout(historyTimer)
  historyPending.value = true
  historyTimer = window.setTimeout(() => {
    historyTimer = null
    historyPending.value = false
    pushHistory()
  }, HISTORY_DELAY)
}

/** 一次「操作」之前调：把还没落盘的打字先记成一步，否则会被操作后的状态吞掉 */
const flushHistory = () => {
  if (historyBatch) return
  if (historyTimer !== null) {
    window.clearTimeout(historyTimer)
    historyTimer = null
    historyPending.value = false
    pushHistory()
    return
  }
  // 没有待落盘的输入：把当前这一步的光标位置刷新一下，撤销时才能回到操作前的选区
  const cur = history.value[historyIndex.value]
  if (!cur) return
  const snap = snapshot()
  if (snap.html === cur.html) {
    cur.start = snap.start
    cur.end = snap.end
  }
}

/** 还原一份快照（不动历史本身） */
const applyHistory = (entry: HistoryEntry) => {
  const el = editorRef.value
  if (!el) return
  el.innerHTML = entry.html
  normalizeTables(el)
  upgradeCodeBlocks(el)
  lastHtml = serialize()
  updateMeta()
  emit('update:modelValue', lastHtml)
  emit('change', lastHtml)
  el.focus()
  if (entry.start >= 0) {
    restoreByTextIndex(el, entry.start, Math.max(entry.start, entry.end))
    // 光标落进代码控件的装饰节点（行号 / 高亮层）时插不了光标，退到控件后面
    const range = currentRange()
    const widget = range ? closestCodeWidget(range.startContainer, el) : null
    if (widget) caretAfter(widget)
  }
  refreshActive()
}

const undo = () => {
  if (!editable.value) return
  // 先把还没落盘的打字记一步，撤销才能退回到打字之前
  flushHistory()
  if (historyIndex.value <= 0) return
  historyIndex.value -= 1
  applyHistory(history.value[historyIndex.value])
}

const redo = () => {
  if (!editable.value) return
  if (historyIndex.value >= history.value.length - 1) return
  historyIndex.value += 1
  applyHistory(history.value[historyIndex.value])
}

/** 内容被外部整体换掉（setHtml / 换 modelValue）时，历史重新开张 */
const resetHistory = () => {
  if (historyTimer !== null) {
    window.clearTimeout(historyTimer)
    historyTimer = null
  }
  historyPending.value = false
  history.value = [snapshot()]
  historyIndex.value = 0
}

/* ---------------- 工具栏点击 ---------------- */

const onTool = (tool: Exclude<RichTextTool, '|'>) => {
  if (!editable.value) return
  // 撤销 / 重做走自己的快照栈（它们自己管落盘时机）
  if (tool !== 'undo' && tool !== 'redo') flushHistory()
  // 点其它按钮时把浮层收起来（三个带面板的按钮自己管开关）
  if (tool !== 'table' && tool !== 'color' && tool !== 'line-height') pop.value = ''
  switch (tool) {
    case 'undo':
      undo()
      break
    case 'redo':
      redo()
      break
    case 'bold':
      exec('bold')
      break
    case 'italic':
      exec('italic')
      break
    case 'underline':
      exec('underline')
      break
    case 'strike':
      exec('strikeThrough')
      break
    case 'h1':
      toggleBlock('H1')
      break
    case 'h2':
      toggleBlock('H2')
      break
    case 'h3':
      toggleBlock('H3')
      break
    case 'paragraph':
      toggleBlock('P')
      break
    case 'ul':
      exec('insertUnorderedList')
      break
    case 'ol':
      exec('insertOrderedList')
      break
    case 'quote':
      toggleBlock('BLOCKQUOTE')
      break
    case 'code':
      toggleCodeBlock()
      break
    case 'inline-code':
      toggleInlineCode()
      break
    case 'hr':
      exec('insertHorizontalRule')
      break
    case 'align-left':
      exec('justifyLeft')
      break
    case 'align-center':
      exec('justifyCenter')
      break
    case 'align-right':
      exec('justifyRight')
      break
    case 'link':
      openLink()
      break
    case 'unlink':
      exec('unlink')
      break
    case 'image':
      pickMedia('image')
      break
    case 'video':
      pickMedia('video')
      break
    case 'audio':
      pickMedia('audio')
      break
    case 'table':
      togglePop('table')
      break
    case 'color':
      togglePop('color')
      break
    case 'line-height':
      togglePop('line-height')
      break
    case 'clear':
      clearFormat()
      break
  }
  refreshActive()
  // 操作后的状态记一步（内容没变时 pushHistory 自己会跳过）
  if (tool !== 'undo' && tool !== 'redo') pushHistory()
}

/* ---------------- 编辑区事件 ---------------- */

const onInput = (event?: Event) => {
  const el = editorRef.value
  if (!el) return
  // 代码控件里打字：重画行号 / 高亮层，再把 textarea 撑高
  const target = event?.target as HTMLElement | null
  if (isCodeInput(target)) {
    const widget = closestCodeWidget(target, el)
    if (!widget) return
    if (props.maxlength) {
      // 先按新值估一遍字数：超了就把 textarea 退回上一次的值（src 此时还是旧代码）
      const prev = codeOf(widget)
      const next = target.value
      if (textOf(el).length - prev.length + next.length > props.maxlength) {
        target.value = prev
        renderCodeWidget(widget, b())
        target.setSelectionRange(prev.length, prev.length)
        emit('limit', props.maxlength)
        updateMeta()
        return
      }
    }
    renderCodeWidget(widget, b())
    sync()
    refreshActive()
    scheduleHistory()
    return
  }
  if (props.maxlength && textOf(el).length > props.maxlength) {
    el.innerHTML = lastHtml
    normalizeTables(el)
    upgradeCodeBlocks(el)
    placeCaretAtEnd()
    emit('limit', props.maxlength)
    updateMeta()
    return
  }
  sync()
  scheduleHistory()
}

/** 粘贴：默认清掉脚本 / 内联样式，保留基本结构；pasteAsPlainText 时只要文字 */
const cleanPastedHtml = (raw: string) => {
  const doc = new DOMParser().parseFromString(raw, 'text/html')
  doc.querySelectorAll('script, style, meta, link, iframe, object').forEach((n) => n.remove())
  doc.querySelectorAll('*').forEach((el) => {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase()
      if (name.startsWith('on') || name === 'class' || name === 'id' || name === 'style') {
        el.removeAttribute(attr.name)
      }
    }
  })
  return doc.body.innerHTML
}

const onPaste = (event: ClipboardEvent) => {
  if (!editable.value) {
    event.preventDefault()
    return
  }
  // 代码控件里走 textarea 自己的纯文本粘贴
  if (isCodeInput(event.target)) return
  const data = event.clipboardData
  if (!data) return
  // 截图 / 复制的文件直接当媒体插进去
  const files = Array.from(data.files ?? []).filter((f) => kindOfFile(f))
  if (files.length) {
    event.preventDefault()
    void insertFiles(files)
    return
  }
  if (props.pasteAsPlainText) {
    event.preventDefault()
    flushHistory()
    document.execCommand('insertText', false, data.getData('text/plain'))
    sync()
    pushHistory()
    return
  }
  const html = data.getData('text/html')
  if (!html) return
  event.preventDefault()
  flushHistory()
  document.execCommand('insertHTML', false, cleanPastedHtml(html))
  sync()
  pushHistory()
}

const onKeydown = (event: KeyboardEvent) => {
  if (!editable.value && event.key !== 'Tab') event.preventDefault()
  if (!editable.value) return
  // Ctrl/Cmd + Z / Y：走自己的快照栈（原生 undo 认不了自定义操作，还会把历史弄乱）
  if ((event.ctrlKey || event.metaKey) && !event.altKey) {
    const key = event.key.toLowerCase()
    if (key === 'z') {
      event.preventDefault()
      if (event.shiftKey) redo()
      else undo()
      return
    }
    if (key === 'y') {
      event.preventDefault()
      redo()
      return
    }
  }
  // 代码控件里的按键自己处理
  if (isCodeInput(event.target)) {
    onCodeKeydown(event, event.target)
    return
  }
  // 代码块里回车换行，不把 <pre> 拆成两段
  if (event.key === 'Enter' && !event.shiftKey && !event.ctrlKey && !event.metaKey) {
    const range = currentRange()
    if (range && closestTag(rangeStartNode(range), 'PRE')) {
      event.preventDefault()
      // 直接插 \n 的话 Chromium 会把光标挤到换行前面，用 insertText 让它自己插 <br> 最稳
      document.execCommand('insertText', false, '\n')
      sync()
      scheduleHistory()
    }
  }
}

/** 拖文件进编辑区就插入 */
const onDragOver = (event: DragEvent) => {
  if (!editable.value) return
  const types = event.dataTransfer?.types ?? []
  if (Array.from(types).includes('Files')) event.preventDefault()
}

const onDrop = (event: DragEvent) => {
  if (!editable.value) return
  const files = event.dataTransfer?.files
  if (!files || !files.length) return
  event.preventDefault()
  setCaretFromPoint(event.clientX, event.clientY)
  void insertFiles(files)
}

const setCaretFromPoint = (x: number, y: number) => {
  const el = editorRef.value
  const sel = window.getSelection()
  if (!el || !sel) return
  const doc = document as Document & {
    caretRangeFromPoint?: (x: number, y: number) => Range | null
  }
  const range = doc.caretRangeFromPoint?.(x, y) ?? null
  if (range && el.contains(range.startContainer)) {
    el.focus()
    sel.removeAllRanges()
    sel.addRange(range)
  } else {
    ensureSelection()
  }
}

const onFocus = (event: FocusEvent) => {
  focused.value = true
  emit('focus', event)
}

const onBlur = (event: FocusEvent) => {
  // 焦点只是在组件内部转移（点开自选颜色输入框、进代码控件）就不算失焦
  const next = event.relatedTarget as HTMLElement | null
  if (next && rootRef.value?.contains(next)) return
  focused.value = false
  pop.value = ''
  tableActions.value.visible = false
  closeCodeLangMenu()
  emit('blur', event)
}

/** 点进代码控件（textarea）时编辑器会先 blur，这里保持聚焦态 */
const onEditorMouseDown = () => {
  if (editable.value) focused.value = true
}

/* ---------------- 暴露方法 ---------------- */

const focus = () => editorRef.value?.focus()

const blur = () => editorRef.value?.blur()

const clear = () => {
  setHtml('')
  emit('update:modelValue', '')
  emit('change', '')
}

const getHTML = () => serialize()

const getText = () => textOf(editorRef.value)

const getEditor = () => editorRef.value

onMounted(() => {
  setHtml(props.modelValue ?? '')
  document.addEventListener('selectionchange', onSelectionChange)
  document.addEventListener('mousedown', onDocMouseDown)
  window.addEventListener('resize', onViewportChange)
  window.addEventListener('scroll', onViewportChange, true)
})

onBeforeUnmount(() => {
  document.removeEventListener('selectionchange', onSelectionChange)
  document.removeEventListener('mousedown', onDocMouseDown)
  window.removeEventListener('resize', onViewportChange)
  window.removeEventListener('scroll', onViewportChange, true)
})

defineExpose({
  focus,
  blur,
  clear,
  getHTML,
  getText,
  setHtml,
  exec,
  getEditor,
  insertHtml,
  insertImage,
  insertMedia,
  insertTable,
  insertCodeBlock,
  pickMedia,
  undo,
  redo,
  setColor: applyColor,
  setLineHeight: applyLineHeight,
})
</script>

<template>
  <div ref="rootRef" :class="classes">
    <div v-if="tools.length" :class="e('toolbar')" role="toolbar">
      <template v-for="(tool, index) in tools" :key="`${tool}-${index}`">
        <span v-if="tool === '|'" :class="e('sep')" aria-hidden="true" />
        <span v-else :class="e('tool-wrap')">
          <button
            type="button"
            :class="join(e('tool'), is('active', isToolActive(tool)))"
            :data-tool="tool"
            :title="toolLabel(tool)"
            :aria-label="toolLabel(tool)"
            :aria-pressed="isToolActive(tool)"
            :disabled="!editable || isBusy(tool)"
            @mousedown.prevent
            @click="onTool(tool)"
          >
            <svg
              v-if="TOOL_DEFS[tool].path"
              :class="e('icon')"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
              v-html="TOOL_DEFS[tool].path"
            />
            <span v-else :class="e('tool-text')">{{ TOOL_DEFS[tool].text }}</span>
            <span
              v-if="tool === 'color'"
              :class="e('color-bar')"
              :style="{ background: activeColor || 'currentColor' }"
            />
          </button>

          <div
            v-if="tool === 'table' && pop === 'table'"
            :class="join(e('popover'), e('table-picker'))"
            :style="popStyle"
            data-rte-pop="table"
            @mousedown.prevent
          >
            <div :class="e('table-picker-title')">
              {{ tableHover ? t(rtLabel('table-size'), { rows: tableHover.rows, cols: tableHover.cols }) : rtLabel('insert-table') }}
            </div>
            <div :class="e('table-grid')" @mouseleave="tableHover = null">
              <button
                v-for="cell in gridCells"
                :key="cell.index"
                type="button"
                :class="
                  join(
                    e('table-cell'),
                    is('on', !!tableHover && cell.rows <= tableHover.rows && cell.cols <= tableHover.cols),
                  )
                "
                :aria-label="t(rtLabel('table-size'), { rows: cell.rows, cols: cell.cols })"
                @mouseenter="tableHover = { rows: cell.rows, cols: cell.cols }"
                @click="pickTable(cell.rows, cell.cols)"
              />
            </div>
          </div>

          <div
            v-if="tool === 'color' && pop === 'color'"
            :class="join(e('popover'), e('color-pop'))"
            :style="popStyle"
            data-rte-pop="color"
            @mousedown.prevent
          >
            <!-- 预设色板 -->
            <template v-if="colorView === 'preset'">
              <div :class="e('color-grid')">
                <button
                  v-for="c in COLORS"
                  :key="c"
                  type="button"
                  :class="join(e('color-cell'), is('on', normalizeColor(activeColor) === normalizeColor(c)))"
                  :style="{ background: c }"
                  :title="c"
                  :aria-label="c"
                  @click="applyColor(c)"
                />
              </div>
              <button type="button" :class="e('color-more')" @click="colorView = 'custom'">
                <span :class="e('color-more-chip')" aria-hidden="true" />
                <span :class="e('color-more-text')">{{ locale.richTextCustomColor }}</span>
                <svg :class="e('color-more-arrow')" viewBox="0 0 16 16" aria-hidden="true">
                  <path
                    d="M6.2 3.6 10.6 8l-4.4 4.4"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </button>
            </template>

            <!-- 自选取色面板：SV 方块 + 色相条 + hex（@mousedown.stop 才能把焦点给到输入框） -->
            <div v-else :class="e('picker')" @mousedown.stop>
              <div :class="e('picker-head')">
                <button
                  type="button"
                  :class="e('picker-back')"
                  :title="locale.richTextBackToPreset"
                  :aria-label="locale.richTextBackToPreset"
                  @click="colorView = 'preset'"
                >
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path
                      d="M9.8 3.6 5.4 8l4.4 4.4"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </button>
                <span :class="e('picker-title')">{{ locale.richTextCustomColor }}</span>
                <span :class="e('picker-preview')" :style="{ background: pickHex }" aria-hidden="true" />
              </div>
              <div
                :class="e('picker-sv')"
                :style="svStyle"
                role="slider"
                :aria-label="locale.richTextSaturationValue"
                @pointerdown="onSvDown"
              >
                <span :class="e('picker-knob')" :style="svKnobStyle" />
              </div>
              <input
                type="range"
                min="0"
                max="359"
                step="1"
                :value="Math.round(pickHue)"
                :class="e('picker-hue')"
                :aria-label="locale.hue"
                @input="onHueInput"
              />
              <div :class="e('picker-row')">
                <input
                  v-model="customHex"
                  :class="e('color-hex')"
                  type="text"
                  placeholder="#e03131"
                  maxlength="7"
                  spellcheck="false"
                  :aria-label="locale.richTextColorValue"
                  @input="onHexInput"
                  @keydown.enter.prevent="applyCustomColor"
                />
                <button type="button" :class="e('color-apply')" @click="applyCustomColor">{{ locale.richTextApply }}</button>
              </div>
            </div>

            <button type="button" :class="e('pop-reset')" @click="applyColor('')">{{ locale.richTextRestoreDefault }}</button>
          </div>

          <div
            v-if="tool === 'line-height' && pop === 'line-height'"
            :class="join(e('popover'), e('line-pop'))"
            :style="popStyle"
            data-rte-pop="line-height"
            @mousedown.prevent
          >
            <button
              v-for="lh in LINE_HEIGHTS"
              :key="lh"
              type="button"
              :class="
                join(
                  e('line-item'),
                  is('on', activeLineHeight ? Number(activeLineHeight) === lh : lh === 1),
                )
              "
              :title="t(locale.richTextLineHeight, { value: lh })"
              @click="applyLineHeight(lh)"
            >
              {{ lh }}
            </button>
          </div>
        </span>
      </template>
    </div>

    <div v-if="linkOpen" :class="e('link-bar')">
      <input
        ref="linkInputRef"
        v-model="linkUrl"
        :class="e('link-input')"
        type="text"
        placeholder="https://example.com"
        @keydown.enter.prevent="confirmLink"
        @keydown.esc.prevent="closeLink"
      />
      <button type="button" :class="join(e('link-btn'), e('link-btn--primary'))" @click="confirmLink">
        {{ locale.confirm }}
      </button>
      <button type="button" :class="e('link-btn')" @click="closeLink">{{ locale.cancel }}</button>
    </div>

    <input
      ref="fileInputRef"
      :class="e('file-input')"
      type="file"
      tabindex="-1"
      aria-hidden="true"
      @change="onFileChange"
    />

    <div ref="bodyRef" :class="e('body')" :style="bodyStyle" @scroll="updateTableActions">
      <div
        ref="editorRef"
        :class="e('editor')"
        :contenteditable="editable ? 'true' : 'false'"
        :aria-disabled="!editable"
        :aria-placeholder="placeholder"
        role="textbox"
        aria-multiline="true"
        spellcheck="false"
        @input="onInput"
        @paste="onPaste"
        @keydown="onKeydown"
        @mousedown="onEditorMouseDown"
        @dragover="onDragOver"
        @drop="onDrop"
        @focus="onFocus"
        @blur="onBlur"
      />
      <span v-if="empty && placeholder" :class="e('placeholder')" aria-hidden="true">
        {{ placeholder }}
      </span>
    </div>

    <!-- 表格操作条：贴在当前表格右上角 -->
    <div
      v-if="tableActions.visible && editable"
      :class="e('table-actions')"
      :style="{ top: `${tableActions.top}px`, left: `${tableActions.left}px` }"
      role="toolbar"
      :aria-label="locale.richTextTableActions"
    >
      <button
        v-for="act in TABLE_ACTIONS"
        :key="act.op"
        type="button"
        :class="e('table-btn')"
        :title="rtLabel(act.op, act.label)"
        :aria-label="rtLabel(act.op, act.label)"
        @mousedown.prevent
        @click="tableOp(act.op)"
      >
        <svg
          :class="e('icon')"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
          v-html="act.path"
        />
      </button>
    </div>

    <div v-if="showCount" :class="e('footer')">
      <span :class="join(e('count'), is('over', overLimit))">{{ countText }}</span>
    </div>
  </div>
</template>

<style>
.cgx-rich-text-editor {
  --cgx-rte-bg: var(--cgx-color-surface);
  --cgx-rte-border: var(--cgx-color-border);
  --cgx-rte-border-hover: var(--cgx-color-border-strong);
  --cgx-rte-ring: var(--cgx-color-primary-soft);

  display: flex;
  flex-direction: column;
  position: relative;
  width: 100%;
  min-width: 0;
  overflow: hidden;
  color: var(--cgx-color-text);
  background: var(--cgx-rte-bg);
  border: 1px solid var(--cgx-rte-border);
  border-radius: var(--cgx-radius-md);
  transition: border-color var(--cgx-duration-fast) var(--cgx-ease),
    box-shadow var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-rich-text-editor:hover:not(.cgx-is-disabled) {
  border-color: var(--cgx-rte-border-hover);
}

.cgx-rich-text-editor.cgx-is-focused {
  border-color: var(--cgx-color-primary);
  box-shadow: 0 0 0 var(--cgx-focus-ring-width) var(--cgx-rte-ring);
}

.cgx-rich-text-editor.cgx-is-disabled {
  background: var(--cgx-color-surface-2);
  opacity: 0.68;
}

.cgx-rich-text-editor--status-error {
  --cgx-rte-border: color-mix(in srgb, var(--cgx-color-danger) 60%, var(--cgx-color-border));
  --cgx-rte-border-hover: var(--cgx-color-danger);
  --cgx-rte-ring: var(--cgx-color-danger-soft);
}

/* ---------- 工具栏 ---------- */

.cgx-rich-text-editor__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px;
  padding: 4px 6px;
  background: var(--cgx-color-surface-2);
  border-bottom: 1px solid var(--cgx-color-border);
}

.cgx-rich-text-editor__sep {
  width: 1px;
  height: 16px;
  margin: 0 4px;
  background: var(--cgx-color-border);
}

.cgx-rich-text-editor__tool {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text-2);
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-rich-text-editor__tool:hover:not(:disabled) {
  color: var(--cgx-color-text);
  background: var(--cgx-color-fill-1, var(--cgx-color-surface));
}

.cgx-rich-text-editor__tool.cgx-is-active {
  color: var(--cgx-color-primary);
  background: var(--cgx-color-primary-soft, var(--cgx-color-surface));
  border-color: color-mix(in srgb, var(--cgx-color-primary) 30%, transparent);
}

.cgx-rich-text-editor__tool:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.cgx-rich-text-editor__tool:focus-visible {
  outline: 2px solid var(--cgx-color-primary);
  outline-offset: 1px;
}

.cgx-rich-text-editor__icon {
  width: 16px;
  height: 16px;
  overflow: visible;
}

.cgx-rich-text-editor__tool-text {
  line-height: 1;
  letter-spacing: 0.02em;
}

.cgx-rich-text-editor__tool[data-tool='bold'] .cgx-rich-text-editor__tool-text {
  font-weight: 700;
}

.cgx-rich-text-editor__tool[data-tool='italic'] .cgx-rich-text-editor__tool-text {
  font-style: italic;
}

.cgx-rich-text-editor__tool[data-tool='underline'] .cgx-rich-text-editor__tool-text {
  text-decoration: underline;
}

.cgx-rich-text-editor__tool[data-tool='strike'] .cgx-rich-text-editor__tool-text {
  text-decoration: line-through;
}

.cgx-rich-text-editor__tool[data-tool='h1'] .cgx-rich-text-editor__tool-text,
.cgx-rich-text-editor__tool[data-tool='h2'] .cgx-rich-text-editor__tool-text,
.cgx-rich-text-editor__tool[data-tool='h3'] .cgx-rich-text-editor__tool-text {
  font-size: var(--cgx-font-size-xs);
  font-weight: 600;
}

.cgx-rich-text-editor__tool[data-tool='color'] .cgx-rich-text-editor__icon {
  margin-top: -3px;
}

/* 工具栏按钮外壳（浮层定位到按钮下面） */
.cgx-rich-text-editor__tool-wrap {
  position: relative;
  display: inline-flex;
}

/* ---------- 浮层（表格选择器 / 颜色 / 行高） ---------- */

/* 位置由 placePop() 以内联 fixed 坐标算出来（这里只是默认值） */
.cgx-rich-text-editor__popover {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 10;
  max-height: calc(100vh - 16px);
  padding: 6px;
  overflow-y: auto;
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  box-shadow: 0 6px 18px rgb(0 0 0 / 0.12);
}

.cgx-rich-text-editor__table-picker-title {
  padding: 0 2px 5px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
  white-space: nowrap;
}

.cgx-rich-text-editor__table-grid {
  display: grid;
  grid-template-columns: repeat(6, 16px);
  gap: 3px;
}

.cgx-rich-text-editor__table-cell {
  width: 16px;
  height: 16px;
  padding: 0;
  background: var(--cgx-color-surface-2);
  border: 1px solid var(--cgx-color-border);
  border-radius: 2px;
  cursor: pointer;
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-rich-text-editor__table-cell.cgx-is-on {
  background: var(--cgx-color-primary-soft, var(--cgx-color-surface-2));
  border-color: var(--cgx-color-primary);
}

/* ---------- 字体颜色 ---------- */

.cgx-rich-text-editor__color-bar {
  position: absolute;
  right: 6px;
  bottom: 4px;
  left: 6px;
  height: 2px;
  border-radius: 1px;
}

.cgx-rich-text-editor__color-pop {
  width: 204px;
}

.cgx-rich-text-editor__color-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 5px;
}

.cgx-rich-text-editor__color-cell {
  height: 22px;
  padding: 0;
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: transform var(--cgx-duration-fast) var(--cgx-ease),
    box-shadow var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-rich-text-editor__color-cell:hover {
  transform: scale(1.12);
}

.cgx-rich-text-editor__color-cell.cgx-is-on {
  border-color: var(--cgx-color-primary);
  box-shadow: 0 0 0 2px var(--cgx-color-primary-soft, transparent);
}

/* 自定义颜色入口（预设屏底部一行） */
.cgx-rich-text-editor__color-more {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  height: 26px;
  margin-top: 6px;
  padding: 0 6px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-2);
  background: var(--cgx-color-surface-2);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-rich-text-editor__color-more:hover {
  color: var(--cgx-color-primary);
  border-color: var(--cgx-color-primary);
}

.cgx-rich-text-editor__color-more-chip {
  flex: none;
  width: 14px;
  height: 14px;
  border: 1px solid var(--cgx-color-border);
  border-radius: 3px;
  /* 彩虹渐变：表示“可以自选任意颜色” */
  background-image: linear-gradient(
    135deg,
    #f00,
    #ff0 30%,
    #0f0 55%,
    #0ff 70%,
    #00f 85%,
    #f0f
  );
}

.cgx-rich-text-editor__color-more-text {
  flex: 1;
  text-align: left;
}

.cgx-rich-text-editor__color-more-arrow {
  flex: none;
  width: 12px;
  height: 12px;
  opacity: 0.6;
}

/* ---------- 自选取色面板 ---------- */

.cgx-rich-text-editor__picker {
  width: 100%;
}

.cgx-rich-text-editor__picker-head {
  display: flex;
  align-items: center;
  gap: 4px;
  height: 22px;
  margin-bottom: 6px;
}

.cgx-rich-text-editor__picker-back {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  color: var(--cgx-color-text-2);
  background: transparent;
  border: 0;
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-rich-text-editor__picker-back:hover {
  color: var(--cgx-color-primary);
  background: var(--cgx-color-surface-2);
}

.cgx-rich-text-editor__picker-back svg {
  width: 14px;
  height: 14px;
}

.cgx-rich-text-editor__picker-title {
  flex: 1;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-2);
}

.cgx-rich-text-editor__picker-preview {
  flex: none;
  width: 20px;
  height: 14px;
  border: 1px solid var(--cgx-color-border);
  border-radius: 3px;
}

/* 饱和度（横）/ 明度（纵）面板：渐变底色由内联 svStyle 给（与 CgxColorPicker 一致） */
.cgx-rich-text-editor__picker-sv {
  position: relative;
  height: 96px;
  border-radius: var(--cgx-radius-sm);
  cursor: crosshair;
  touch-action: none;
}

/* 色相滑条：原生 range，样式对齐 CgxColorPicker */
.cgx-rich-text-editor__picker-hue {
  width: 100%;
  height: 10px;
  margin: 10px 0 0;
  padding: 0;
  appearance: none;
  background: linear-gradient(
    to right,
    #f00 0%,
    #ff0 17%,
    #0f0 33%,
    #0ff 50%,
    #00f 67%,
    #f0f 83%,
    #f00 100%
  );
  border-radius: var(--cgx-radius-full);
  outline: none;
  cursor: pointer;
}

.cgx-rich-text-editor__picker-hue::-webkit-slider-thumb {
  appearance: none;
  width: 14px;
  height: 14px;
  background: var(--cgx-color-surface);
  border: 2px solid var(--cgx-color-text-2);
  border-radius: 50%;
  box-shadow: var(--cgx-shadow-xs);
}

.cgx-rich-text-editor__picker-hue::-moz-range-thumb {
  width: 12px;
  height: 12px;
  background: var(--cgx-color-surface);
  border: 2px solid var(--cgx-color-text-2);
  border-radius: 50%;
}

.cgx-rich-text-editor__picker-knob {
  position: absolute;
  width: 12px;
  height: 12px;
  border: 2px solid #fff;
  border-radius: 50%;
  box-shadow: 0 0 0 1px rgb(0 0 0 / 0.25), 0 1px 3px rgb(0 0 0 / 0.3);
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.cgx-rich-text-editor__picker-row {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 8px;
}

.cgx-rich-text-editor__color-hex {
  flex: 1;
  min-width: 0;
  height: 26px;
  padding: 0 6px;
  font-family: var(--cgx-font-mono, ui-monospace, monospace);
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-sm);
  outline: none;
}

.cgx-rich-text-editor__color-hex:focus {
  border-color: var(--cgx-color-primary);
}

.cgx-rich-text-editor__color-apply {
  flex: none;
  height: 26px;
  padding: 0 8px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-primary);
  background: var(--cgx-color-surface-2);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
}

.cgx-rich-text-editor__color-apply:hover {
  border-color: var(--cgx-color-primary);
}

.cgx-rich-text-editor__pop-reset {
  width: 100%;
  height: 24px;
  margin-top: 6px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-2);
  background: var(--cgx-color-surface-2);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-rich-text-editor__pop-reset:hover {
  color: var(--cgx-color-primary);
  border-color: var(--cgx-color-primary);
}

/* ---------- 行高 ---------- */

.cgx-rich-text-editor__line-pop {
  display: grid;
  grid-template-columns: repeat(3, 44px);
  gap: 2px;
  padding: 4px;
}

.cgx-rich-text-editor__line-item {
  height: 26px;
  padding: 0 6px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-2);
  text-align: center;
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-rich-text-editor__line-item:hover {
  color: var(--cgx-color-text);
  background: var(--cgx-color-fill-1, var(--cgx-color-surface-2));
}

.cgx-rich-text-editor__line-item.cgx-is-on {
  color: var(--cgx-color-primary);
  background: var(--cgx-color-primary-soft, var(--cgx-color-surface-2));
  border-color: color-mix(in srgb, var(--cgx-color-primary) 30%, transparent);
}

/* ---------- 贴在表格上的浮动操作条 ---------- */

.cgx-rich-text-editor__table-actions {
  position: absolute;
  z-index: 12;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-sm);
  box-shadow: 0 4px 12px rgb(0 0 0 / 0.1);
}

.cgx-rich-text-editor__table-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  color: var(--cgx-color-text-2);
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-rich-text-editor__table-btn:hover {
  color: var(--cgx-color-primary);
  background: var(--cgx-color-primary-soft, var(--cgx-color-surface-2));
}

.cgx-rich-text-editor__table-btn:last-child:hover {
  color: var(--cgx-color-danger);
  background: color-mix(in srgb, var(--cgx-color-danger) 12%, transparent);
}

.cgx-rich-text-editor__table-btn .cgx-rich-text-editor__icon {
  width: 15px;
  height: 15px;
}

.cgx-rich-text-editor__file-input {
  display: none;
}

/* ---------- 链接输入条 ---------- */

.cgx-rich-text-editor__link-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 8px;
  background: var(--cgx-color-surface-2);
  border-bottom: 1px solid var(--cgx-color-border);
}

.cgx-rich-text-editor__link-input {
  flex: 1;
  min-width: 0;
  height: 28px;
  padding: 0 8px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-sm);
  outline: none;
}

.cgx-rich-text-editor__link-input:focus {
  border-color: var(--cgx-color-primary);
}

.cgx-rich-text-editor__link-btn {
  height: 28px;
  padding: 0 10px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-2);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-rich-text-editor__link-btn:hover {
  color: var(--cgx-color-primary);
  border-color: var(--cgx-color-primary);
}

.cgx-rich-text-editor__link-btn--primary {
  color: var(--cgx-color-primary);
  border-color: color-mix(in srgb, var(--cgx-color-primary) 40%, var(--cgx-color-border));
}

/* ---------- 编辑区 ---------- */

.cgx-rich-text-editor__body {
  position: relative;
  overflow: auto;
  overscroll-behavior: contain;
}

.cgx-rich-text-editor__editor {
  --cgx-rte-font: var(--cgx-font-size-md);

  padding: 10px 12px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-rte-font);
  /* 基准就是 1 倍行高：行高预设里的 1 与「默认」一致 */
  line-height: 1;
  color: var(--cgx-color-text);
  outline: none;
  word-break: break-word;
}

.cgx-rich-text-editor__editor:empty::after {
  content: '';
  display: inline-block;
}

.cgx-rich-text-editor--sm .cgx-rich-text-editor__editor {
  --cgx-rte-font: var(--cgx-font-size-sm);

  padding: 8px 10px;
}

.cgx-rich-text-editor--lg .cgx-rich-text-editor__editor {
  --cgx-rte-font: var(--cgx-font-size-lg);

  padding: 14px 16px;
}

.cgx-rich-text-editor.cgx-is-disabled .cgx-rich-text-editor__editor,
.cgx-rich-text-editor.cgx-is-readonly .cgx-rich-text-editor__editor {
  cursor: default;
}

.cgx-rich-text-editor__placeholder {
  position: absolute;
  top: 10px;
  left: 12px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-md);
  line-height: 1;
  color: var(--cgx-color-text-3);
  pointer-events: none;
  user-select: none;
}

.cgx-rich-text-editor--sm .cgx-rich-text-editor__placeholder {
  top: 8px;
  left: 10px;
  font-size: var(--cgx-font-size-sm);
}

.cgx-rich-text-editor--lg .cgx-rich-text-editor__placeholder {
  top: 14px;
  left: 16px;
  font-size: var(--cgx-font-size-lg);
}

/* 编辑区内部内容样式（内容由用户输入，不在组件作用域内） */
.cgx-rich-text-editor__editor > *:first-child {
  margin-top: 0;
}

.cgx-rich-text-editor__editor > *:last-child {
  margin-bottom: 0;
}

.cgx-rich-text-editor__editor p {
  margin: 0 0 8px;
}

.cgx-rich-text-editor__editor h1,
.cgx-rich-text-editor__editor h2,
.cgx-rich-text-editor__editor h3 {
  margin: 12px 0 6px;
  font-family: var(--cgx-font-display);
  font-weight: 600;
  line-height: 1.35;
}

/* 标题字号用固定基准算，不用 em：就算真被嵌套了也不会越乘越大 */
.cgx-rich-text-editor__editor h1 {
  font-size: calc(var(--cgx-rte-font) * 1.7);
}

.cgx-rich-text-editor__editor h2 {
  font-size: calc(var(--cgx-rte-font) * 1.35);
}

.cgx-rich-text-editor__editor h3 {
  font-size: calc(var(--cgx-rte-font) * 1.15);
}

.cgx-rich-text-editor__editor ul,
.cgx-rich-text-editor__editor ol {
  margin: 6px 0;
  padding-left: 1.5em;
}

.cgx-rich-text-editor__editor li {
  margin: 2px 0;
}

.cgx-rich-text-editor__editor blockquote {
  margin: 8px 0;
  padding: 2px 12px;
  color: var(--cgx-color-text-2);
  border-left: 3px solid var(--cgx-color-border-strong);
}

.cgx-rich-text-editor__editor pre {
  margin: 8px 0;
  padding: 8px 10px;
  overflow: auto;
  font-family: var(--cgx-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);
  font-size: calc(var(--cgx-rte-font) * 0.9);
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
  background: var(--cgx-color-fill-1, var(--cgx-color-surface-2));
  border-radius: var(--cgx-radius-sm);
}

/* 行内代码（pre 里的 code 不再叠一层背景） */
.cgx-rich-text-editor__editor code {
  padding: 1px 4px;
  font-family: var(--cgx-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);
  font-size: calc(var(--cgx-rte-font) * 0.92);
  background: var(--cgx-color-fill-1, var(--cgx-color-surface-2));
  border-radius: 3px;
}

.cgx-rich-text-editor__editor pre code {
  padding: 0;
  font-size: inherit;
  background: transparent;
  border-radius: 0;
}

.cgx-rich-text-editor__editor a {
  color: var(--cgx-color-primary);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.cgx-rich-text-editor__editor hr {
  margin: 12px 0;
  border: 0;
  border-top: 1px solid var(--cgx-color-border);
}

.cgx-rich-text-editor__editor img,
.cgx-rich-text-editor__editor video {
  display: block;
  max-width: 100%;
  margin: 8px 0;
  border-radius: var(--cgx-radius-sm);
}

.cgx-rich-text-editor__editor audio {
  display: block;
  width: 100%;
  max-width: 360px;
  margin: 8px 0;
}

/* ---------- 代码控件（行号 + 高亮 + 缩进） ---------- */

.cgx-rich-text-editor__editor pre.cgx-rich-text-editor__code {
  --cgx-rte-code-comment: var(--cgx-color-text-3);
  --cgx-rte-code-string: #2f7d4f;
  --cgx-rte-code-number: #1f6fb2;
  --cgx-rte-code-keyword: #8a5bb5;
  --cgx-rte-code-punct: var(--cgx-color-text-2);
  --cgx-rte-code-tag: #9a3b2e;
  --cgx-rte-code-attr: #1f6fb2;

  margin: 8px 0;
  padding: 0;
  overflow: hidden;
  font-size: calc(var(--cgx-rte-font) * 0.9);
  line-height: 1.6;
  white-space: normal;
  word-break: normal;
  background: var(--cgx-color-fill-1, var(--cgx-color-surface-2));
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-sm);
}

.cgx-rich-text-editor__code-src {
  display: none;
}

.cgx-rich-text-editor__code-head {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 2px;
  padding: 2px 6px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-xs);
  border-bottom: 1px solid var(--cgx-color-border);
}

/* 语言选择：自绘下拉（按钮 + 菜单） */
.cgx-rich-text-editor__code-lang {
  min-width: 0;
  max-width: 100%;
}

.cgx-rich-text-editor__code-lang-btn {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  max-width: 100%;
  height: 20px;
  padding: 0 3px 0 6px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-xs);
  line-height: 1;
  color: var(--cgx-color-text-3);
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-rich-text-editor__code-lang-btn:hover,
.cgx-rich-text-editor__code-lang-btn[aria-expanded='true'] {
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface-2);
  border-color: var(--cgx-color-border);
}

.cgx-rich-text-editor__code-lang-btn:focus-visible {
  outline: 2px solid var(--cgx-color-primary);
  outline-offset: 1px;
}

.cgx-rich-text-editor__code-lang-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cgx-rich-text-editor__code-lang-chevron {
  flex: none;
  width: 12px;
  height: 12px;
  opacity: 0.7;
  transition: transform var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-rich-text-editor__code-lang-btn[aria-expanded='true'] .cgx-rich-text-editor__code-lang-chevron {
  transform: rotate(180deg);
}

/* 菜单：控件在 overflow: hidden 的 <pre> 里，只能用 fixed 定位（坐标由脚本算） */
.cgx-rich-text-editor__code-lang-menu {
  position: fixed;
  z-index: var(--cgx-z-dropdown, 1000);
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 104px;
  max-height: 264px;
  padding: 4px;
  overflow-y: auto;
  overscroll-behavior: contain;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-sm);
  line-height: 1.2;
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  box-shadow: var(--cgx-shadow-lg);
}

.cgx-rich-text-editor__code-lang-menu[hidden] {
  display: none;
}

.cgx-rich-text-editor__code-lang-opt {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 28px;
  padding: 0 8px;
  font: inherit;
  color: var(--cgx-color-text);
  text-align: left;
  white-space: nowrap;
  background: transparent;
  border: 0;
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease),
    color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-rich-text-editor__code-lang-opt:hover {
  background: var(--cgx-color-surface-hover);
}

.cgx-rich-text-editor__code-lang-opt.cgx-is-selected {
  font-weight: 600;
  color: var(--cgx-color-primary);
  background: var(--cgx-color-primary-soft);
}

.cgx-rich-text-editor__code-lang-check {
  flex: none;
  width: 12px;
  height: 12px;
  opacity: 0;
}

.cgx-rich-text-editor__code-lang-opt.cgx-is-selected .cgx-rich-text-editor__code-lang-check {
  opacity: 1;
}

/* 头部右侧的复制 / 删除图标按钮 */
.cgx-rich-text-editor__code-act {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 20px;
  padding: 0;
  color: var(--cgx-color-text-3);
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-rich-text-editor__code-act:hover {
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface-2);
  border-color: var(--cgx-color-border);
}

.cgx-rich-text-editor__code-act svg {
  width: 13px;
  height: 13px;
}

.cgx-rich-text-editor__code-ico-check {
  display: none;
}

.cgx-rich-text-editor__code-act[data-copied] .cgx-rich-text-editor__code-ico-copy {
  display: none;
}

.cgx-rich-text-editor__code-act[data-copied] .cgx-rich-text-editor__code-ico-check {
  display: block;
  color: var(--cgx-color-success, #2f9e44);
}

.cgx-rich-text-editor__code-act--remove:hover {
  color: var(--cgx-color-danger, #e03131);
  border-color: color-mix(in srgb, var(--cgx-color-danger, #e03131) 45%, var(--cgx-color-border));
}

.cgx-rich-text-editor__code-body {
  display: flex;
  align-items: stretch;
}

.cgx-rich-text-editor__code-gutter {
  flex: none;
  padding: 8px 0;
  font-family: var(--cgx-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);
  font-size: inherit;
  line-height: inherit;
  color: var(--cgx-color-text-3);
  text-align: right;
  user-select: none;
  opacity: 0.7;
}

.cgx-rich-text-editor__code-ln {
  display: block;
  min-width: 2.2em;
  padding: 0 8px 0 6px;
}

.cgx-rich-text-editor__code-area {
  position: relative;
  flex: 1;
  min-width: 0;
}

.cgx-rich-text-editor__editor .cgx-rich-text-editor__code-hl,
.cgx-rich-text-editor__editor .cgx-rich-text-editor__code-input {
  margin: 0;
  padding: 8px 10px 8px 0;
  font-family: var(--cgx-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);
  font-size: inherit;
  line-height: inherit;
  white-space: pre;
  word-break: normal;
  tab-size: 2;
  border: 0;
}

/* 高亮层在下（只看颜色），透明文字的 textarea 在上（负责光标与选区） */
.cgx-rich-text-editor__editor .cgx-rich-text-editor__code-hl {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  overflow: hidden;
  color: var(--cgx-color-text);
  background: transparent;
  pointer-events: none;
}

.cgx-rich-text-editor__editor .cgx-rich-text-editor__code-hl code {
  display: block;
  min-width: max-content;
  padding: 0;
  font: inherit;
  background: transparent;
}

.cgx-rich-text-editor__editor .cgx-rich-text-editor__code-input {
  position: relative;
  display: block;
  width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  color: transparent;
  caret-color: var(--cgx-color-text);
  background: transparent;
  resize: none;
  outline: none;
}

.cgx-rich-text-editor__code-input::selection {
  background: color-mix(in srgb, var(--cgx-color-primary) 28%, transparent);
}

.cgx-rich-text-editor__t-comment {
  color: var(--cgx-rte-code-comment);
}

.cgx-rich-text-editor__t-string {
  color: var(--cgx-rte-code-string);
}

.cgx-rich-text-editor__t-number {
  color: var(--cgx-rte-code-number);
}

.cgx-rich-text-editor__t-keyword {
  color: var(--cgx-rte-code-keyword);
}

.cgx-rich-text-editor__t-punct {
  color: var(--cgx-rte-code-punct);
}

.cgx-rich-text-editor__t-tag {
  color: var(--cgx-rte-code-tag);
}

.cgx-rich-text-editor__t-attr {
  color: var(--cgx-rte-code-attr);
}

/* ---------- 表格 ---------- */

.cgx-rich-text-editor__editor table {
  width: 100%;
  margin: 10px 0;
  font-size: calc(var(--cgx-rte-font) * 0.95);
  border-collapse: collapse;
  table-layout: fixed;
}

.cgx-rich-text-editor__editor th,
.cgx-rich-text-editor__editor td {
  min-width: 40px;
  padding: 6px 8px;
  text-align: left;
  vertical-align: top;
  border: 1px solid var(--cgx-color-border);
}

.cgx-rich-text-editor__editor th {
  font-weight: 600;
}

/* 底色只给表头行：新加的行 / 列不会跟着带上背景 */
.cgx-rich-text-editor__editor thead th {
  background: var(--cgx-color-surface-2);
}

.cgx-rich-text-editor__editor th:focus,
.cgx-rich-text-editor__editor td:focus {
  outline: none;
}

/* ---------- 上传占位 ---------- */

.cgx-rich-text-editor__uploading {
  display: inline-flex;
  align-items: center;
  padding: 1px 8px;
  margin: 0 2px;
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-2);
  background: var(--cgx-color-surface-2);
  border: 1px dashed var(--cgx-color-border-strong);
  border-radius: var(--cgx-radius-sm);
  user-select: none;
}

/* ---------- 字数统计 ---------- */

.cgx-rich-text-editor__footer {
  display: flex;
  justify-content: flex-end;
  padding: 4px 10px 6px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
  border-top: 1px solid var(--cgx-color-border);
}

.cgx-rich-text-editor__count.cgx-is-over {
  color: var(--cgx-color-danger);
}
</style>
