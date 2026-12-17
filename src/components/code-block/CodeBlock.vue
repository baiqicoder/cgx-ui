<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { useClipboard } from '../../composables/use-clipboard'
import { addUnit } from '../../utils'
import { highlightLines } from './tokenize'
import type { Token } from './tokenize'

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
const { locale } = useLocale()

const { copy, copied } = useClipboard()

/* ---------------- 高亮（词法规则在 ./tokenize.ts，富文本编辑器的代码块也用它） ---------------- */

/** 按行切好的 token 二维数组，模板里一层 v-for 就够 */
const lines = computed<Token[][]>(() => highlightLines(props.code ?? '', props.language))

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
        :aria-label="copied ? locale.copied : locale.codeCopy"
        @click="onCopy"
      >
        {{ copied ? locale.copied : locale.copy }}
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
