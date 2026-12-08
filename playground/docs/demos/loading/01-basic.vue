<!-- 全屏加载 -->
<!-- duration 为 0 时返回 handle，需要自己调用 close()。 -->
<script setup lang="ts">
import { loading } from '@/index'

function auto() {
  loading({ tip: '正在冲洗底片…', duration: 1500 })
}

function manual() {
  const handle = loading({ tip: '这一步需要手动关闭…', duration: 0 })
  setTimeout(() => handle.close(), 2200)
}
</script>

<template>
  <CgxSpace wrap :size="10">
    <CgxButton size="sm" type="primary" @click="auto">1.5 秒后自动关闭</CgxButton>
    <CgxButton size="sm" @click="manual">手动关闭</CgxButton>
    <CgxButton size="sm" @click="loading({ tip: '局部加载', fullscreen: false, duration: 1200 })">
      非全屏
    </CgxButton>
  </CgxSpace>
</template>
