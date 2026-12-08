<!-- 分段控制 -->
<!-- options 可以是字符串数组，也可以是 { label, value }；block 撑满整行。 -->
<script setup lang="ts">
import { ref } from 'vue'
import type { SegmentedValue } from '@/index'

const theme = ref<SegmentedValue>('album')
const size = ref<SegmentedValue>('md')
</script>

<template>
  <CgxSpace direction="vertical" :size="12" style="width: 100%; max-width: 380px">
    <CgxSegmented
      v-model="theme"
      :options="[
        { label: '旧相册', value: 'album' },
        { label: '暮色', value: 'dusk' },
        { label: '夜灯', value: 'lamp' },
      ]"
    />
    <CgxSegmented v-model="size" :options="['sm', 'md', 'lg']" block />
    <CgxSegmented :model-value="'album'" :options="['旧相册', '暮色']" disabled />
  </CgxSpace>
</template>
