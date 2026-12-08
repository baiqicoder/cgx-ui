<!-- 轮播项 -->
<!-- 每一项占满一屏，内容随便写；href 让它整块可点。 -->
<template>
  <CgxCarousel :height="170" arrows="always" style="max-width: 480px">
    <CgxCarouselItem>
      <div class="slide">纯内容</div>
    </CgxCarouselItem>

    <CgxCarouselItem href="#/carousel">
      <div class="slide">整块可点（href）</div>
    </CgxCarouselItem>

    <CgxCarouselItem>
      <div class="slide" style="flex-direction: column; gap: 6px">
        <CgxTitle :level="4" style="color: inherit">1998 年的夏天</CgxTitle>
        <CgxText size="sm" type="secondary">插槽里可以放任意组件</CgxText>
      </div>
    </CgxCarouselItem>
  </CgxCarousel>
</template>

<style scoped>
.slide {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  background: color-mix(in srgb, var(--cgx-color-primary) 14%, var(--cgx-color-surface));
  color: var(--cgx-color-text-2);
  font-size: 14px;
}
</style>
