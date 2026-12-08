<!-- 上传 -->
<!-- drag 变成拖拽区；httpRequest 可以换成自己的上传逻辑。 -->
<script setup lang="ts">
import { ref } from 'vue'
import { message, type UploadFile } from '@/index'

const files = ref<UploadFile[]>([])

/** 演示站不真的发请求，这里用本地 objectURL 冒充上传成功 */
function fakeRequest(options: { file: File; onSuccess: (res: unknown) => void }) {
  setTimeout(() => options.onSuccess({ url: URL.createObjectURL(options.file) }), 800)
}
</script>

<template>
  <CgxSpace direction="vertical" :size="14" style="width: 100%; max-width: 480px">
    <CgxUpload v-model:file-list="files" :http-request="fakeRequest" tip="支持 jpg / png，单张不超过 5MB">
      <CgxButton size="sm" type="primary">选择文件</CgxButton>
    </CgxUpload>

    <CgxUpload drag :http-request="fakeRequest" multiple @exceed="message.warning('超出数量限制')">
      <div style="padding: 18px; text-align: center">
        <CgxIcon name="photo" :size="22" />
        <p style="margin: 8px 0 0">把照片拖到这里，或者点击选择</p>
      </div>
    </CgxUpload>
  </CgxSpace>
</template>
