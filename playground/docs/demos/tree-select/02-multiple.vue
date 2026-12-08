<!-- 多选与懒加载 -->
<!-- multiple 时 v-model 是数组，max-tag-count 控制折叠；lazy + load-data 异步补 children。 -->
<script setup lang="ts">
import { ref } from 'vue'

const picked = ref<Array<string | number>>(['vue', 'go'])

const data = [
  {
    key: 'frontend',
    label: '前端',
    children: [
      { key: 'vue', label: 'Vue' },
      { key: 'react', label: 'React' },
      { key: 'svelte', label: 'Svelte' },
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

const lazyData = ref([
  { key: 'group-a', label: '华东' },
  { key: 'group-b', label: '华南' },
])

/** 展开时按 key 补子节点 */
function loadData(node: Record<string, any>) {
  return new Promise<void>((resolve) => {
    setTimeout(() => {
      node.children = [
        { key: `${node.key}-1`, label: '上海' },
        { key: `${node.key}-2`, label: '杭州' },
      ]
      resolve()
    }, 300)
  })
}
</script>

<template>
  <CgxSpace direction="vertical" :size="16" style="max-width: 360px">
    <CgxTreeSelect v-model="picked" :data="data" multiple clearable placeholder="多选" />
    <CgxTreeSelect :data="data" multiple :max-tag-count="2" placeholder="最多显示 2 个标签" />
    <CgxTreeSelect :data="lazyData" lazy :load-data="loadData" placeholder="懒加载：展开试试" />
    <p style="margin: 0; font-size: 13px; opacity: 0.65">已选：{{ picked.join('、') || '空' }}</p>
  </CgxSpace>
</template>
