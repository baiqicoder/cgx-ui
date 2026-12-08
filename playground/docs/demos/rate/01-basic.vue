<!-- 评分 -->
<!-- allow-half 半星；show-text 配合 texts 显示分档文案。 -->
<script setup lang="ts">
import { ref } from 'vue'

const score = ref(3.5)
const plain = ref(4)
</script>

<template>
  <CgxSpace direction="vertical" :size="12">
    <CgxRate v-model="score" allow-half show-text :texts="['很差', '一般', '还行', '不错', '难忘']" />
    <CgxRate v-model="plain" />
    <CgxRate :model-value="2" disabled />
    <CgxRate :model-value="4" readonly />
  </CgxSpace>
</template>
