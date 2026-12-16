<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useClipboard } from '../../composables/use-clipboard'
import { addUnit } from '../../utils'

defineOptions({ name: 'CgxCodeBlock' })

const props = withDefaults(
  defineProps<{
    /** 代码文本 */
    code?: string
    /** 语言：js / ts / json / html / css / bash / text */
    language?: string
    /** 顶部显示的文件名 */
    filename?: string
    showLineNumbers?: boolean
    copyable?: boolean
    /** 内容区最大高度，超出滚动 */
    maxHeight?: number | string
    /** 长行自动换行（默认横向滚动） */
    wrap?: boolean
    /** 需要高亮的行号（从 1 开始） */
    highlightLines?: number[]
  }>(),
  {
    code: '',
    language: 'text',
    showLineNumbers: true,
    copyable: true,
    wrap: false,
  },
)

const { b, e, is, join } = useNamespace('code-block')

const { copy, copied } = useClipboard()

/* ---------------- 词法切分（零依赖的极简高亮） ---------------- */

type TokenType = 'plain' | 'comment' | 'string' | 'number' | 'keyword' | 'punct' | 'tag' | 'attr'

interface Token {
  type: TokenType
  text: string
}

interface Rule {
  type: TokenType
  re: RegExp
}

const JS_KEYWORDS =
  /\b(?:const|let|var|function|return|if|else|for|while|new|class|import|export|from|default|async|await|type|interface|extends|implements|true|false|null|undefined|typeof|in|of|this|try|catch|finally|throw|switch|case|break|continue|do|void|as|enum|readonly|public|private|protected|static|yield|delete|instanceof|super)\b/y

