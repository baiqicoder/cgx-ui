<!-- 面积图 -->
<!-- 折线 + 面积填充，opacity 控制浓度；多系列时自动堆叠观感更清楚。 -->
<template>
  <CgxAreaChart
    :series="series"
    :x-axis="xAxis"
    :legend="{ position: 'top' }"
    :tooltip="tooltip"
    :height="300"
  />
</template>

<script setup lang="ts">
const xAxis = { data: ['1987', '1992', '1997', '2002', '2007', '2012', '2017', '2022'] }

const series = [
  {
    name: '在村人口',
    data: [186, 172, 158, 141, 118, 96, 74, 58],
  },
  {
    name: '返乡过年',
    data: [0, 8, 22, 46, 71, 88, 96, 104],
  },
]

const tooltip = { valueFormatter: (v: number) => `${v} 人` }
</script>
