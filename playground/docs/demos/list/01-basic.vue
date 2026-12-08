<!-- 基础列表 -->
<!-- data 配 #item 插槽自己渲染每一项；bordered / split / striped 控制外观。 -->
<script setup lang="ts">
import { ref } from 'vue'

interface Row {
  id: number
  title: string
  desc: string
}

const data = ref<Row[]>([
  { id: 1, title: '旧相册', desc: '边角已经卷了起来' },
  { id: 2, title: '夜灯', desc: '灯罩上落了一层灰' },
  { id: 3, title: '胶片相机', desc: '快门声还是很轻' },
])
</script>

<template>
  <CgxList :data="data" row-key="id" bordered split clickable style="max-width: 420px">
    <template #header>
      <div style="padding: 12px 14px; font-weight: 600">我的收藏</div>
    </template>

    <template #item="{ item }">
      <div style="padding: 12px 14px">
        <div style="font-weight: 600">{{ item.title }}</div>
        <div style="font-size: 13px; opacity: 0.65">{{ item.desc }}</div>
      </div>
    </template>

    <template #footer>
      <div style="padding: 10px 14px; font-size: 13px; opacity: 0.6">共 {{ data.length }} 项</div>
    </template>
  </CgxList>
</template>
