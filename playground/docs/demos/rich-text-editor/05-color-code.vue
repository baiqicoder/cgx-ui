<!-- 字体颜色 / 行高 / 代码块 -->
<!-- 颜色浮层：12 色色板 + 「自定义颜色」→ 自绘 HSV 面板（SV 方块 + 色相滑条 + hex 输入，与 CgxColorPicker 同款）；行高以 1 倍为基准（默认就是 1 倍）；代码块是有行号、语法高亮、Tab / Shift+Tab 缩进、Enter 自动缩进的代码控件，头部右侧是自绘语言下拉（不是原生 select）+ 复制代码 + 删除代码块，导出成 <pre data-lang><code>…</code></pre>。工具栏的撤销 / 重做走自己的快照栈：代码里打字、切语言、删代码块都能撤。 -->
<template>
  <div style="max-width: 640px">
    <CgxRichTextEditor v-model="html" placeholder="试试颜色、行高和代码" />
    <pre :style="outStyle">{{ html }}</pre>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const html = ref(
  '<p style="line-height: 1.5">那句<span style="color: #e03131">「晚点再说」</span>，后来真的没有再说。</p>' +
    '<p>执行 <code>npm run build</code> 打包，日志里会打出组件数量。</p>' +
    '<pre data-lang="js"><code>const list = [1, 2, 3]\nconsole.log(list.length)</code></pre>',
)

const outStyle =
  'margin-top: 10px; padding: 8px 10px; font-size: 12px; line-height: 1.6; white-space: pre-wrap; word-break: break-all; color: var(--cgx-color-text-3); border: 1px solid var(--cgx-color-border); border-radius: 8px'
</script>
