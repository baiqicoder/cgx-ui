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
import { zhCN } from '../config-provider/locales'

export const CODE_ATTR = 'data-rte-code'

/** 代码块挂件的文案：由 RichTextEditor 按当前语言写入 */
export interface CodeWidgetLabels {
  lang: string
  copy: string
  copied: string
  remove: string
  content: string
  plainText: string
}

let codeLabels: CodeWidgetLabels = {
  lang: zhCN.codeLang,
  copy: zhCN.codeCopy,
  copied: zhCN.codeCopied,
  remove: zhCN.codeRemove,
  content: zhCN.codeContent,
  plainText: zhCN.plainText,
}

export const setCodeWidgetLabels = (next: Partial<CodeWidgetLabels>) => {
  codeLabels = { ...codeLabels, ...next }
}
/** 生成出来的装饰节点（行号 / 高亮层）打这个标记，字数统计与选区逻辑会跳过 */
export const IGNORE_ATTR = 'data-rte-ignore'

/** 头部两个图标按钮的 svg（类名要带 BEM 前缀，所以做成工厂函数） */
const iconCopy = (p: string) =>
  `<svg class="${p}__code-ico-copy" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 5.5A1.5 1.5 0 0 0 13.5 4h-8A1.5 1.5 0 0 0 4 5.5v8A1.5 1.5 0 0 0 5.5 15"/></svg>`
const iconCheck = (p: string) =>
  `<svg class="${p}__code-ico-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 13 4 4 10-10"/></svg>`
const ICON_TRASH = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 12.5h9L17.5 7"/></svg>`
/** 语言下拉的箭头 / 选中对勾 */
const iconChevron = (p: string) =>
  `<svg class="${p}__code-lang-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.6 6.4 8 9.8l3.4-3.4"/></svg>`
const iconOptCheck = (p: string) =>
  `<svg class="${p}__code-lang-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3.6 8.4 2.8 2.8 6-6"/></svg>`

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

/** 当前打开着的语言下拉（一次只开一个；编辑器失焦 / 切到别的浮层时用它收尾） */
let openLangMenu: { menu: HTMLElement; close: () => void } | null = null

