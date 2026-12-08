<!-- 数字输入 -->
<!-- 长按加减可以连续变化；precision 控制小数位，controls-position 换按钮位置。 -->
<script setup lang="ts">
import { ref } from 'vue'

const num = ref<number | null>(3)
const price = ref<number | null>(9.9)
</script>

<template>
  <CgxSpace :size="12" wrap>
    <CgxInputNumber v-model="num" :min="0" :max="10" />
    <CgxInputNumber v-model="price" :precision="2" :step="0.5" suffix="元" />
    <CgxInputNumber v-model="num" controls-position="right" />
    <CgxInputNumber :model-value="5" disabled />
  </CgxSpace>
</template>
