<!-- 语义色与字号 -->
<!-- type 管颜色，size 管字号；disabled 会置灰并禁止选中。 -->
<template>
  <CgxSpace :size="14" wrap>
    <CgxText type="default">默认</CgxText>
    <CgxText type="secondary">次要</CgxText>
    <CgxText type="success">成功</CgxText>
    <CgxText type="warning">警告</CgxText>
    <CgxText type="danger">危险</CgxText>
    <CgxText type="mark">标记</CgxText>
    <CgxText disabled>禁用</CgxText>
    <CgxText size="sm">小号</CgxText>
    <CgxText size="md">中号</CgxText>
    <CgxText size="lg">大号</CgxText>
  </CgxSpace>
</template>
