<!-- 分页 -->
<!-- v-model 是当前页；show-size-changer / show-jumper 打开每页条数与跳转。 -->
<script setup lang="ts">
import { ref } from 'vue'

const page = ref(1)
const pageSize = ref(10)
</script>

<template>
  <CgxSpace direction="vertical" :size="14">
    <CgxPagination v-model="page" :total="268" />
    <CgxPagination
      v-model="page"
      v-model:page-size="pageSize"
      :total="268"
      show-size-changer
      show-jumper
    />
    <CgxPagination v-model="page" :total="268" simple />
  </CgxSpace>
</template>
