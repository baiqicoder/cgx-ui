<!-- 日期选择 -->
<!-- format 控制显示格式，min/max 与 disabled-date 限制可选范围；点面板标题的年份 / 月份可快速跳年、跳月。 -->
<script setup lang="ts">
import { ref } from 'vue'

const date = ref<Date | string | null>(null)
const birthday = ref<Date | string | null>(null)

const disableFuture = (d: Date) => d.getTime() > Date.now()
</script>

<template>
  <CgxSpace :size="12" wrap>
    <CgxDatePicker v-model="date" placeholder="选择日期" clearable />
    <CgxDatePicker v-model="birthday" format="YYYY年MM月DD日" :disabled-date="disableFuture" />
    <CgxDatePicker :model-value="'2024-05-01'" disabled />
  </CgxSpace>
</template>
