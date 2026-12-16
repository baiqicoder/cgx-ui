<!-- 字体颜色 / 行高 / 代码 -->
<!-- 颜色和行高都是工具栏上的浮层：选中文字点色板改颜色（「恢复默认」清掉），行高作用在光标所在的段落。行内代码用不带框的尖括号按钮，代码块用带框的图标，代码块里回车是换行、不会拆成两段。 -->
<template>
  <div style="max-width: 640px">
    <CgxRichTextEditor v-model="html" placeholder="试试颜色、行高和代码" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const html = ref(
  '<p style="line-height: 2">那句<span style="color: #e03131">「晚点再说」</span>，后来真的没有再说。</p>' +
    '<p>执行 <code>npm run build</code> 打包，日志里会打出组件数量。</p>' +
    '<pre>const list = [1, 2, 3]\nconsole.log(list.length)</pre>',
)
</script>
