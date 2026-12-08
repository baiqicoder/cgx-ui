<!-- 多维对比 -->
<!-- indicator 定义维度与上限，data[].value 按维度顺序给数值。 -->
<template>
  <CgxSpace :size="16" wrap>
    <CgxRadarChart
      :indicator="indicator"
      :series="series"
      :legend="{ position: 'bottom' }"
      :height="320"
      style="width: 340px"
    />
    <CgxRadarChart
      :indicator="indicator"
      :series="series"
      shape="circle"
      :split-number="5"
      :legend="{ position: 'bottom' }"
      :height="320"
      style="width: 340px"
    />
  </CgxSpace>
</template>

<script setup lang="ts">
const indicator = [
  { name: '日照', max: 100 },
  { name: '雨水', max: 100 },
  { name: '土质', max: 100 },
  { name: '坡度', max: 100 },
  { name: '交通', max: 100 },
  { name: '产量', max: 100 },
]

const series = [
  {
    name: '半岭村',
    data: [{ name: '半岭村', value: [72, 88, 64, 42, 30, 76] }],
  },
  {
    name: '邻村',
    data: [{ name: '邻村', value: [64, 72, 70, 58, 62, 68] }],
  },
]
</script>
