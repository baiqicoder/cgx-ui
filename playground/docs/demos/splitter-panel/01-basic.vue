<!-- 分栏面板 -->
<!-- 默认按百分比分配；给 size（px）就固定宽度，min-size 单独覆盖最小占比。 -->
<template>
  <CgxSpace direction="vertical" :size="14">
    <CgxSplitter :height="160">
      <CgxSplitterPanel :size="140">
        <div class="pane">固定 140px</div>
      </CgxSplitterPanel>
      <CgxSplitterPanel>
        <div class="pane">剩余自适应</div>
      </CgxSplitterPanel>
      <CgxSplitterPanel :min-size="30">
        <div class="pane">最小 30%</div>
      </CgxSplitterPanel>
    </CgxSplitter>

    <p style="margin: 0; font-size: 13px; opacity: 0.65">拖动分割条：第三块不会被拖到 30% 以下。</p>
  </CgxSpace>
</template>

<style scoped>
.pane {
  padding: 12px;
  font-size: 13px;
  color: var(--cgx-color-text-2);
}
</style>
