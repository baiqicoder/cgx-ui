<!-- 快速选年 / 选月 -->
<!-- 点标题里的年份或月份进入年 / 月面板；超出 min / max 的年月会自动禁用。 -->
<script setup lang="ts">
import { ref } from 'vue'

const picked = ref<Date | null>(new Date(2020, 9, 12))
</script>

<template>
  <CgxSpace :size="20" wrap align="start">
    <CgxCard shadow="always" style="width: 320px">
      <CgxCalendar v-model="picked" min-date="2018-03-01" max-date="2024-09-30" />
    </CgxCard>

    <p style="margin: 0; font-size: 13px; opacity: 0.65">
      选中：{{ picked ? picked.toLocaleDateString() : '空' }}<br />
      可选范围 2018-03 ~ 2024-09，范围外的年月在快选面板里是划掉的
    </p>
  </CgxSpace>
</template>
