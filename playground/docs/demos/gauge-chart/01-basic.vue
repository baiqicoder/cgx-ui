<!-- 仪表盘 -->
<!-- data 只取第一项；formatter 里 {value} 会被替换成读数。 -->
<template>
  <CgxSpace :size="16" wrap>
    <CgxGaugeChart
      :data="[{ name: '库房湿度', value: 68 }]"
      :max="100"
      formatter="{value}%"
      :height="260"
      style="width: 280px"
    />
    <CgxGaugeChart
      :data="[{ name: '今年收成', value: 74 }]"
      :max="120"
      formatter="{value} 担"
      :ring-width="16"
      :height="260"
      style="width: 280px"
    />
    <CgxGaugeChart
      :data="[{ name: '柴火存量', value: 42 }]"
      :max="100"
      :pointer="false"
      formatter="{value} 捆"
      :height="260"
      style="width: 280px"
    />
  </CgxSpace>
</template>
