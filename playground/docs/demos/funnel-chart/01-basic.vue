<!-- 转化漏斗 -->
<!-- 默认按数值从大到小排；label-position 可换到 right 看外侧标签。 -->
<template>
  <CgxSpace :size="16" wrap>
    <CgxFunnelChart
      :data="data"
      label-formatter="{b} {c}"
      :legend="{ position: 'bottom' }"
      :height="320"
      style="width: 320px"
    />
    <CgxFunnelChart
      :data="data"
      label-position="right"
      label-formatter="{b} {d}%"
      :legend="{ show: false }"
      :height="320"
      style="width: 340px"
    />
  </CgxSpace>
</template>

<script setup lang="ts">
const data = [
  { name: '浏览', value: 1000 },
  { name: '收藏', value: 720 },
  { name: '下单', value: 480 },
  { name: '付款', value: 360 },
  { name: '收货', value: 312 },
]
</script>
