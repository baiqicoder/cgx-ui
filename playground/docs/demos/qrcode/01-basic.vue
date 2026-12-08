<!-- 二维码 -->
<!-- 内置编码器，SVG 渲染；status 可以切成加载中 / 已失效。 -->
<script setup lang="ts">
import { ref } from 'vue'

const value = ref('https://example.com/cgx-ui')
const status = ref<'active' | 'loading' | 'expired'>('active')
</script>

<template>
  <CgxSpace :size="24" wrap align="start">
    <CgxQRCode :value="value" label="扫码看文档" />
    <CgxQRCode :value="value" :size="120" :status="status" @click="status = 'active'" />
    <CgxSpace direction="vertical" :size="8">
      <CgxInput v-model="value" size="sm" placeholder="改一下内容" />
      <CgxSegmented
        :model-value="status"
        :options="[
          { label: '正常', value: 'active' },
          { label: '加载', value: 'loading' },
          { label: '失效', value: 'expired' },
        ]"
        size="sm"
        @update:model-value="status = $event as typeof status"
      />
    </CgxSpace>
  </CgxSpace>
</template>
