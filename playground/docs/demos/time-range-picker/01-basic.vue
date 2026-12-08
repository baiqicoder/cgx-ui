<!-- 基础时间区间 -->
<!-- v-model 是 [开始, 结束]；auto-swap 让结束早于开始时自动对调。 -->
<script setup lang="ts">
import { ref } from 'vue'

const range = ref<[string, string] | null>(['09:00', '18:00'])
const night = ref<[string, string] | null>(['22:00', '06:00'])
</script>

<template>
  <CgxSpace direction="vertical" :size="16" style="max-width: 260px">
    <CgxTimeRangePicker v-model="range" clearable />
    <CgxTimeRangePicker v-model="night" auto-swap placeholder="跨夜自动对调" />
    <CgxTimeRangePicker :model-value="range" format="HH:mm:ss" :minute-step="15" />
    <CgxTimeRangePicker :model-value="range" disabled />
    <p style="margin: 0; font-size: 13px; opacity: 0.65">
      营业：{{ range ? `${range[0]} - ${range[1]}` : '空' }}
    </p>
  </CgxSpace>
</template>
