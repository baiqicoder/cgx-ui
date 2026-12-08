<!-- 对话框 -->
<!-- v-model 控制显隐；confirm 事件里可以把 confirm-loading 打开做异步。 -->
<script setup lang="ts">
import { ref } from 'vue'
import { message } from '@/index'

const open = ref(false)
const loading = ref(false)

async function confirm() {
  loading.value = true
  await new Promise((r) => setTimeout(r, 1200))
  loading.value = false
  open.value = false
  message.success('已保存')
}
</script>

<template>
  <CgxSpace :size="10" wrap>
    <CgxButton type="primary" @click="open = true">打开对话框</CgxButton>

    <CgxModal
      v-model="open"
      title="重命名相册"
      subtitle="改个更顺口的名字"
      :confirm-loading="loading"
      @confirm="confirm"
    >
      <CgxInput model-value="1998 年的夏天" />
    </CgxModal>
  </CgxSpace>
</template>
