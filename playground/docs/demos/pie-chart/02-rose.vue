<!-- 南丁格尔玫瑰图 -->
<!-- roseType 设为 radius，外径随数值变化；配 :donut="false" 更像老式统计图。 -->
<template>
  <CgxPieChart
    :series="series"
    :donut="false"
    rose-type="radius"
    :legend="{ position: 'bottom' }"
    :height="320"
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
</script>
