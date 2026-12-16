/** 富文本编辑器里的「代码控件」：行号 + 语法高亮 + 缩进（Tab / Shift+Tab / Enter 自动缩进）
 *
 * 结构（全部挂在 contenteditable=false 的 <pre> 里，真值放在隐藏的 <code> 里）：
 *   <pre data-rte-code="1" data-lang="js">
 *     <code>原始代码</code>              ← 导出 / 字数统计都读它
 *     <div> 头部（语言选择）+ 行号列 + 高亮层 + <textarea> 输入层 </div>
 *   </pre>
 * 导出时由 serializeCodeWidget 还原成 <pre><code>…</code></pre>。
 */
import { CODE_LANGUAGES, detectLanguage, rulesFor, tokenize } from '../code-block/tokenize'
import type { Token } from '../code-block/tokenize'

export const CODE_ATTR = 'data-rte-code'
/** 生成出来的装饰节点（行号 / 高亮层）打这个标记，字数统计与选区逻辑会跳过 */
export const IGNORE_ATTR = 'data-rte-ignore'

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) =>
    c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '"' ? '&quot;' : '&#39;',
  )

/** 按行切 token（保留末尾空行，行号才对得上 textarea） */
const tokenizeLines = (code: string, lang: string): Token[][] => {
  const out: Token[][] = [[]]
  for (const tk of tokenize(code, rulesFor(lang))) {
    const parts = tk.text.split('\n')
    for (let i = 0; i < parts.length; i++) {
      if (i > 0) out.push([])
      if (parts[i]) out[out.length - 1].push({ type: tk.type, text: parts[i] })
    }
  }
  return out
}

/** 注意：这里不能写成 `node is HTMLElement` 的类型谓词，
 *  否则 Element 在「不是代码控件」的分支里会被收窄成 never */
export const isCodeWidget = (node: Node | null | undefined): boolean =>
  !!node && node.nodeType === 1 && (node as HTMLElement).hasAttribute(CODE_ATTR)

/** 从节点往上找代码控件（限定在 root 内） */
export const closestCodeWidget = (
  node: Node | null | undefined,
  root: HTMLElement | null,
): HTMLElement | null => {
  let cur: Node | null = node ?? null
  while (cur && cur !== root) {
    if (isCodeWidget(cur)) return cur as HTMLElement
    cur = cur.parentNode
  }
  return null
}

/** 是不是代码控件里的 textarea */
export const isCodeInput = (node: unknown): node is HTMLTextAreaElement =>
  !!node &&
  (node as HTMLElement).nodeType === 1 &&
  (node as HTMLElement).tagName === 'TEXTAREA' &&
  !!(node as HTMLElement).closest(`[${CODE_ATTR}]`)

/** 语言选择器 */
export const isCodeLangSelect = (node: unknown): node is HTMLSelectElement =>
  !!node &&
  (node as HTMLElement).nodeType === 1 &&
  (node as HTMLElement).tagName === 'SELECT' &&
  !!(node as HTMLElement).closest(`[${CODE_ATTR}]`)

/** 取代码控件的原始代码（隐藏的 <code> 是真值） */
export const codeOf = (pre: HTMLElement): string => {
  const src = pre.querySelector(':scope > code')
  return (src?.textContent ?? '').replace(/\r\n?/g, '\n').replace(/\u200b/g, '')
}

