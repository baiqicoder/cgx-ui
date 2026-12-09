<!-- 卡片数字钟 -->
<!-- card 翻牌卡片 / led 数码管 / plain 纯文字。可带日期、星期，支持 12 小时制。 -->
<script setup lang="ts">
const fixed = new Date(2026, 11, 9, 21, 7, 36)
</script>

<template>
  <CgxSpace direction="vertical" :size="26">
    <CgxSpace direction="vertical" :size="6">
      <span class="cap">card · 默认</span>
      <CgxDigitalClock :value="fixed" />
    </CgxSpace>

    <CgxSpace direction="vertical" :size="6">
      <span class="cap">led · 数码管</span>
      <CgxDigitalClock :value="fixed" variant="led" size="lg" :show-week="false" />
    </CgxSpace>

    <CgxSpace direction="vertical" :size="6">
      <span class="cap">plain · 纯文字</span>
      <CgxDigitalClock :value="fixed" variant="plain" size="sm" :show-date="false" />
    </CgxSpace>

    <CgxSpace direction="vertical" :size="6">
      <span class="cap">12 小时制</span>
      <CgxDigitalClock :value="fixed" hour12 :show-second="false" size="sm" />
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