/** 关掉当前打开的语言下拉 */
export const closeCodeLangMenu = () => openLangMenu?.close()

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
  // 语言选择：自绘下拉（原生 <select> 的样子跟组件完全不搭）
  const langs = (CODE_LANGUAGES.some((l) => l.value === language)
    ? CODE_LANGUAGES
    : [...CODE_LANGUAGES, { value: language, label: language.toUpperCase() }]
  ).map((l) => (l.value === 'text' ? { ...l, label: codeLabels.plainText } : l))

  const langWrap = document.createElement('div')
  langWrap.className = `${prefix}__code-lang`

  const langBtn = document.createElement('button')
  langBtn.type = 'button'
  langBtn.className = `${prefix}__code-lang-btn`
  langBtn.title = codeLabels.lang
  langBtn.setAttribute('aria-haspopup', 'listbox')
  langBtn.setAttribute('aria-expanded', 'false')
  langBtn.innerHTML = `<span class="${prefix}__code-lang-label"></span>${iconChevron(prefix)}`
  const langLabel = langBtn.querySelector(`.${prefix}__code-lang-label`) as HTMLElement

  const menu = document.createElement('div')
  menu.className = `${prefix}__code-lang-menu`
  menu.setAttribute('role', 'listbox')
  menu.hidden = true

  /** 菜单贴到按钮下方；下面放不下就翻到上方，横向夹在视口内（控件在 overflow: hidden 里，只能用 fixed） */
  const placeLangMenu = () => {
    const r = langBtn.getBoundingClientRect()
    const m = menu.getBoundingClientRect()
    const gap = 4
    const pad = 8
    let top = r.bottom + gap
    if (top + m.height > window.innerHeight - pad) top = Math.max(pad, r.top - gap - m.height)
    let left = r.right - m.width
    left = Math.max(pad, Math.min(left, window.innerWidth - m.width - pad))
    menu.style.top = `${top}px`
    menu.style.left = `${left}px`
  }

  const onDocDown = (event: Event) => {
    const t = event.target as Node | null
    if (t && (menu.contains(t) || langBtn.contains(t))) return
    closeLangMenu()
  }
  const onDocKey = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return
    event.preventDefault()
    event.stopPropagation()
    closeLangMenu()
    langBtn.focus()
  }
  const onWinView = () => {
    if (!menu.isConnected) return closeLangMenu()
    placeLangMenu()
  }

  function closeLangMenu() {
    if (menu.hidden) return
    menu.hidden = true
    langBtn.setAttribute('aria-expanded', 'false')
    document.removeEventListener('mousedown', onDocDown, true)
    document.removeEventListener('keydown', onDocKey, true)
    window.removeEventListener('resize', onWinView)
    window.removeEventListener('scroll', onWinView, true)
    if (openLangMenu?.menu === menu) openLangMenu = null
  }

  const openLangMenuHere = () => {
    if (openLangMenu && openLangMenu.menu !== menu) openLangMenu.close()
    menu.hidden = false
    langBtn.setAttribute('aria-expanded', 'true')
    placeLangMenu()
    openLangMenu = { menu, close: closeLangMenu }
    document.addEventListener('mousedown', onDocDown, true)
    document.addEventListener('keydown', onDocKey, true)
    window.addEventListener('resize', onWinView)
    window.addEventListener('scroll', onWinView, true)
  }

  const updateLangUi = () => {
    const cur = pre.getAttribute('data-lang') || 'text'
    langLabel.textContent = langs.find((l) => l.value === cur)?.label ?? cur.toUpperCase()
    for (const opt of Array.from(menu.children) as HTMLElement[]) {
      const on = opt.dataset.lang === cur
      opt.setAttribute('aria-selected', on ? 'true' : 'false')
      opt.classList.toggle('cgx-is-selected', on)
    }
  }

  for (const item of langs) {
    const opt = document.createElement('button')
    opt.type = 'button'
    opt.className = `${prefix}__code-lang-opt`
    opt.setAttribute('role', 'option')
    opt.dataset.lang = item.value
    opt.innerHTML = `<span class="${prefix}__code-lang-opt-label">${escapeHtml(item.label)}</span>${iconOptCheck(prefix)}`
    opt.addEventListener('click', (event) => {
      event.preventDefault()
      closeLangMenu()
      if (pre.getAttribute('data-lang') === item.value) return
      pre.setAttribute('data-lang', item.value)
      renderCodeWidget(pre, prefix)
      updateLangUi()
      // 语言变了也算内容变了：通知编辑器同步 + 记一步历史
      pre.dispatchEvent(new Event('input', { bubbles: true }))
    })
    menu.appendChild(opt)
  }

  langBtn.addEventListener('click', (event) => {
    event.preventDefault()
    if (menu.hidden) openLangMenuHere()
    else closeLangMenu()
  })

  updateLangUi()
  langWrap.append(langBtn, menu)
  head.appendChild(langWrap)

  const actBtn = (cls: string, title: string, svg: string) => {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = `${prefix}__code-act ${prefix}__code-act--${cls}`
    btn.title = title
    btn.setAttribute('aria-label', title)
    btn.innerHTML = svg
    head.appendChild(btn)
    return btn
  }

  // 复制代码
  const copyBtn = actBtn('copy', codeLabels.copy, iconCopy(prefix) + iconCheck(prefix))
  copyBtn.addEventListener('click', (event) => {
    event.preventDefault()
    const text = codeOf(pre)
    // 反馈先给（clipboard 在部分宿主里会一直 pending，不能等它）
    const flash = () => {
      copyBtn.setAttribute('data-copied', '1')
      copyBtn.title = codeLabels.copied
      setTimeout(() => {
        copyBtn.removeAttribute('data-copied')
        copyBtn.title = codeLabels.copy
      }, 1200)
    }
    const fallback = () => {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      try {
        document.execCommand('copy')
      } catch {
        // 复制不了就算了，不报错
      }
      ta.remove()
      flash()
    }
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(fallback)
    } else {
      fallback()
    }
    flash()
  })

  // 删除整个代码块（自己拔掉节点后通知编辑器重新同步）
  const removeBtn = actBtn('remove', codeLabels.remove, ICON_TRASH)
  removeBtn.addEventListener('click', (event) => {
    event.preventDefault()
    const host = pre.parentElement
    const prev = pre.previousElementSibling
    const next = pre.nextElementSibling
    pre.remove()
    host?.focus?.()
    const sel = window.getSelection()
    const anchor = prev ?? next
    if (anchor && sel) {
      const range = document.createRange()
      if (prev) {
        range.selectNodeContents(prev)
        range.collapse(false)
      } else {
        range.setStart(anchor, 0)
        range.collapse(true)
      }
      sel.removeAllRanges()
      sel.addRange(range)
    }
    host?.dispatchEvent(new Event('input', { bubbles: true }))
  })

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
  input.setAttribute('aria-label', codeLabels.content)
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