/** 重画行号 / 高亮层，并把 textarea 撑到内容高度 */
export const renderCodeWidget = (pre: HTMLElement, prefix: string): void => {
  const input = pre.querySelector(`.${prefix}__code-input`) as HTMLTextAreaElement | null
  const src = pre.querySelector(':scope > code')
  const gutter = pre.querySelector(`.${prefix}__code-gutter`)
  const hlCode = pre.querySelector(`.${prefix}__code-hl code`)
  const code = input ? input.value.replace(/\r\n?/g, '\n') : codeOf(pre)
  const lang = pre.getAttribute('data-lang') || 'text'

  if (src && src.textContent !== code) src.textContent = code

  const lines = tokenizeLines(code, lang)
  if (hlCode) {
    hlCode.innerHTML = lines
      .map((line) =>
        line
          .map((tk) => `<span class="${prefix}__t-${tk.type}">${escapeHtml(tk.text)}</span>`)
          .join(''),
      )
      .join('\n')
  }
  if (gutter) {
    gutter.innerHTML = lines
      .map((_, i) => `<span class="${prefix}__code-ln">${i + 1}</span>`)
      .join('')
  }
  if (input) {
    input.style.height = 'auto'
    const sh = input.scrollHeight
    if (sh > 0) {
      input.style.height = `${sh}px`
    } else {
      // 还没挂到文档上（或组件在隐藏容器里）时量不到，按行数估一个
      const cs = getComputedStyle(input)
      const lh = parseFloat(cs.lineHeight) || 20
      const pad = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0)
      input.style.height = `${lines.length * lh + pad}px`
    }
    // 长行横向滚动时把高亮层一起挪
    const hl = pre.querySelector(`.${prefix}__code-hl`) as HTMLElement | null
    if (hlCode) (hlCode as HTMLElement).style.transform = `translateX(${-input.scrollLeft}px)`
    if (hl) hl.scrollLeft = 0
  }
}

/** 造一个代码控件 */
export const createCodeWidget = (prefix: string, code = '', lang?: string): HTMLElement => {
  const value = code.replace(/\r\n?/g, '\n')
  const language = lang || detectLanguage(value)

  const pre = document.createElement('pre')
  pre.className = `${prefix}__code`
  pre.setAttribute(CODE_ATTR, '1')
  pre.setAttribute('contenteditable', 'false')
  pre.setAttribute('data-lang', language)

  const src = document.createElement('code')
  src.className = `${prefix}__code-src`
  src.textContent = value

  const box = document.createElement('div')
  box.className = `${prefix}__code-box`

  const head = document.createElement('div')
  head.className = `${prefix}__code-head`
  head.setAttribute(IGNORE_ATTR, '1')
  const select = document.createElement('select')
  select.className = `${prefix}__code-lang`
  select.setAttribute('aria-label', '代码语言')
  const langs = CODE_LANGUAGES.some((l) => l.value === language)
    ? CODE_LANGUAGES
    : [...CODE_LANGUAGES, { value: language, label: language.toUpperCase() }]
  for (const item of langs) {
    const option = document.createElement('option')
    option.value = item.value
    option.textContent = item.label
    select.appendChild(option)
  }
  select.value = language
  head.appendChild(select)

  const body = document.createElement('div')
  body.className = `${prefix}__code-body`

  const gutter = document.createElement('div')
  gutter.className = `${prefix}__code-gutter`
  gutter.setAttribute(IGNORE_ATTR, '1')
  gutter.setAttribute('aria-hidden', 'true')

  const area = document.createElement('div')
  area.className = `${prefix}__code-area`

  const hl = document.createElement('pre')
  hl.className = `${prefix}__code-hl`
  hl.setAttribute(IGNORE_ATTR, '1')
  hl.setAttribute('aria-hidden', 'true')
  const hlCode = document.createElement('code')
  hl.appendChild(hlCode)

  const input = document.createElement('textarea')
  input.className = `${prefix}__code-input`
  input.spellcheck = false
  // rows=1：height:auto 时按 1 行算，内容有几行就撑多高
  input.rows = 1
  input.setAttribute('wrap', 'off')
  input.setAttribute('autocapitalize', 'off')
  input.setAttribute('autocomplete', 'off')
  input.setAttribute('aria-label', '代码内容')
  input.value = value

  area.append(hl, input)
  body.append(gutter, area)
  box.append(head, body)
  pre.append(src, box)

  // 横向滚动时高亮层跟着走
  input.addEventListener('scroll', () => {
    hlCode.style.transform = `translateX(${-input.scrollLeft}px)`
  })

  renderCodeWidget(pre, prefix)
  return pre
}

/** 导出成干净的 <pre><code>…</code></pre>（data-lang 保留，方便下次进来还按原语言高亮） */
export const serializeCodeWidget = (pre: HTMLElement): HTMLElement => {
  const clean = document.createElement('pre')
  const code = document.createElement('code')
  code.textContent = codeOf(pre)
  clean.appendChild(code)
  const lang = pre.getAttribute('data-lang')
  if (lang && lang !== 'text') clean.setAttribute('data-lang', lang)
  return clean
}
