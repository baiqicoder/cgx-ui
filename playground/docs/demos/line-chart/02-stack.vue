<!-- 堆叠面积 -->
<!-- 同 stack 名的系列会累加，面积填充叠起来看总量变化。 -->
<template>
  <CgxLineChart
    :series="series"
    :x-axis="xAxis"
    :y-axis="{ type: 'value' }"
    :legend="{}"
    :tooltip="tooltip"
    :height="280"
  />
</template>

<script setup lang="ts">
const xAxis = {
  type: 'category' as const,
  data: ['2018', '2019', '2020', '2021', '2022', '2023'],
}

const series = [
  { name: '水田', stack: '地', data: [120, 118, 116, 112, 108, 104] },
  { name: '旱地', stack: '地', data: [64, 66, 68, 70, 72, 74] },
  { name: '林地', stack: '地', data: [210, 214, 219, 226, 232, 240] },
]

const tooltip = {
  trigger: 'axis' as const,
  valueFormatter: (v: number) => `${v} 亩`,
}
</script>
