<!-- 多行文本与字数统计 -->
<!-- type="textarea" 配合 autosize 自动撑高；show-count 在多行时显示在右下角。 -->
<script setup lang="ts">
import { ref } from 'vue'

const bio = ref('')
</script>

<template>
  <CgxSpace direction="vertical" :size="12" style="width: 100%; max-width: 420px">
    <CgxInput
      v-model="bio"
      type="textarea"
      :autosize="{ minRows: 2, maxRows: 6 }"
      :maxlength="120"
      show-count
      placeholder="写一段回忆…"
    />
    <CgxInput type="textarea" :rows="4" placeholder="固定四行" />
  </CgxSpace>
</template>
