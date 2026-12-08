<!-- 基础表格 -->
<!-- columns 里 key 对应数据字段，也可以写成 #cell-{key} 插槽自己渲染。 -->
<script setup lang="ts">
import type { TableColumn } from '@/index'

const columns: TableColumn[] = [
  { key: 'title', title: '照片', minWidth: 160 },
  { key: 'year', title: '年份', width: 100 },
  { key: 'place', title: '地点' },
]

const data = [
  { id: 1, title: '外婆家的院子', year: '1998', place: '苏州' },
  { id: 2, title: '雨后的巷口', year: '2001', place: '杭州' },
  { id: 3, title: '海边的那天', year: '2003', place: '青岛' },
]
</script>

<template>
  <CgxTable row-key="id" :columns="columns" :data="data" stripe bordered>
    <template #cell-year="{ value }">
      <CgxTag size="sm" plain>{{ value }}</CgxTag>
    </template>
  </CgxTable>
</template>
