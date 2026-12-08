<!-- 多选框组 -->
<!-- v-model 是数组；vertical 竖排，min/max 限制勾选数量。 -->
<script setup lang="ts">
import { ref } from 'vue'

const picked = ref<string[]>(['album'])
const options = [
  { value: 'album', label: '旧相册' },
  { value: 'dusk', label: '暮色' },
  { value: 'lamp', label: '夜灯' },
]
</script>

<template>
  <CgxSpace direction="vertical" :size="12">
    <CgxCheckboxGroup v-model="picked">
      <CgxCheckbox v-for="o in options" :key="o.value" :value="o.value">{{ o.label }}</CgxCheckbox>
    </CgxCheckboxGroup>

    <CgxCheckboxGroup v-model="picked" vertical>
      <CgxCheckbox value="album">旧相册</CgxCheckbox>
      <CgxCheckbox value="dusk" disabled>暮色（禁用）</CgxCheckbox>
      <CgxCheckbox value="lamp" :indeterminate="true">夜灯（半选）</CgxCheckbox>
    </CgxCheckboxGroup>

    <p style="margin: 0; color: var(--cgx-color-text-3); font-size: 12px">
      当前选中：{{ picked.join('、') || '无' }}
    </p>
  </CgxSpace>
</template>
