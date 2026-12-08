<!-- 分割线 -->
<!-- 水平 / 垂直 / 带文字 / 虚线。 -->
<template>
  <div>
    <p style="margin: 0 0 12px">上面一段文字。</p>
    <CgxDivider>分割线</CgxDivider>
    <p style="margin: 12px 0">下面一段文字。</p>

    <CgxDivider content-position="left">左对齐标题</CgxDivider>
    <CgxDivider dashed />
    <div style="display: flex; align-items: center; height: 32px">
      <span>旧相册</span>
      <CgxDivider direction="vertical" />
      <span>暮色</span>
      <CgxDivider direction="vertical" />
      <span>夜灯</span>
    </div>
  </div>
</template>
