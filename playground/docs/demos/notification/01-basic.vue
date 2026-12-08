<!-- 通知 -->
<!-- position 决定从哪个角弹出：topRight / topLeft / bottomRight / bottomLeft。 -->
<script setup lang="ts">
import { notification } from '@/index'

function push(position: 'topRight' | 'topLeft' | 'bottomRight' | 'bottomLeft') {
  notification.info({
    title: '收到一张新底片',
    description: `从 ${position} 弹出来的。`,
    position,
  })
}
</script>

<template>
  <CgxSpace wrap :size="10">
    <CgxButton size="sm" @click="push('topRight')">右上</CgxButton>
    <CgxButton size="sm" @click="push('topLeft')">左上</CgxButton>
    <CgxButton size="sm" @click="push('bottomRight')">右下</CgxButton>
    <CgxButton size="sm" @click="push('bottomLeft')">左下</CgxButton>
    <CgxButton
      size="sm"
      type="primary"
      @click="notification.success({ title: '保存成功', description: '照片已经收进旧相册。' })"
    >
      成功通知
    </CgxButton>
  </CgxSpace>
</template>
