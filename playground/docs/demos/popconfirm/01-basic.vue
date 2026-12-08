<!-- 气泡确认 -->
<!-- type="danger" 用于删除这类不可逆操作；confirm 事件里可以做异步。 -->
<script setup lang="ts">
import { message } from '@/index'
</script>

<template>
  <CgxSpace wrap :size="10">
    <CgxPopconfirm title="确定要归档吗？" @confirm="message.success('已归档')">
      <CgxButton size="sm">归档</CgxButton>
    </CgxPopconfirm>

    <CgxPopconfirm
      type="danger"
      title="删除后找不回来"
      description="这张底片的扫描件会一起删掉。"
      confirm-text="仍然删除"
      @confirm="message.warning('已删除')"
    >
      <CgxButton size="sm" type="danger" plain>删除</CgxButton>
    </CgxPopconfirm>
  </CgxSpace>
</template>
