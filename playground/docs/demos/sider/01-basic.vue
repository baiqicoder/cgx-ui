<!-- 布局侧栏 -->
<!-- width 定宽，collapsed-width 是折叠后宽度；theme 支持 light / dark / transparent。 -->
<script setup lang="ts">
import { ref } from 'vue'

const collapsed = ref(false)
</script>

<template>
  <CgxLayout
    style="
      height: 220px;
      border: 1px solid var(--cgx-color-border);
      border-radius: 10px;
      overflow: hidden;
    "
  >
    <CgxSider v-model:collapsed="collapsed" :width="170" :collapsed-width="52" collapsible theme="dark">
      <div style="padding: 14px; font-size: 13px">{{ collapsed ? '··' : '深色侧栏' }}</div>
    </CgxSider>

    <CgxSider :width="120" theme="light" style="border-right: 1px solid var(--cgx-color-border)">
      <div style="padding: 14px; font-size: 13px">浅色侧栏</div>
    </CgxSider>

    <CgxContent padding="14" style="flex: 1">
      <p style="margin: 0 0 10px; font-size: 13px">左侧两个 Sider，宽度分别 170px（可折叠）与 120px。</p>
      <CgxButton size="sm" @click="collapsed = !collapsed">切换折叠</CgxButton>
    </CgxContent>
  </CgxLayout>
</template>
