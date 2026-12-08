<!-- 基础输入 -->
<!-- clearable 清空、show-password 切换明文、prefix/suffix 插槽。 -->
<script setup lang="ts">
import { ref } from 'vue'

const text = ref('')
const pwd = ref('')
</script>

<template>
  <CgxSpace direction="vertical" :size="12" style="width: 100%; max-width: 360px">
    <CgxInput v-model="text" placeholder="写点什么" clearable>
      <template #prefix><CgxIcon name="search" :size="14" /></template>
    </CgxInput>
    <CgxInput v-model="pwd" type="password" show-password placeholder="密码" />
    <CgxInput model-value="只读内容" readonly />
    <CgxInput model-value="禁用" disabled />
  </CgxSpace>
</template>
