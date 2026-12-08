<!-- 环形图 -->
<!-- 数据结构就是 [{ name, value }]；donut 默认开，:donut="false" 就是实心饼图。 -->
<template>
  <CgxPieChart
    :series="series"
    :legend="{ position: 'bottom' }"
    :tooltip="tooltip"
    :height="300"
  />
</template>

<script setup lang="ts">
const series = [
  {
    name: '常住情况',
    data: [
      { name: '常住户', value: 32 },
      { name: '外出务工', value: 58 },
      { name: '空置', value: 20 },
      { name: '季节性返乡', value: 14 },
    ],
  },
]

const tooltip = { valueFormatter: (v: number) => `${v} 户` }
</script>
