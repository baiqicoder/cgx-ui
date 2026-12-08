<!-- 数字与红点 -->
<!-- 默认包裹子元素显示在右上角；standalone 可以单独摆着用。 -->
<template>
  <CgxSpace :size="24" align="center">
    <CgxBadge :value="12">
      <CgxAvatar fallback="相" />
    </CgxBadge>
    <CgxBadge :value="120" :max="99">
      <CgxAvatar fallback="片" />
    </CgxBadge>
    <CgxBadge dot>
      <CgxAvatar fallback="暮" />
    </CgxBadge>
    <CgxBadge :value="8" standalone type="primary" />
    <CgxBadge :value="0" standalone show-zero />
  </CgxSpace>
</template>
