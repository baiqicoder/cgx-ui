<!-- 栅格布局 -->
<!-- 24 栅格；gutter 控制列间距，响应式用 :xs / :md 之类。 -->
<template>
  <CgxSpace direction="vertical" :size="14" style="width: 100%">
    <CgxRow :gutter="12">
      <CgxCol :span="12"><div class="cell">12</div></CgxCol>
      <CgxCol :span="12"><div class="cell">12</div></CgxCol>
    </CgxRow>

    <CgxRow :gutter="12">
      <CgxCol :span="8"><div class="cell">8</div></CgxCol>
      <CgxCol :span="8"><div class="cell">8</div></CgxCol>
      <CgxCol :span="8"><div class="cell">8</div></CgxCol>
    </CgxRow>

    <CgxRow :gutter="12">
      <CgxCol :span="6" :offset="6"><div class="cell">6 offset 6</div></CgxCol>
      <CgxCol :span="12"><div class="cell">12</div></CgxCol>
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
