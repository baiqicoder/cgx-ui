<!-- 实例方法 -->
<!-- ref 上可调用 focus / blur / clear / getHTML / getText / setHtml / exec。 -->
<template>
  <div style="max-width: 640px">
    <CgxRichTextEditor
      ref="editorRef"
      v-model="html"
      placeholder="用下面的按钮操作编辑器"
      show-count
    />

    <CgxSpace :size="8" wrap style="margin-top: 10px">
      <CgxButton size="sm" @click="editorRef?.focus()">聚焦</CgxButton>
      <CgxButton size="sm" @click="write">写入内容</CgxButton>
      <CgxButton size="sm" @click="editorRef?.clear()">清空</CgxButton>
      <CgxButton size="sm" @click="readText">取纯文本</CgxButton>
    </CgxSpace>

    <pre v-if="text" style="margin-top: 10px; padding: 8px 10px; font-size: 13px; white-space: pre-wrap; border: 1px solid var(--cgx-color-border); border-radius: 8px">{{ text }}</pre>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface EditorApi {
  focus: () => void
  clear: () => void
  setHtml: (html: string) => void
  getText: () => string
}

const editorRef = ref<EditorApi | null>(null)
const html = ref('')
const text = ref('')

const write = () => {
  editorRef.value?.setHtml('<h2>旧相册</h2><p>纸页都软了，翻起来沙沙响。</p>')
}

const readText = () => {
  text.value = editorRef.value?.getText() ?? ''
}
</script>