const JS_RULES: Rule[] = [
  { type: 'comment', re: /\/\/[^\n]*|\/\*[\s\S]*?\*\//y },
  { type: 'string', re: /'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\[\s\S]|[^`\\])*`/y },
  { type: 'number', re: /\b(?:0[xXbBoO][\da-fA-F]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?)\b/y },
  { type: 'keyword', re: JS_KEYWORDS },
  { type: 'punct', re: /=>|[{}()[\];,.:?=+\-*/%<>!&|^~]+/y },
  { type: 'plain', re: /[A-Za-z_$][\w$]*/y },
]

const HTML_RULES: Rule[] = [
  { type: 'comment', re: /<!--[\s\S]*?-->/y },
  { type: 'tag', re: /<\/?[A-Za-z][\w:-]*|\/?>/y },
  { type: 'attr', re: /[A-Za-z_:][\w:.-]*(?=\s*=)/y },
  { type: 'string', re: /"[^"]*"|'[^']*'/y },
  { type: 'punct', re: /=/y },
]

const CSS_RULES: Rule[] = [
  { type: 'comment', re: /\/\*[\s\S]*?\*\//y },
  { type: 'string', re: /"[^"]*"|'[^']*'/y },
  { type: 'keyword', re: /@[\w-]+/y },
  { type: 'attr', re: /[-A-Za-z_][\w-]*(?=\s*:)/y },
  {
    type: 'number',
    re: /#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|em|rem|%|vh|vw|s|ms|deg|fr)?\b/y,
  },
  { type: 'punct', re: /[{}();:,>+~*]/y },
]

const BASH_RULES: Rule[] = [
  { type: 'comment', re: /#[^\n]*/y },
  { type: 'string', re: /"(?:\\.|[^"])*"|'[^']*'/y },
  {
    type: 'keyword',
    re: /\b(?:npm|npx|pnpm|yarn|node|git|cd|ls|echo|export|sudo|curl|mkdir|rm|cp|mv|cat)\b/y,
  },
  { type: 'punct', re: /[|&;<>$()]/y },
]

const rulesFor = (language: string): Rule[] => {
  const l = (language || '').toLowerCase()
  if (['html', 'vue', 'xml', 'svg'].includes(l)) return HTML_RULES
  if (['css', 'scss', 'less'].includes(l)) return CSS_RULES
  if (['bash', 'sh', 'shell', 'zsh', 'powershell', 'ps1'].includes(l)) return BASH_RULES
  if (['js', 'javascript', 'jsx', 'ts', 'typescript', 'tsx', 'json'].includes(l)) return JS_RULES
  return []
}

const tokenize = (code: string, rules: Rule[]): Token[] => {
  if (!code) return []
  if (!rules.length) return [{ type: 'plain', text: code }]
  const out: Token[] = []
  let index = 0
  let plainFrom = 0
  const flushPlain = (end: number) => {
    if (end > plainFrom) out.push({ type: 'plain', text: code.slice(plainFrom, end) })
  }
  while (index < code.length) {
    let matched = false
    for (const rule of rules) {
      rule.re.lastIndex = index
      const m = rule.re.exec(code)
      if (m && m[0].length) {
        flushPlain(index)
        out.push({ type: rule.type, text: m[0] })
        index += m[0].length
        plainFrom = index
        matched = true
        break
      }
    }
    if (!matched) index += 1
  }
  flushPlain(code.length)
  return out
}

/** 按行切好的 token 二维数组，模板里一层 v-for 就够 */
const lines = computed<Token[][]>(() => {
  const source = (props.code ?? '').replace(/\n$/, '')
  const out: Token[][] = [[]]
  for (const tk of tokenize(source, rulesFor(props.language))) {
    const parts = tk.text.split('\n')
    for (let i = 0; i < parts.length; i++) {
      if (i > 0) out.push([])
      if (parts[i]) out[out.length - 1].push({ type: tk.type, text: parts[i] })
    }
  }
  return out
})

const classes = computed(() =>
  join(b(), is('wrap', props.wrap), is('with-header', !!props.filename || props.copyable)),
)

const bodyStyle = computed(() => ({ maxHeight: addUnit(props.maxHeight) }))

const highlighted = (line: number) => (props.highlightLines ?? []).includes(line)

const onCopy = () => {
  void copy(props.code ?? '')
}
</script>

<template>
  <div :class="classes">
    <header v-if="filename || copyable" :class="e('header')">
      <span :class="e('filename')">{{ filename }}</span>
      <span :class="e('lang')">{{ language }}</span>
      <button
        v-if="copyable"
        type="button"
        :class="join(e('copy'), is('copied', copied))"
        :aria-label="copied ? '已复制' : '复制代码'"
        @click="onCopy"
      >
        {{ copied ? '已复制' : '复制' }}
      </button>
    </header>

    <div :class="e('body')" :style="bodyStyle">
      <pre :class="e('pre')"><code :class="e('code')"><span v-for="(line, i) in lines" :key="i" :class="join(e('line'), is('hl', highlighted(i + 1)))"><span v-if="showLineNumbers" :class="e('ln')" aria-hidden="true">{{ i + 1 }}</span><span :class="e('text')"><span v-for="(tk, j) in line" :key="j" :class="e(`t-${tk.type}`)">{{ tk.text }}</span></span></span></code></pre>
    </div>
  </div>
</template>

<style>
.cgx-code-block {
  --cgx-code-bg: var(--cgx-color-fill-1, #faf7f2);
  --cgx-code-key: #9a3b2e;
  --cgx-code-string: #2f7d4f;
  --cgx-code-number: #1f6fb2;
  --cgx-code-keyword: #8a5bb5;
  --cgx-code-comment: var(--cgx-color-text-3);
  --cgx-code-punct: var(--cgx-color-text-2);

  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
  font-family: var(--cgx-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);
  font-size: var(--cgx-font-size-sm);
  line-height: 1.7;
  color: var(--cgx-color-text);
  background: var(--cgx-code-bg);
  border: 1px solid var(--cgx-color-border-2, var(--cgx-color-border));
  border-radius: var(--cgx-radius-md);
}

.cgx-code-block__header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 10px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
  border-bottom: 1px solid var(--cgx-color-border-2, var(--cgx-color-border));
}

.cgx-code-block__filename {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.cgx-code-block__lang {
  flex: none;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  opacity: 0.7;
}

.cgx-code-block__copy {
  flex: none;
  padding: 1px 8px;
  font-family: inherit;
  font-size: inherit;
  color: var(--cgx-color-text-2);
  background: transparent;
  border: 1px solid var(--cgx-color-border-2, var(--cgx-color-border));
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-code-block__copy:hover {
  color: var(--cgx-color-primary);
  border-color: var(--cgx-color-primary-border, var(--cgx-color-primary));
}

.cgx-code-block__copy.cgx-is-copied {
  color: var(--cgx-color-success);
  border-color: var(--cgx-color-success);
}

.cgx-code-block__body {
  overflow: auto;
  overscroll-behavior: contain;
}

.cgx-code-block__pre {
  margin: 0;
  padding: 10px 0;
}

.cgx-code-block__code {
  display: block;
  min-width: max-content;
}

.cgx-code-block__line {
  display: flex;
  gap: 10px;
  padding: 0 12px 0 0;
}

.cgx-code-block.cgx-is-wrap .cgx-code-block__code {
  min-width: 0;
}

.cgx-code-block.cgx-is-wrap .cgx-code-block__text {
  white-space: pre-wrap;
  word-break: break-word;
}

.cgx-code-block__line.cgx-is-hl {
  background: color-mix(in srgb, var(--cgx-color-primary) 10%, transparent);
}

.cgx-code-block__ln {
  flex: none;
  width: 2.4em;
  padding-right: 10px;
  color: var(--cgx-color-text-3);
  text-align: right;
  user-select: none;
  opacity: 0.72;
}

.cgx-code-block__text {
  white-space: pre;
}

.cgx-code-block__t-comment {
  color: var(--cgx-code-comment);
  font-style: italic;
}

.cgx-code-block__t-string {
  color: var(--cgx-code-string);
}

.cgx-code-block__t-number {
  color: var(--cgx-code-number);
}

.cgx-code-block__t-keyword {
  color: var(--cgx-code-keyword);
}

.cgx-code-block__t-tag {
  color: var(--cgx-code-key);
}

.cgx-code-block__t-attr {
  color: var(--cgx-code-number);
}

.cgx-code-block__t-punct {
  color: var(--cgx-code-punct);
}
</style>
