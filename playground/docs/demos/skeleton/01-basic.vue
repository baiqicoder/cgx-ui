<!-- 骨架屏 -->
<!-- loading 为 true 时显示骨架，内容放进默认插槽。 -->
<script setup lang="ts">
import { ref } from 'vue'

const loading = ref(true)
</script>

<template>
  <CgxSpace direction="vertical" :size="14" style="width: 100%; max-width: 460px">
    <CgxSwitch v-model="loading" active-text="加载中" inactive-text="已加载" inline-prompt />

    <CgxSkeleton :loading="loading" avatar :rows="3">
      <CgxCard title="1998 年的夏天" subtitle="摄于外婆家的院子">
        底片放在抽屉最里面，边角已经卷了起来。
      </CgxCard>
    </CgxSkeleton>
  </CgxSpace>
</template>
