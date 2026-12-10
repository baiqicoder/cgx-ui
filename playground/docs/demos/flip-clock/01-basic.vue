<!-- 翻页钟 -->
<!-- 上下两片真翻：旧数字倒下去、新数字升起来。等一秒就能看见一次。 -->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

/** 想马上看到翻页，可以手动改这个时间 */
const demo = ref(new Date(2026, 11, 9, 8, 5, 29))

const tick = () => {
  demo.value = new Date(demo.value.getTime() + 1000)
}

/** 注释里说「等一秒就能看见一次」，那就真的让它每秒自己翻一格 */
let timer = 0
onMounted(() => {
  timer = window.setInterval(tick, 1000)
})
onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
  timer = 0
})
</script>

<template>
  <CgxSpace direction="vertical" :size="26">
    <CgxSpace direction="vertical" :size="8">
      <span class="cap">classic · 深色翻牌</span>
      <CgxFlipClock :value="demo" :size="52" />
    </CgxSpace>

    <CgxSpace direction="vertical" :size="8">
      <span class="cap">light · 浅色翻牌</span>
      <CgxFlipClock :value="demo" variant="light" :size="38" :show-week="false" />
    </CgxSpace>

    <CgxSpace direction="vertical" :size="8">
      <span class="cap">不带秒 · 12 小时制</span>
      <CgxFlipClock :value="demo" :size="30" :show-second="false" hour12 :show-date="false" />
    </CgxSpace>

    <CgxButton size="sm" @click="tick">往后拨一秒</CgxButton>
  </CgxSpace>
</template>

<style scoped>
.cap {
  font-size: 11.5px;
  letter-spacing: 0.1em;
  color: var(--cgx-color-text-3);
}
</style>
