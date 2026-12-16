<!-- 基础用法 -->
<!-- 默认工具栏：撤销重做（所有操作都能撤：块级格式、颜色、行高、行内代码、表格、代码块、媒体、链接）、加粗 / 斜体 / 下划线 / 删除线、标题、列表、引用、代码块（行号 + 语法高亮，头部有自绘语言下拉 / 复制 / 删除）/ 行内代码、图片音视频、表格、对齐、行高（1 倍为基准）、字体颜色（色板 + 自选 HSV 面板）、链接、清除格式。 -->
<template>
  <div style="max-width: 640px">
    <CgxRichTextEditor
      v-model="html"
      placeholder="写点什么……"
      show-count
      :maxlength="500"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const html = ref('<p>那年夏天很热，<b>风扇转得很慢</b>，时间也过得很慢。</p>')
</script>
