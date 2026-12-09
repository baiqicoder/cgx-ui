<!-- 环形钟 -->
<!-- 三个同心环走秒 / 分 / 时，中间是数字。秒环最长（最外），一眼看出这一分钟过了多少。 -->
<script setup lang="ts">
const fixed = new Date(2026, 11, 9, 16, 24, 41)
</script>

<template>
  <CgxSpace :size="30" wrap align="center">
    <CgxSpace direction="vertical" :size="8" align="center">
      <CgxRingClock :size="176" />
      <span class="cap">默认 · 平滑</span>
    </CgxSpace>

    <CgxSpace direction="vertical" :size="8" align="center">
      <CgxRingClock :size="176" :value="fixed" />
      <span class="cap">固定时间</span>
    </CgxSpace>

    <CgxSpace direction="vertical" :size="8" align="center">
      <CgxRingClock :size="132" :show-date="false" :smooth="false" />
      <span class="cap">小号 · 跳秒</span>
    </CgxSpace>

    <CgxSpace direction="vertical" :size="8" align="center">
      <CgxRingClock :size="132" :show-second="false" :stroke-width="4" />
      <span class="cap">无秒 · 粗环</span>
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
