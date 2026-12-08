<!-- 复选框组 -->
<!-- CgxCheckboxGroup 的 v-model 是数组；max / min 限制可选数量，vertical 纵向排列。 -->
<script setup lang="ts">
import { ref } from 'vue'

const picked = ref<Array<string | number>>(['胶片'])
const limited = ref<Array<string | number>>([])

const tags = [
  { value: 'film', label: '胶片' },
  { value: 'night', label: '夜灯' },
  { value: 'summer', label: '夏天' },
  { value: 'rain', label: '雨天' },
]
</script>

<template>
  <CgxSpace direction="vertical" :size="16">
    <div>
      <CgxCheckboxGroup v-model="picked">
        <CgxCheckbox v-for="t in tags" :key="t.value" :value="t.value" :label="t.label" />
      </CgxCheckboxGroup>
      <p style="margin: 8px 0 0; font-size: 13px; opacity: 0.65">已选：{{ picked.join('、') || '无' }}</p>
    </div>

    <div>
      <p style="margin: 0 0 8px; font-size: 13px; opacity: 0.65">最多选 2 个</p>
      <CgxCheckboxGroup v-model="limited" :max="2">
        <CgxCheckbox v-for="t in tags" :key="t.value" :value="t.value" :label="t.label" />
      </CgxCheckboxGroup>
    </div>

    <CgxCheckboxGroup v-model="picked" vertical size="sm">
      <CgxCheckbox v-for="t in tags" :key="t.value" :value="t.value" :label="t.label" />
    </CgxCheckboxGroup>
  </CgxSpace>
</template>
