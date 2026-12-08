<!-- 类型与尺寸 -->
<!-- 五种语义色，三档尺寸，plain 为浅色底。 -->
<template>
  <CgxSpace direction="vertical" :size="12">
    <CgxSpace wrap :size="8">
      <CgxTag>默认</CgxTag>
      <CgxTag type="primary">primary</CgxTag>
      <CgxTag type="success">success</CgxTag>
      <CgxTag type="warning">warning</CgxTag>
      <CgxTag type="danger">danger</CgxTag>
      <CgxTag type="info">info</CgxTag>
    </CgxSpace>
    <CgxSpace wrap :size="8">
      <CgxTag type="primary" plain>plain</CgxTag>
      <CgxTag type="primary" round>圆角</CgxTag>
      <CgxTag type="primary" size="sm">小</CgxTag>
      <CgxTag type="primary" size="lg">大</CgxTag>
      <CgxTag color="#b23a2b">自定义颜色</CgxTag>
    </CgxSpace>
  </CgxSpace>
</template>
