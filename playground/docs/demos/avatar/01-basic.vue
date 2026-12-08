<!-- 图片 / 文字 / 状态 -->
<!-- 没有 src 时用 fallback 显示文字；status 在右上角加一个小圆点。 -->
<template>
  <CgxSpace :size="14" align="center">
    <CgxAvatar fallback="相" size="sm" />
    <CgxAvatar fallback="片" />
    <CgxAvatar fallback="暮" size="lg" shape="square" />
    <CgxAvatar fallback="灯" status="online" />
    <CgxAvatar src="https://picsum.photos/seed/cgx/80" alt="照片" />
  </CgxSpace>
</template>
