<!-- 虚拟列表 -->
<!-- 只渲染可视区，滚动到底部触发 load 事件，has-more 控制还能不能加载。 -->
<script setup lang="ts">
import { ref } from 'vue'

const items = ref(Array.from({ length: 60 }, (_, i) => `第 ${i + 1} 张底片`))
const hasMore = ref(true)

function loadMore() {
  if (items.value.length > 300) {
    hasMore.value = false
    return
  }
  items.value = [
    ...items.value,
    ...Array.from({ length: 20 }, (_, i) => `第 ${items.value.length + i + 1} 张底片`),
  ]
}
</script>

<template>
  <CgxVirtualList :items="items" :height="240" :has-more="hasMore" @load="loadMore">
    <template #default="{ item, index }">
      <div class="row">
        <span>#{{ index + 1 }}</span>
        <span>{{ item }}</span>
      </div>
    </template>
  </CgxVirtualList>
</template>

<style scoped>
.row {
  display: flex;
  gap: 12px;
  padding: 0 12px;
  height: 44px;
  align-items: center;
  border-bottom: 1px solid var(--cgx-color-border);
  font-size: 13px;
  color: var(--cgx-color-text-2);
}
</style>
