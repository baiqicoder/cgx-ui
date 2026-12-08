<!-- 可折叠侧边栏 -->
<!-- collapsible 打开底部折叠按钮，v-model:collapsed 受控；theme 支持 light / dark / transparent。 -->
<script setup lang="ts">
import { ref } from 'vue'

const collapsed = ref(false)
</script>

<template>
  <CgxLayout
    style="
      height: 280px;
      border: 1px solid var(--cgx-color-border);
      border-radius: 10px;
      overflow: hidden;
    "
  >
    <CgxSider
      v-model:collapsed="collapsed"
      :width="180"
      :collapsed-width="56"
      collapsible
      theme="dark"
    >
      <div style="padding: 14px; font-size: 13px">{{ collapsed ? '··' : '菜单 / 目录 / 收藏' }}</div>
    </CgxSider>

    <CgxContent padding="16" style="flex: 1">
      <p style="margin: 0 0 12px">点侧边栏底部的按钮可以收起。</p>
      <CgxButton size="sm" @click="collapsed = !collapsed">切换折叠</CgxButton>
    </CgxContent>
  </CgxLayout>
</template>
