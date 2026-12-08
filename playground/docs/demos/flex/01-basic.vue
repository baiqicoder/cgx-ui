<!-- 常用对齐 -->
<!-- direction / justify / align / gap 直接对应 flex 的几个属性。 -->
<template>
  <CgxSpace direction="vertical" :size="14" style="width: 100%">
    <CgxFlex gap="sm">
      <CgxTag type="primary">一</CgxTag>
      <CgxTag type="primary">二</CgxTag>
      <CgxTag type="primary">三</CgxTag>
    </CgxFlex>

    <CgxFlex justify="space-between" align="center" gap="sm">
      <strong>总计</strong>
      <CgxTag type="danger" plain>¥ 128.00</CgxTag>
    </CgxFlex>

    <CgxFlex direction="vertical" gap="sm">
      <CgxButton block>通栏按钮</CgxButton>
      <CgxButton block plain>通栏按钮</CgxButton>
    </CgxFlex>
  </CgxSpace>
</template>
