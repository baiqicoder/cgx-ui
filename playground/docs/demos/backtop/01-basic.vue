<!-- 回到顶部 -->
<!-- 默认滚过 200px 后出现；show-progress 会带上滚动进度环。往下滚动本页试试。 -->
<template>
  <div>
    <!-- 文档站的主滚动区是 CgxScrollbar 的视图元素，用 target 指过去，window 上收不到 scroll -->
    <CgxBacktop
      target=".doc-main .cgx-scrollbar__view"
      :visibility-height="120"
      :right="40"
      :bottom="40"
    />
    <CgxBacktop
      target=".doc-main .cgx-scrollbar__view"
      :visibility-height="120"
      :right="110"
      :bottom="40"
      show-progress
    />
    <div style="font-size: 13px; opacity: 0.65">往下滚动 120px，右下角会出现两个回到顶部按钮。</div>
    <div style="height: 700px" />
  </div>
</template>
