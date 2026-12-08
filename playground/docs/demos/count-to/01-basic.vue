<!-- 基础数字动画 -->
<!-- value 变化时自动从旧值滚动到新值；effect 可选 count / roll / flip。 -->
<script setup lang="ts">
import { ref } from 'vue'

const price = ref(2680.5)
const count = ref(128)
const rolling = ref(9321)

function add() {
  price.value = Number((price.value + Math.random() * 400).toFixed(2))
  count.value += 7
  rolling.value += Math.floor(Math.random() * 900)
}
</script>

<template>
  <CgxSpace direction="vertical" :size="14">
    <CgxSpace :size="28" wrap align="end">
      <CgxCountTo :value="price" prefix="¥" :decimals="2" effect="count" font-size="26" mono />
      <CgxCountTo :value="count" suffix=" 次" effect="roll" font-size="26" mono />
      <CgxCountTo :value="rolling" separator="," effect="flip" font-size="26" mono />
    </CgxSpace>

    <CgxButton size="sm" @click="add">加一点数字</CgxButton>
  </CgxSpace>
</template>
