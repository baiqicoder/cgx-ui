<!-- 走马灯 -->
<!-- autoplay 自动播放，effect 切换 slide / fade，indicator 换指示器位置。 -->
<!-- 鼠标按住拖动 / 触屏滑动都能切换，聚焦后按 ← → 也行；拖动时自动播放会暂停。 -->
<template>
  <CgxSpace direction="vertical" :size="16" style="width: 100%; max-width: 520px">
    <CgxCarousel :height="180" arrows="always">
      <CgxCarouselItem v-for="n in 3" :key="n">
        <div class="slide">第 {{ n }} 张</div>
      </CgxCarouselItem>
    </CgxCarousel>

    <CgxCarousel :height="140" effect="fade" indicator="outside" :autoplay="false">
      <CgxCarouselItem><div class="slide">淡入淡出</div></CgxCarouselItem>
      <CgxCarouselItem><div class="slide">第二屏</div></CgxCarouselItem>
    </CgxCarousel>
  </CgxSpace>
</template>

<style scoped>
.slide {
  display: grid;
  place-items: center;
  height: 100%;
  background: color-mix(in srgb, var(--cgx-color-primary) 14%, var(--cgx-color-surface));
  color: var(--cgx-color-text-2);
  font-size: 14px;
}
</style>
