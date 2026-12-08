<!-- 直接吃 ECharts 的 option -->
<!-- 结构和 ECharts 一模一样，series[].type 决定画什么；同一份配置搬到 echarts 里也能跑。 -->
<template>
  <CgxChart :option="option" :height="300" />
</template>

<script setup lang="ts">
import type { ChartOption } from 'cgx-ui'

const option: ChartOption = {
  title: { text: '1994 年的雨量', subtext: '单位：毫米' },
  tooltip: { trigger: 'axis', valueFormatter: (v) => `${v} mm` },
  legend: {},
  xAxis: {
    type: 'category',
    data: ['一月', '二月', '三月', '四月', '五月', '六月'],
  },
  yAxis: { type: 'value' },
  series: [
    { type: 'bar', name: '县城', data: [42, 58, 96, 130, 168, 210] },
    {
      type: 'line',
      name: '山上',
      data: [60, 72, 118, 156, 190, 245],
      smooth: true,
      areaStyle: {},
    },
  ],
}
</script>
