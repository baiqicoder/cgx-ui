<!-- 悬浮按钮 -->
<!-- fixed 时固定在页面角落；horizontal 让多个按钮横向排开，back-top 自带回到顶部。 -->
<script setup lang="ts">
import { message } from '@/index'
</script>

<template>
  <CgxSpace direction="vertical" :size="16">
    <CgxSpace :size="12" wrap>
      <CgxFloatButton :fixed="false" icon="plus" description="新建" @click="message.info('新建')" />
      <CgxFloatButton :fixed="false" icon="edit" description="编辑" type="primary" @click="message.info('编辑')" />
      <CgxFloatButton :fixed="false" icon="search" shape="square" size="sm" @click="message.info('搜索')" />
      <CgxFloatButton :fixed="false" icon="settings" shape="square" size="lg" type="primary" />
    </CgxSpace>

    <CgxFloatButton :fixed="false" icon="plus" description="横向组" horizontal />

    <p style="margin: 0; font-size: 13px; opacity: 0.65">
      fixed 默认开启；下面的按钮固定在右下角，带回到顶部：
    </p>
    <CgxFloatButton icon="chevron-up" description="回顶" back-top position="right-bottom" />
  </CgxSpace>
</template>
