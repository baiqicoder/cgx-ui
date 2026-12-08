<!-- 大数据量虚拟滚动 -->
<!-- height 固定表体高度，超过 virtual-threshold 行自动开虚拟滚动，只渲染可视区。 -->
<script setup lang="ts">
import type { TableColumn } from '@/index'

const columns: TableColumn[] = [
  { key: 'id', title: '#', width: 80 },
  { key: 'title', title: '标题' },
  { key: 'year', title: '年份', width: 100 },
]

const data = Array.from({ length: 2000 }, (_, i) => ({
  id: i + 1,
  title: `第 ${i + 1} 张底片`,
  year: String(1970 + (i % 50)),
}))
</script>

<template>
  <CgxTable row-key="id" :columns="columns" :data="data" :height="320" stripe selectable />
</template>
