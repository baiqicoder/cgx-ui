<!-- 基础用法 -->
<!-- 八种类型：default / primary / success / warning / danger / info / text / ghost。 -->
<script setup lang="ts">
const types = ['default', 'primary', 'success', 'warning', 'danger', 'info', 'text', 'ghost'] as const
</script>

<template>
  <CgxSpace wrap :size="10">
    <CgxButton v-for="t in types" :key="t" :type="t">{{ t }}</CgxButton>
  </CgxSpace>
</template>
