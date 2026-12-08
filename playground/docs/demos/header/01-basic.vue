<!-- 布局页头 -->
<!-- height 定高，max-width 让内容居中留白，bordered 加底部细线。 -->
<template>
  <CgxLayout
    style="
      height: 200px;
      border: 1px solid var(--cgx-color-border);
      border-radius: 10px;
      overflow: hidden;
    "
  >
    <CgxHeader :height="56" bordered>
      <div style="display: flex; align-items: center; height: 100%; font-weight: 600">页头 · 56px</div>
    </CgxHeader>

    <CgxHeader :height="48" :max-width="320" bordered style="background: var(--cgx-color-bg-soft)">
      <div style="display: flex; align-items: center; height: 100%; font-size: 13px">
        48px + 内容最大宽 320px
      </div>
    </CgxHeader>

    <CgxContent padding="14" style="flex: 1">
      <p style="margin: 0; font-size: 13px; opacity: 0.7">内容区</p>
    </CgxContent>
  </CgxLayout>
</template>
