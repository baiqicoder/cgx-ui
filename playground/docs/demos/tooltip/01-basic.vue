<!-- 文字提示 -->
<!-- placement 控制方向，内容长可以走 content 插槽。 -->
<template>
  <CgxSpace wrap :size="10">
    <CgxTooltip content="上方的提示" placement="top">
      <CgxButton size="sm">上</CgxButton>
    </CgxTooltip>
    <CgxTooltip content="下方的提示" placement="bottom">
      <CgxButton size="sm">下</CgxButton>
    </CgxTooltip>
    <CgxTooltip content="左侧的提示" placement="left">
      <CgxButton size="sm">左</CgxButton>
    </CgxTooltip>
    <CgxTooltip placement="right" theme="light">
      <template #content>
        <strong>浅色气泡</strong>
        <div style="font-size: 12px">支持多行内容</div>
      </template>
      <CgxButton size="sm">右</CgxButton>
    </CgxTooltip>
    <CgxTooltip content="点一下才出现" trigger="click">
      <CgxButton size="sm">点击触发</CgxButton>
    </CgxTooltip>
  </CgxSpace>
</template>
