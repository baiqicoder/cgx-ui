<!-- 跑马灯 -->
<!-- 内容比容器长时才滚动；speed 控制速度。 -->
<template>
  <CgxSpace direction="vertical" :size="12" style="width: 100%; max-width: 480px">
    <CgxMarquee text="相册新增了 12 张照片 · 底片扫描完成 · 修色任务排队中" />
    <CgxMarquee>
      <CgxTag type="primary" size="sm" plain>公告</CgxTag>
      <span style="margin-left: 8px">本周六凌晨维护，可能会短暂无法访问。</span>
    </CgxMarquee>
  </CgxSpace>
</template>
