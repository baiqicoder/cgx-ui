<!-- 图片 / 文字 / 状态 -->
<!-- 没有 src 时用 fallback 显示文字；status 在右上角加一个小圆点。 -->
<script setup lang="ts">
/** 内联 SVG 头像：不依赖外网，离线 / 内网也能正常显示 */
const photo =
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E` +
  `%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E` +
  `%3Cstop offset='0' stop-color='%23a8b3bd'/%3E%3Cstop offset='1' stop-color='%23323b44'/%3E` +
  `%3C/linearGradient%3E%3C/defs%3E` +
  `%3Crect width='80' height='80' fill='url(%23g)'/%3E%3C/svg%3E`
</script>

<template>
  <CgxSpace :size="14" align="center">
    <CgxAvatar fallback="相" size="sm" />
    <CgxAvatar fallback="片" />
    <CgxAvatar fallback="暮" size="lg" shape="square" />
    <CgxAvatar fallback="灯" status="online" />
    <CgxAvatar :src="photo" alt="照片" />
  </CgxSpace>
</template>
