<!-- 新手引导 -->
<!-- steps 里 target 传选择器（留空则居中）；点「开始」会遮罩页面并逐步高亮。 -->
<script setup lang="ts">
import { ref } from 'vue'

const open = ref(false)

const steps = [
  { title: '欢迎', description: '这是一段三步的引导，点「下一步」继续。' },
  {
    target: '#tour-target-input',
    title: '输入框',
    description: '这一步会高亮下面的输入框。',
    placement: 'bottom' as const,
    width: 260,
  },
  {
    target: '#tour-target-btn',
    title: '按钮',
    description: '最后一步指向按钮，点「完成」结束。',
    placement: 'right' as const,
  },
]
</script>

<template>
  <CgxSpace :size="12" wrap align="center">
    <CgxInput id="tour-target-input" placeholder="我是被高亮的输入框" style="width: 200px" />
    <CgxButton id="tour-target-btn" type="primary" @click="open = true">开始引导</CgxButton>

    <CgxTour v-model="open" :steps="steps" :padding="6" :mask-opacity="0.55" />
  </CgxSpace>
</template>
