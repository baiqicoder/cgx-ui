<!-- 基础开关 -->
<!-- active-value / inactive-value 可以换成字符串；inline-prompt 把文字塞进开关里。 -->
<script setup lang="ts">
import { ref } from 'vue'

const on = ref(true)
const dark = ref(false)
const status = ref('on')
const autoSave = ref(true)
</script>

<template>
  <CgxSpace :size="16" align="center">
    <CgxSwitch v-model="on" aria-label="示例开关" />
    <CgxSwitch v-model="dark" active-text="夜间" inactive-text="白天" inline-prompt aria-label="夜间模式" />
    <CgxSwitch v-model="autoSave" active-text="自动保存" inactive-text="手动保存" inline-prompt aria-label="保存方式" />
    <CgxSwitch v-model="status" active-value="on" inactive-value="off" aria-label="状态开关" />
    <CgxSwitch :model-value="true" loading aria-label="加载中开关" />
    <CgxSwitch :model-value="false" disabled aria-label="禁用开关" />
  </CgxSpace>
</template>
