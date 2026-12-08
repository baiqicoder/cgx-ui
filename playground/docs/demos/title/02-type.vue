<!-- 语义色与状态 -->
<!-- type 换颜色，disabled 置灰，ellipsis 单行省略，copyable 显示复制按钮。 -->
<template>
  <div style="display: flex; flex-direction: column; gap: 12px">
    <CgxSpace :size="16" wrap>
      <CgxTitle :level="4" type="default">默认</CgxTitle>
      <CgxTitle :level="4" type="secondary">次要</CgxTitle>
      <CgxTitle :level="4" type="success">成功</CgxTitle>
      <CgxTitle :level="4" type="warning">警告</CgxTitle>
      <CgxTitle :level="4" type="danger">危险</CgxTitle>
    </CgxSpace>

    <CgxTitle :level="4" disabled>禁用的标题</CgxTitle>
    <CgxTitle :level="4" copyable>点右侧图标可复制</CgxTitle>
    <CgxTitle :level="5" ellipsis style="max-width: 220px">
      这一行太长的时候会自动省略成一行，后面的内容就看不到了
    </CgxTitle>
  </div>
</template>
