<!-- 验证码输入 -->
<!-- 输入自动跳格、粘贴自动分发；mask 遮住数字，group-size 分组。 -->
<script setup lang="ts">
import { ref } from 'vue'
import { message } from '@/index'

const code = ref('')
const masked = ref('')
</script>

<template>
  <CgxSpace direction="vertical" :size="16">
    <CgxPinInput v-model="code" :length="6" @complete="message.success(`输入完成：${$event}`)" />
    <CgxPinInput v-model="masked" :length="6" :group-size="3" separator=" " mask />
    <CgxPinInput model-value="1234" status="error" label="验证码不对，请重新输入" />
  </CgxSpace>
</template>
