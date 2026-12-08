<!-- 分组与堆叠 -->
<!-- 不加 stack 就并排，加了 stack 且同名就堆叠；柱顶圆角由 borderRadius 控制。 -->
<template>
  <CgxBarChart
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
  data: ['半岭', '枇杷坳', '上寨', '下寨', '对门'],
}

const series = [
  { name: '常住户', stack: '户', data: [18, 12, 9, 14, 7] },
  { name: '外出务工', stack: '户', data: [22, 16, 11, 8, 13] },
  { name: '空置', stack: '户', data: [6, 4, 3, 2, 5] },
]

const tooltip = {
  trigger: 'axis' as const,
  valueFormatter: (v: number) => `${v} 户`,
}
</script>
