<!-- 基础树选择 -->
<!-- data 复用 CgxTree 的节点结构；单选时 v-model 是 key，checkable 打开勾选。 -->
<script setup lang="ts">
import { ref } from 'vue'

const single = ref<string | number | null>('vue')

const data = [
  {
    key: 'frontend',
    label: '前端',
    children: [
      { key: 'vue', label: 'Vue' },
      { key: 'react', label: 'React' },
      { key: 'css', label: 'CSS', disabled: true },
    ],
  },
  {
    key: 'backend',
    label: '后端',
    children: [
      { key: 'go', label: 'Go' },
      { key: 'node', label: 'Node.js' },
    ],
  },
]
</script>

<template>
  <CgxSpace direction="vertical" :size="16" style="max-width: 320px">
    <CgxTreeSelect v-model="single" :data="data" clearable placeholder="请选择技术栈" />
    <CgxTreeSelect :data="data" checkable placeholder="带勾选框" />
    <CgxTreeSelect :data="data" disabled placeholder="禁用" />
    <p style="margin: 0; font-size: 13px; opacity: 0.65">已选：{{ single ?? '空' }}</p>
  </CgxSpace>
</template>
