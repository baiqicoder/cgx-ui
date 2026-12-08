<!-- 加载中 -->
<!-- 四种指示器；wrapper 会把内容包起来加遮罩。 -->
<script setup lang="ts">
import { ref } from 'vue'

const spinning = ref(true)
</script>

<template>
  <CgxSpace direction="vertical" :size="16" style="width: 100%">
    <CgxSpace :size="26" align="center">
      <CgxSpin />
      <CgxSpin variant="dots" />
      <CgxSpin variant="pulse" />
      <CgxSpin variant="bars" />
    </CgxSpace>

    <CgxSwitch v-model="spinning" active-text="加载" inactive-text="停止" inline-prompt />

    <CgxSpin :spinning="spinning" tip="正在冲洗底片…">
      <CgxCard title="暗房" subtitle="红灯下的等待">照片正在显影，别着急。</CgxCard>
    </CgxSpin>
  </CgxSpace>
</template>
