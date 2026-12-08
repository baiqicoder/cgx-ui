<!-- 基础布局 -->
<!-- CgxLayout 上下堆叠，内层再套一个 CgxLayout 就变成「侧栏 + 内容」的左右结构。 -->
<template>
  <CgxLayout
    style="
      height: 280px;
      border: 1px solid var(--cgx-color-border);
      border-radius: 10px;
      overflow: hidden;
    "
  >
    <CgxHeader :height="48" bordered>页头</CgxHeader>

    <CgxLayout style="flex: 1; min-height: 0">
      <CgxSider :width="150" theme="light" style="padding: 12px">侧边栏</CgxSider>
      <CgxContent padding="16" style="flex: 1">
        <p style="margin: 0">内容区：底片放在抽屉最里面，边角已经卷了起来。</p>
      </CgxContent>
    </CgxLayout>

    <CgxFooter :height="40" bordered>页脚</CgxFooter>
  </CgxLayout>
</template>
