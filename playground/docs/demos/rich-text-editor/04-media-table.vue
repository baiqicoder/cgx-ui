<!-- 图片 / 音视频 / 表格 -->
<!-- 默认把文件读成 dataURL 内嵌；传 upload 可以换成自己的上传接口。工具栏的图片 / 视频 / 音频按钮、拖文件进编辑区、粘贴截图都会走同一套流程。表格点工具栏图标选行列，光标进表格后表格右上角会贴出一条浮动操作条，增删行列直接在表格上做。 -->
<template>
  <div style="max-width: 640px">
    <CgxRichTextEditor
      v-model="html"
      placeholder="插入图片、音视频或表格试试"
      :upload="upload"
      @upload-error="onError"
    />

    <p style="margin-top: 8px; font-size: 12px; color: var(--cgx-color-text-3)">
      上传结果：{{ uploaded || '还没传过文件' }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const html = ref('')
const uploaded = ref('')

/** 自定义上传：这里演示延迟 + 返回地址，真实项目换成自己的接口 */
const upload = async (file: File, kind: 'image' | 'video' | 'audio') => {
  await new Promise((r) => setTimeout(r, 400))
  uploaded.value = `${kind} · ${file.name} · ${(file.size / 1024).toFixed(0)} KB`
  return URL.createObjectURL(file)
}

const onError = (payload: { file: File; kind: string; error: unknown }) => {
  uploaded.value = `${payload.kind} 上传失败：${String(payload.error)}`
}
</script>
