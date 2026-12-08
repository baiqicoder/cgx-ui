<!-- 滑块 -->
<!-- range 双滑块；marks 标刻度；vertical 竖向。 -->
<script setup lang="ts">
import { ref } from 'vue'
import type { SliderValue } from '@/index'

const single = ref<SliderValue>(42)
const range = ref<SliderValue>([20, 70])
</script>

<template>
  <CgxSpace direction="vertical" :size="20" style="width: 100%; max-width: 420px">
    <CgxSlider v-model="single" />
    <CgxSlider v-model="range" range />
    <CgxSlider
      v-model="single"
      :marks="{ 0: '暗', 50: '中', 100: '亮' }"
      show-stops
      :step="10"
    />
    <CgxSlider :model-value="60" disabled />
  </CgxSpace>
</template>
