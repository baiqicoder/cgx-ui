<!-- 面包屑项 -->
<!-- href 变成链接（to 走 router），icon 放前面，disabled 禁止点击，最后一项自动是当前页。 -->
<template>
  <CgxSpace direction="vertical" :size="12">
    <CgxBreadcrumb>
      <CgxBreadcrumbItem href="#" icon="folder">抽屉</CgxBreadcrumbItem>
      <CgxBreadcrumbItem href="#">底片</CgxBreadcrumbItem>
      <CgxBreadcrumbItem disabled>1998（禁用）</CgxBreadcrumbItem>
      <CgxBreadcrumbItem>当前页</CgxBreadcrumbItem>
    </CgxBreadcrumb>

    <CgxBreadcrumb separator="›" size="sm">
      <CgxBreadcrumbItem href="#">首页</CgxBreadcrumbItem>
      <CgxBreadcrumbItem>归档</CgxBreadcrumbItem>
    </CgxBreadcrumb>
  </CgxSpace>
</template>
