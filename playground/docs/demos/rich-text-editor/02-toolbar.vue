<!-- 自定义工具栏 / 只读 -->
<!-- toolbar 传数组只留需要的按钮，'|' 是分隔符；readonly 时不显示光标但内容仍可选中复制。 -->
<template>
  <CgxSpace direction="vertical" :size="16" style="max-width: 640px; width: 100%">
    <CgxRichTextEditor
      v-model="html"
      :toolbar="['bold', 'italic', '|', 'ul', 'ol', '|', 'link']"
      placeholder="只留必要的按钮"
    />

    <CgxRichTextEditor
      :model-value="readonlyHtml"
      readonly
      :toolbar="false"
      placeholder="只读态（无工具栏）"
    />
  </CgxSpace>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const html = ref('')
const readonlyHtml =
  '<h2>旧相册</h2><p>底片放在抽屉最里面，边角已经卷了起来。</p><blockquote>照片里的人笑得很轻。</blockquote>'
</script>
