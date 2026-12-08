<!-- 布局页脚 -->
<!-- height 定高，padding 控制内边距，bordered 加顶部细线。 -->
<template>
  <CgxLayout
    style="
      height: 200px;
      border: 1px solid var(--cgx-color-border);
      border-radius: 10px;
      overflow: hidden;
    "
  >
    <CgxContent padding="14" style="flex: 1">
      <p style="margin: 0; font-size: 13px">内容区</p>
    </CgxContent>

    <CgxFooter :height="44" bordered>
      <div style="display: flex; align-items: center; height: 100%; font-size: 13px; opacity: 0.7">
        页脚 · 44px · 带顶部分隔线
      </div>
    </CgxFooter>

    <CgxFooter :height="56" padding="0 14px" style="background: var(--cgx-color-bg-soft)">
      <div style="display: flex; align-items: center; height: 100%; font-size: 13px">
        另一段页脚：56px + 自定义内边距
      </div>
    </CgxFooter>
  </CgxLayout>
</template>
