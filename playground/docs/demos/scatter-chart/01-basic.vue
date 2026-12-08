<!-- 相关性散点 -->
<!-- 数据写成 [x, y] 二元组，xAxis 会自动切成数值轴；symbol-size 调点大小。 -->
<template>
  <CgxScatterChart
    :series="series"
    :x-axis="xAxis"
    :y-axis="yAxis"
    :tooltip="tooltip"
    :height="300"
  />
</template>

<script setup lang="ts">
const xAxis = { type: 'value' as const, name: '海拔（米）' }
const yAxis = { type: 'value' as const, name: '年产（斤）' }

const series = [
  {
    name: '枇杷',
    data: [
      [620, 180],
      [680, 240],
      [740, 320],
      [780, 410],
      [820, 360],
      [860, 290],
      [900, 190],
    ],
  },
  {
    name: '笋',
    data: [
      [640, 320],
      [700, 380],
      [760, 450],
      [800, 420],
      [850, 340],
      [890, 260],
    ],
  },
]

const tooltip = { valueFormatter: (v: number) => `${v} 斤` }
</script>
