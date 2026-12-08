<!-- 基础时间选择 -->
<!-- format 决定是否带秒；hour-step / minute-step 控制步长，min-time / max-time 限制范围。 -->
<script setup lang="ts">
import { ref } from 'vue'

const time = ref('09:30')
const precise = ref('09:30:00')
const ranged = ref('10:00')
</script>

<template>
  <CgxSpace direction="vertical" :size="16" style="max-width: 240px">
    <CgxTimePicker v-model="time" clearable />
    <CgxTimePicker v-model="precise" format="HH:mm:ss" placeholder="精确到秒" />
    <CgxTimePicker v-model="ranged" min-time="08:00" max-time="18:00" placeholder="只能选 08:00-18:00" />
    <CgxTimePicker v-model="time" :hour-step="2" :minute-step="15" placeholder="步长 2h / 15min" />
    <CgxTimePicker :model-value="time" disabled />
    <p style="margin: 0; font-size: 13px; opacity: 0.65">{{ time }} ／ {{ precise }} ／ {{ ranged }}</p>
  </CgxSpace>
</template>
