<!-- 评分 -->
<!-- allow-half 半星；show-text 配合 texts 显示分档文案。 -->
<!-- 可以按住星星横向拖动直接改分数（松开才算一次点击）。 -->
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
