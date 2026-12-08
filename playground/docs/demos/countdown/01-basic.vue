<!-- 倒计时 -->
<!-- 传目标时间或剩余时长，@finish 在归零时触发。 -->
<script setup lang="ts">
import { ref } from 'vue'

const target = Date.now() + 1000 * 60 * 60 * 26
const finished = ref(false)
</script>

<template>
  <CgxSpace direction="vertical" :size="14">
    <CgxCountdown :value="target" show-days />
    <CgxCountdown :value="5000" format="mm:ss" @finish="finished = true" />
    <p style="margin: 0; color: var(--cgx-color-text-3); font-size: 12px">
      {{ finished ? '倒计时结束了' : '5 秒的那个还在跑…' }}
    </p>
  </CgxSpace>
</template>
