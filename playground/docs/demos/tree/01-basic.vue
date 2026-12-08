<!-- 树形控件 -->
<!-- checkable 勾选父子联动；height 打开虚拟滚动；label 插槽自定义节点。 -->
<script setup lang="ts">
import { ref } from 'vue'
import type { TreeNode } from '@/index'

const data: TreeNode[] = [
  {
    key: '1998',
    label: '1998 年',
    children: [
      { key: '1998-07', label: '七月 · 外婆家的院子' },
      { key: '1998-08', label: '八月 · 海边的黄昏' },
    ],
  },
  {
    key: '2001',
    label: '2001 年',
    children: [{ key: '2001-03', label: '三月 · 雨后的巷口' }],
  },
]

const checked = ref<Array<string | number>>(['1998-07'])
</script>

<template>
  <CgxTree
    :data="data"
    :checked-keys="checked"
    checkable
    default-expand-all
    show-line
    @update:checked-keys="checked = $event as Array<string | number>"
  >
    <template #label="{ node }">
      <span>{{ node.label }}</span>
    </template>
  </CgxTree>
</template>
