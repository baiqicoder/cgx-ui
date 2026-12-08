<!-- 上下分栏与固定宽度 -->
<!-- direction="vertical" 变成上下分栏；Panel 上给 size 就是固定像素，不参与百分比分配。 -->
<template>
  <CgxSplitter direction="vertical" :height="240" :gutter-size="6">
    <CgxSplitterPanel>
      <div style="padding: 12px; font-size: 13px">上面一块</div>
    </CgxSplitterPanel>
    <CgxSplitterPanel>
      <div style="padding: 12px; font-size: 13px">下面一块</div>
    </CgxSplitterPanel>
  </CgxSplitter>

  <div style="height: 16px" />

  <CgxSplitter :height="160">
    <CgxSplitterPanel :size="180">
      <div style="padding: 12px; font-size: 13px">固定 180px</div>
    </CgxSplitterPanel>
    <CgxSplitterPanel>
      <div style="padding: 12px; font-size: 13px">剩余空间自适应</div>
    </CgxSplitterPanel>
  </CgxSplitter>
</template>
