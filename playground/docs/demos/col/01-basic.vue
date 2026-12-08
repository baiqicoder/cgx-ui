<!-- 栅格列 -->
<!-- 共 24 格；span 占格、offset 左偏移、push / pull 换位置，xs~xxl 做响应式。 -->
<template>
  <CgxSpace direction="vertical" :size="12" style="width: 100%">
    <CgxRow :gutter="12">
      <CgxCol :span="6"><div class="cell">span 6</div></CgxCol>
      <CgxCol :span="10" :offset="2"><div class="cell">span 10 offset 2</div></CgxCol>
      <CgxCol :span="6"><div class="cell">span 6</div></CgxCol>
    </CgxRow>

    <CgxRow :gutter="12">
      <CgxCol :span="8" :push="8"><div class="cell">push 8</div></CgxCol>
      <CgxCol :span="8" :pull="8"><div class="cell">pull 8</div></CgxCol>
      <CgxCol :span="8"><div class="cell">span 8</div></CgxCol>
    </CgxRow>

    <CgxRow :gutter="12">
      <CgxCol :xs="24" :sm="12" :md="8" :lg="6"><div class="cell">响应式：窄屏 24 / 中屏 8</div></CgxCol>
      <CgxCol :xs="24" :sm="12" :md="16" :lg="18"><div class="cell">宽屏自动变宽</div></CgxCol>
    </CgxRow>
  </CgxSpace>
</template>

<style scoped>
.cell {
  padding: 10px 0;
  border-radius: var(--cgx-radius-sm);
  background: color-mix(in srgb, var(--cgx-color-primary) 12%, transparent);
  color: var(--cgx-color-primary);
  font-size: 12px;
  text-align: center;
}
</style>
