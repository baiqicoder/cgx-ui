<!-- 基础穿梭框 -->
<!-- data 是全量数据，v-model 是右侧已选的 key 数组；filterable 两边都可搜索。 -->
<script setup lang="ts">
import { ref } from 'vue'

const picked = ref<Array<string | number>>(['vue'])

const data = [
  { key: 'vue', label: 'Vue', description: '渐进式框架' },
  { key: 'react', label: 'React', description: '函数式 UI' },
  { key: 'svelte', label: 'Svelte', description: '编译期优化' },
  { key: 'solid', label: 'Solid', description: '细粒度响应' },
  { key: 'angular', label: 'Angular', description: '全家桶方案' },
  { key: 'qwik', label: 'Qwik', description: '可恢复性渲染', disabled: true },
]
</script>

<template>
  <CgxSpace direction="vertical" :size="16">
    <CgxTransfer
      v-model="picked"
      :data="data"
      :titles="['候选', '已选']"
      filterable
      :height="260"
    />
    <p style="margin: 0; font-size: 13px; opacity: 0.65">已选：{{ picked.join('、') || '空' }}</p>
  </CgxSpace>
</template>
