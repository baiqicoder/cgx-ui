<!-- 日历面板 -->
<!-- v-model 绑定选中的日期；点标题里的年份 / 月份可直接跳到年 / 月面板，quick-select 关掉就只是静态标题。 -->
<script setup lang="ts">
import { ref } from 'vue'

const picked = ref<Date | null>(new Date())

/** 周末不可选 */
const isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6
</script>

<template>
  <CgxSpace :size="20" wrap align="start">
    <CgxCard shadow="always" style="width: 320px">
      <CgxCalendar v-model="picked" show-today />
    </CgxCard>

    <CgxCard shadow="always" style="width: 320px">
      <CgxCalendar :disabled-date="isWeekend" :first-day-of-week="1" show-week-number />
    </CgxCard>

    <p style="margin: 0; font-size: 13px; opacity: 0.65">
      选中：{{ picked ? picked.toLocaleDateString() : '空' }}
    </p>
  </CgxSpace>
</template>
