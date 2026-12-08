<!-- 基础间距 -->
<!-- size 支持 sm/md/lg 或数字；split 可以插入分隔符。 -->
<template>
  <CgxSpace direction="vertical" :size="16">
    <CgxSpace :size="8">
      <CgxButton size="sm">上一个</CgxButton>
      <CgxButton size="sm" type="primary">下一个</CgxButton>
    </CgxSpace>

    <CgxSpace :size="12" split="|">
      <span>旧相册</span>
      <span>暮色</span>
      <span>夜灯</span>
    </CgxSpace>

    <CgxSpace direction="vertical" :size="6" align="start">
      <span>第一行</span>
      <span>第二行</span>
      <span>第三行</span>
    </CgxSpace>
  </CgxSpace>
</template>
