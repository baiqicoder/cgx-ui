<!-- 全局配置 -->
<!-- ConfigProvider 统一设置尺寸、禁用、文案与弹层起始 z-index；组件自身传了值优先。 -->
<script setup lang="ts">
import { ref } from 'vue'

const disabled = ref(false)
</script>

<template>
  <CgxSpace direction="vertical" :size="16">
    <CgxConfigProvider size="sm" :disabled="disabled">
      <CgxSpace :size="10" wrap align="center">
        <CgxButton type="primary">小号按钮</CgxButton>
        <CgxInput placeholder="小号输入框" style="width: 160px" />
        <CgxSwitch :model-value="true" aria-label="小号开关" />
        <CgxSelect :options="[{ label: '选项一', value: 1 }]" placeholder="小号选择器" style="width: 140px" />
      </CgxSpace>
    </CgxConfigProvider>

    <CgxConfigProvider size="lg">
      <CgxSpace :size="10" wrap align="center">
        <CgxButton type="primary">大号按钮</CgxButton>
        <CgxButton size="sm">组件自带 size 优先</CgxButton>
      </CgxSpace>
    </CgxConfigProvider>

    <CgxSpace :size="10" align="center">
      <CgxSwitch v-model="disabled" aria-label="切换全局禁用" />
      <CgxText size="sm" type="secondary">切换第一组的全局禁用</CgxText>
    </CgxSpace>
  </CgxSpace>
</template>
