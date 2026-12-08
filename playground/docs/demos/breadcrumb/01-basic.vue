<!-- 面包屑 -->
<!-- 最后一级不加 href 就是当前页；separator 换分隔符。 -->
<template>
  <CgxSpace direction="vertical" :size="12">
    <CgxBreadcrumb>
      <CgxBreadcrumbItem href="#">首页</CgxBreadcrumbItem>
      <CgxBreadcrumbItem href="#">相册</CgxBreadcrumbItem>
      <CgxBreadcrumbItem>1998 年的夏天</CgxBreadcrumbItem>
    </CgxBreadcrumb>

    <CgxBreadcrumb separator="›">
      <CgxBreadcrumbItem icon="folder" href="#">抽屉</CgxBreadcrumbItem>
      <CgxBreadcrumbItem>底片</CgxBreadcrumbItem>
    </CgxBreadcrumb>

    <CgxBreadcrumb size="sm">
      <CgxBreadcrumbItem href="#">首页</CgxBreadcrumbItem>
      <CgxBreadcrumbItem disabled>归档</CgxBreadcrumbItem>
      <CgxBreadcrumbItem>1998</CgxBreadcrumbItem>
    </CgxBreadcrumb>
  </CgxSpace>
</template>
