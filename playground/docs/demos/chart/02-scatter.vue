<!-- 散点：数值 x 轴 -->
<!-- 数据写成 [x, y] 二元组，xAxis.type 设为 value 即可，和 ECharts 一致。 -->
<template>
  <CgxChart :option="option" :height="280" />
</template>

<script setup lang="ts">
import type { ChartOption } from 'cgx-ui'

const option: ChartOption = {
  tooltip: { trigger: 'item' },
  xAxis: { type: 'value', name: '年份', splitNumber: 6 },
  yAxis: { type: 'value', name: '产量' },
  series: [
    {
      type: 'scatter',
      name: '枇杷',
      symbolSize: 7,
      data: [
        [1994, 32],
        [1996, 41],
        [1997, 38],
        [1999, 55],
        [2001, 62],
        [2003, 58],
        [2005, 71],
        [2008, 83],
        [2011, 79],
        [2014, 92],
        [2017, 104],
        [2020, 118],
      ],
    },
  ],
}
</script>
