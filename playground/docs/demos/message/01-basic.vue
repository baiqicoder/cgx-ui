<!-- 全局提示 -->
<!-- 命令式调用，直接 import message 就能用；duration 控制停留时长。 -->
<script setup lang="ts">
import { message } from '@/index'

function fire(type: 'success' | 'info' | 'warning' | 'error' | 'loading') {
  if (type === 'loading') {
    const id = message.loading('正在冲洗底片…')
    setTimeout(() => message.close(id), 1500)
    return
  }
  message[type](`这是一条 ${type} 提示`)
}
</script>

<template>
  <CgxSpace wrap :size="10">
    <CgxButton size="sm" @click="fire('success')">success</CgxButton>
    <CgxButton size="sm" @click="fire('info')">info</CgxButton>
    <CgxButton size="sm" @click="fire('warning')">warning</CgxButton>
    <CgxButton size="sm" @click="fire('error')">error</CgxButton>
    <CgxButton size="sm" @click="fire('loading')">loading（1.5s 后关闭）</CgxButton>
  </CgxSpace>
</template>
