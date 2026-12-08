<!-- 图片预览 -->
<!-- preview 打开点击预览；preview-list 支持多图左右切换。 -->
<script setup lang="ts">
/** 内联 SVG 占位图：不依赖外网，离线 / 内网也能正常看到效果 */
function poster(from: string, to: string) {
  return (
    `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='200'%3E` +
    `%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E` +
    `%3Cstop offset='0' stop-color='${from}'/%3E%3Cstop offset='1' stop-color='${to}'/%3E` +
    `%3C/linearGradient%3E%3C/defs%3E` +
    `%3Crect width='320' height='200' fill='url(%23g)'/%3E%3C/svg%3E`
  )
}

const photo1 = poster('%23c9b79b', '%23433b32')
const photo2 = poster('%239aa7b1', '%232b3440')
const photo3 = poster('%23b1a09a', '%23322b2b')
</script>

<template>
  <CgxSpace :size="12" wrap>
    <CgxImage :src="photo1" width="180" height="120" alt="照片" preview />
    <CgxImage
      :src="photo2"
      width="180"
      height="120"
      alt="照片"
      preview
      :preview-list="[photo2, photo3]"
    />
  </CgxSpace>
</template>
