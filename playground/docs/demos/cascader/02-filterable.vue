<!-- 搜索与禁用 -->
<!-- filterable 按 label 模糊匹配，结果里显示完整路径；disabled 整块禁用。 -->
<script setup lang="ts">
import { ref } from 'vue'

const picked = ref<Array<string | number>>([])

const options = [
  {
    value: 'frontend',
    label: '前端',
    children: [
      { value: 'vue', label: 'Vue' },
      { value: 'react', label: 'React' },
      { value: 'css', label: 'CSS' },
    ],
  },
  {
    value: 'backend',
    label: '后端',
    children: [
      { value: 'go', label: 'Go' },
      { value: 'node', label: 'Node.js' },
      { value: 'java', label: 'Java' },
    ],
  },
]
</script>

<template>
  <CgxSpace direction="vertical" :size="16" style="max-width: 320px">
    <CgxCascader
      v-model="picked"
      :options="options"
      filterable
      clearable
      placeholder="输入 vue / go 搜索"
    />
    <CgxCascader :options="options" disabled placeholder="禁用状态" />
    <CgxCascader :options="options" status="error" placeholder="错误状态" />
  </CgxSpace>
</template>
