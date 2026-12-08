<!-- 单个复选框 -->
<!-- 单独使用时 v-model 是布尔值；indeterminate 用于「部分选中」，size 三档。 -->
<script setup lang="ts">
import { ref } from 'vue'

const agree = ref(true)
const half = ref(false)
const sizes = ref<'sm' | 'md' | 'lg'>('md')
</script>

<template>
  <CgxSpace direction="vertical" :size="12">
    <CgxCheckbox v-model="agree" label="记住这台设备" />
    <CgxCheckbox v-model="half" indeterminate label="半选状态（表头全选常用）" />
    <CgxCheckbox :model-value="true" disabled label="禁用且已选中" />
    <CgxCheckbox :model-value="false" disabled label="禁用未选中" />

    <CgxSpace :size="12">
      <CgxCheckbox v-model="agree" size="sm" label="小" />
      <CgxCheckbox v-model="agree" size="md" label="中" />
      <CgxCheckbox v-model="agree" size="lg" label="大" />
    </CgxSpace>
  </CgxSpace>
</template>
