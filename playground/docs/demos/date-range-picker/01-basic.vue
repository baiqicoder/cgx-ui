<!-- 基础日期区间 -->
<!-- v-model 是 [开始, 结束]；disabled-date 可以屏蔽某些日期，如周末。 -->
<script setup lang="ts">
import { ref } from 'vue'

const range = ref<Array<Date | string | number | null>>([])
const workday = ref<Array<Date | string | number | null>>([])

const fmt = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** 只允许选工作日 */
const isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6
</script>

<template>
  <CgxSpace direction="vertical" :size="16" style="max-width: 340px">
    <CgxDateRangePicker v-model="range" clearable />
    <CgxDateRangePicker :model-value="range" :placeholder="['入住', '离店']" format="MM月DD日" />
    <CgxDateRangePicker v-model="workday" :disabled-date="isWeekend" placeholder="只能选工作日" />
    <p style="margin: 0; font-size: 13px; opacity: 0.65">
      选中：{{ range[0] ? `${fmt(new Date(range[0] as any))} → ${range[1] ? fmt(new Date(range[1] as any)) : '待选'}` : '空' }}
    </p>
  </CgxSpace>
</template>
