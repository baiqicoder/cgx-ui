<!-- 尺寸与形状 -->
<!-- size 三档；plain 是浅色描边，round / circle 是形状。 -->
<template>
  <CgxSpace direction="vertical" :size="14">
    <CgxSpace wrap :size="10">
      <CgxButton type="primary" size="sm">小按钮</CgxButton>
      <CgxButton type="primary" size="md">中按钮</CgxButton>
      <CgxButton type="primary" size="lg">大按钮</CgxButton>
    </CgxSpace>

    <CgxSpace wrap :size="10">
      <CgxButton type="primary" plain>朴素</CgxButton>
      <CgxButton type="success" plain>朴素</CgxButton>
      <CgxButton type="primary" round>圆角</CgxButton>
      <CgxButton type="primary" circle aria-label="新增">
        <CgxIcon name="plus" :size="15" />
      </CgxButton>
    </CgxSpace>
  </CgxSpace>
</template>
