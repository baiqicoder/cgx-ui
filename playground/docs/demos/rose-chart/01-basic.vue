<!-- 南丁格尔玫瑰 -->
<!-- 半径随数值变化；rose-type="area" 改成按面积比例。 -->
<template>
  <CgxRoseChart
    :series="series"
    :legend="{ position: 'bottom' }"
    :tooltip="tooltip"
    :height="340"
  />
</template>

<script setup lang="ts">
const series = [
  {
    name: '作物',
    data: [
      { name: '水稻', value: 128 },
      { name: '玉米', value: 86 },
      { name: '红薯', value: 64 },
      { name: '油菜', value: 42 },
      { name: '枇杷', value: 96 },
      { name: '笋', value: 58 },
    ],
  },
]

const tooltip = { valueFormatter: (v: number) => `${v} 担` }
</script>
