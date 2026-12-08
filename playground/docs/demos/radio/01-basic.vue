<!-- 单选框 -->
<!-- 一组 CgxRadio 放在 CgxRadioGroup 里，v-model 绑定选中的值。 -->
<script setup lang="ts">
import { ref } from 'vue'

const size = ref<string | number>('md')
</script>

<template>
  <CgxSpace direction="vertical" :size="14">
    <CgxRadioGroup v-model="size">
      <CgxRadio value="sm" label="紧凑" />
      <CgxRadio value="md" label="标准" />
      <CgxRadio value="lg" label="宽松" />
      <CgxRadio value="xl" label="超大（禁用）" disabled />
    </CgxRadioGroup>

    <p style="margin: 0; font-size: 13px; opacity: 0.65">当前：{{ size }}</p>
  </CgxSpace>
</template>
