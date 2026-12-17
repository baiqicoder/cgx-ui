/** 极简词法切分：零依赖的代码高亮（CgxCodeBlock 与富文本编辑器的代码块共用） */
import { zhCN } from '../config-provider/locales'

export type TokenType =
  | 'plain'
  | 'comment'
  | 'string'
  | 'number'
  | 'keyword'
  | 'punct'
  | 'tag'
  | 'attr'

export interface Token {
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

export const rulesFor = (language: string): Rule[] => {
  const l = (language || '').toLowerCase()
  if (['html', 'vue', 'xml', 'svg'].includes(l)) return HTML_RULES
  if (['css', 'scss', 'less'].includes(l)) return CSS_RULES
  if (['bash', 'sh', 'shell', 'zsh', 'powershell', 'ps1'].includes(l)) return BASH_RULES
  if (['js', 'javascript', 'jsx', 'ts', 'typescript', 'tsx', 'json'].includes(l)) return JS_RULES
  return []
}

export const tokenize = (code: string, rules: Rule[]): Token[] => {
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
export const highlightLines = (code: string, language: string): Token[][] => {
  const source = (code ?? '').replace(/\n$/, '')
  const out: Token[][] = [[]]
  for (const tk of tokenize(source, rulesFor(language))) {
    const parts = tk.text.split('\n')
    for (let i = 0; i < parts.length; i++) {
      if (i > 0) out.push([])
      if (parts[i]) out[out.length - 1].push({ type: tk.type, text: parts[i] })
    }
  }
  return out
}

/** 高亮支持的语言（代码块的语言选择器用） */
export const CODE_LANGUAGES: { value: string; label: string }[] = [
  { value: 'text', label: zhCN.plainText },
  { value: 'js', label: 'JavaScript' },
  { value: 'ts', label: 'TypeScript' },
  { value: 'json', label: 'JSON' },
  { value: 'html', label: 'HTML' },
  { value: 'vue', label: 'Vue' },
  { value: 'css', label: 'CSS' },
  { value: 'bash', label: 'Bash' },
]

/** 按内容猜语言（用户没指定时用） */
export const detectLanguage = (code: string): string => {
  const src = code ?? ''
  if (!src.trim()) return 'text'
  if (/<!--|<\/?(?:div|span|p|template|section|ul|li|a|img|table|script)\b/i.test(src)) {
    return /<template>|<script/i.test(src) ? 'vue' : 'html'
  }
  if (/^\s*#!|\b(?:npm|pnpm|yarn|npx|git|curl|echo)\s|\$\s+\w/m.test(src)) return 'bash'
  if (/[.#][\w-]+[^{}]*\{[^}]*:[^}]*\}/.test(src)) return 'css'
  if (/^\s*[{[]/.test(src) && /"\s*:/.test(src)) return 'json'
  if (
    /\b(?:const|let|var|function|=>|import|export|return|class|interface|type)\b/.test(src) ||
    /(?:^|\n)\s*\/\//.test(src)
  ) {
    return /\b(?:interface|type\s+\w+\s*=|:\s*(?:string|number|boolean)\b|as\s+\w)/.test(src)
      ? 'ts'
      : 'js'
  }
  return 'text'
}
