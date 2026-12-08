<!-- 网格与加载态 -->
<!-- grid 传数字就是等宽列数，传对象可按断点响应；loading 显示遮罩。 -->
<script setup lang="ts">
import { ref } from 'vue'

const cards = ref(
  Array.from({ length: 6 }, (_, i) => ({
    id: i + 1,
    title: `第 ${i + 1} 张底片`,
    desc: '摄于外婆家的院子',
  })),
)

const loading = ref(false)

function reload() {
  loading.value = true
  setTimeout(() => (loading.value = false), 900)
}
</script>

<template>
  <CgxSpace direction="vertical" :size="14">
    <CgxList :data="cards" row-key="id" :grid="3" :loading="loading">
      <template #item="{ item }">
        <div
          style="
            padding: 14px;
            border: 1px solid var(--cgx-color-border);
            border-radius: 8px;
            font-size: 13px;
          "
        >
          <div style="font-weight: 600">{{ item.title }}</div>
          <div style="opacity: 0.65">{{ item.desc }}</div>
        </div>
      </template>
    </CgxList>

    <CgxButton size="sm" @click="reload">重新加载</CgxButton>
  </CgxSpace>
</template>
