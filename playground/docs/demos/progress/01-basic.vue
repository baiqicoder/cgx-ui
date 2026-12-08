<!-- 进度条 -->
<!-- type 切换线型 / 环形；status 决定颜色，indeterminate 是不确定态。 -->
<template>
  <CgxSpace direction="vertical" :size="18" style="width: 100%; max-width: 460px">
    <CgxProgress :percentage="36" />
    <CgxProgress :percentage="100" status="success" />
    <CgxProgress :percentage="72" status="warning" striped animated />
    <CgxProgress :percentage="0" indeterminate />
    <CgxSpace :size="20" align="center">
      <CgxProgress :percentage="64" type="circle" />
      <CgxProgress :percentage="100" type="circle" status="success" />
    </CgxSpace>
  </CgxSpace>
</template>
