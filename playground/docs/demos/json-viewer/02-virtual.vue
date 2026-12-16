<!-- 大 JSON 虚拟滚动 -->
<!-- 给了 max-height 且可见行数超过 virtual-threshold（默认 300）时只渲染可视区那十几行。 -->
<script setup lang="ts">
const list = Array.from({ length: 400 }, (_, i) => ({
  id: i + 1,
  name: `第 ${i + 1} 条记录`,
  ok: i % 3 === 0,
}))

const big = { total: list.length, list }
</script>

<template>
  <CgxJsonViewer :data="big" :deep="4" :max-height="260" :virtual-threshold="100" />
</template>
