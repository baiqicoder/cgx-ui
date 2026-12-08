<!-- 基础链接 -->
<!-- type 换颜色，underline 控制下划线时机；external 会自动加 target 与图标。 -->
<template>
  <div style="display: flex; flex-direction: column; gap: 14px">
    <CgxSpace :size="16" wrap>
      <CgxLink href="#/button">组件文档</CgxLink>
      <CgxLink href="#/button" type="success">成功</CgxLink>
      <CgxLink href="#/button" type="warning">警告</CgxLink>
      <CgxLink href="#/button" type="danger">危险</CgxLink>
      <CgxLink href="#/button" type="default">默认</CgxLink>
    </CgxSpace>

    <CgxSpace :size="16" wrap>
      <CgxLink href="#/button" underline="always">总是下划线</CgxLink>
      <CgxLink href="#/button" underline="never">从不下划线</CgxLink>
      <CgxLink href="https://cn.vuejs.org" external>Vue 官网（外链）</CgxLink>
      <CgxLink href="#/button" disabled>禁用链接</CgxLink>
    </CgxSpace>
  </div>
</template>
