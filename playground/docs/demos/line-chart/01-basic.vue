<!-- 基础折线 -->
<!-- 默认平滑 + 面积填充，关掉用 :smooth="false" :area="false"。 -->
<template>
  <CgxLineChart
    :series="series"
    :x-axis="xAxis"
    :y-axis="{ type: 'value' }"
    :legend="{}"
    :tooltip="{ trigger: 'axis' }"
    :height="280"
  />
</template>

<script setup lang="ts">
const xAxis = {
  type: 'category' as const,
  data: ['1994', '1996', '1998', '2000', '2002', '2004', '2006', '2008'],
}

const series = [
  { name: '在册人口', data: [312, 298, 276, 254, 231, 208, 186, 164] },
  { name: '常住人口', data: [305, 281, 250, 219, 186, 152, 121, 96] },
]
</script>
