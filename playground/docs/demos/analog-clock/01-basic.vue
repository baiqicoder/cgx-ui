<!-- 石英钟 -->
<!-- 三种表盘：classic 古典、minimal 极简、lumen 夜光。秒针默认连续扫动，像真的石英机芯。 -->
<script setup lang="ts">
/** 固定一个时间，截图 / 文档里不会每次都不同 */
const fixed = new Date(2026, 11, 9, 15, 42, 18)
</script>

<template>
  <CgxSpace :size="32" wrap align="center">
    <CgxSpace direction="vertical" :size="8" align="center">
      <CgxAnalogClock :size="148" variant="classic" />
      <span class="cap">classic</span>
    </CgxSpace>

    <CgxSpace direction="vertical" :size="8" align="center">
      <CgxAnalogClock :size="148" variant="minimal" :show-date="false" />
      <span class="cap">minimal</span>
    </CgxSpace>

    <CgxSpace direction="vertical" :size="8" align="center">
      <CgxAnalogClock :size="148" variant="lumen" :value="fixed" />
      <span class="cap">lumen · 固定时间</span>
    </CgxSpace>

    <CgxSpace direction="vertical" :size="8" align="center">
      <CgxAnalogClock :size="148" variant="classic" :show-second="false" :smooth="false" />
      <span class="cap">无秒针</span>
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
