<!-- 文字钟 -->
<!-- 不画表盘也不排数字，把时间念出来：申时 · 午后，五点二十七分。每个字依次淡入。 -->
<script setup lang="ts">
const morning = new Date(2026, 11, 9, 6, 12, 0)
const noon = new Date(2026, 11, 9, 12, 0, 0)
const dusk = new Date(2026, 11, 9, 18, 47, 0)
</script>

<template>
  <CgxSpace direction="vertical" :size="30">
    <CgxSpace direction="vertical" :size="6">
      <span class="cap">md · 跟随系统时钟</span>
      <CgxWordClock />
    </CgxSpace>

    <CgxSpace direction="vertical" :size="6">
      <span class="cap">lg · 带秒</span>
      <CgxWordClock size="lg" show-second :value="dusk" />
    </CgxSpace>

    <CgxSpace direction="vertical" :size="6">
      <span class="cap">sm · 清晨</span>
      <CgxWordClock size="sm" :value="morning" :show-week="false" />
    </CgxSpace>

    <CgxSpace direction="vertical" :size="6">
      <span class="cap">sm · 正午整点（说「整」不说「零分」）</span>
      <CgxWordClock size="sm" :value="noon" :show-date="false" />
    </CgxSpace>
  </CgxSpace>
</template>

<style scoped>
.cap {
  font-size: 11.5px;
  letter-spacing: 0.1em;
  color: var(--cgx-color-text-3);
}
</style>
