<!-- 页头 -->
<!-- title + subtitle 是标题区，back 显示返回按钮，extra 放操作。 -->
<script setup lang="ts">
import { message } from '@/index'
</script>

<template>
  <CgxPageHeader title="1998 年的夏天" subtitle="摄于外婆家的院子 · 12 张照片" back @back="message.info('返回上一页')">
    <template #extra>
      <CgxSpace :size="8">
        <CgxButton size="sm">分享</CgxButton>
        <CgxButton size="sm" type="primary">编辑</CgxButton>
      </CgxSpace>
    </template>
  </CgxPageHeader>
</template>
