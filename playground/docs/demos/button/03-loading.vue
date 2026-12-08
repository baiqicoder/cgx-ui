<!-- 加载与禁用 -->
<!-- loading 时按钮不可点，loading-text 可以换成自己的文案。 -->
<script setup lang="ts">
import { ref } from 'vue'

const loading = ref(false)

async function submit() {
  loading.value = true
  await new Promise((r) => setTimeout(r, 1600))
  loading.value = false
}
</script>

<template>
  <CgxSpace wrap :size="10">
    <CgxButton type="primary" :loading="loading" @click="submit">
      {{ loading ? '保存中…' : '点击保存' }}
    </CgxButton>
    <CgxButton type="primary" loading loading-text="加载中" />
    <CgxButton type="primary" disabled>禁用</CgxButton>
    <CgxButton type="primary" plain block>整行按钮</CgxButton>
  </CgxSpace>
</template>
