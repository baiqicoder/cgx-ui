<!-- 标签输入 -->
<!-- 回车或分隔符成标签，max-count 限制数量，validator 校验。 -->
<script setup lang="ts">
import { ref } from 'vue'

const tags = ref(['旧相册', '暮色'])
</script>

<template>
  <CgxSpace direction="vertical" :size="12" style="width: 100%; max-width: 420px">
    <CgxTagInput v-model="tags" placeholder="输入后按回车" clearable />
    <CgxTagInput
      v-model="tags"
      :max-count="4"
      tag-type="primary"
      :validator="(v: string) => (v.length <= 6 ? true : '别超过 6 个字')"
    />
  </CgxSpace>
</template>
