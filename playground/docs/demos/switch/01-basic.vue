<!-- 基础开关 -->
<!-- active-value / inactive-value 可以换成字符串；inline-prompt 把文字塞进开关里。 -->
<script setup lang="ts">
import { ref } from 'vue'

const on = ref(true)
const dark = ref(false)
const status = ref('on')
</script>

<template>
  <CgxSpace :size="16" align="center">
    <CgxSwitch v-model="on" />
    <CgxSwitch v-model="dark" active-text="夜间" inactive-text="白天" inline-prompt />
    <CgxSwitch v-model="status" active-value="on" inactive-value="off" />
    <CgxSwitch :model-value="true" loading />
    <CgxSwitch :model-value="false" disabled />
  </CgxSpace>
</template>
