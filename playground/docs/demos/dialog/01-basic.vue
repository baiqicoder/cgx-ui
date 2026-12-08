<!-- 命令式对话框 -->
<!-- confirm / alert / prompt 都返回 Promise：确认 resolve(true)，取消 resolve(false)。 -->
<script setup lang="ts">
import { dialog, message } from '@/index'

async function confirm() {
  const ok = await dialog.confirm({
    title: '真的要清空吗？',
    content: '清空之后，这些记录就找不回来了。',
    confirmText: '清空',
    beforeConfirm: () => {
      message.loading('正在清空…', 600)
    },
  })
  message[ok ? 'success' : 'info'](ok ? '已清空' : '取消了')
}

async function prompt() {
  const value = await dialog.prompt({
    title: '给相册起个名字',
    input: { placeholder: '比如：1998 年的夏天', defaultValue: '' },
  })
  if (value) message.success(`新名字：${value}`)
}
</script>

<template>
  <CgxSpace wrap :size="10">
    <CgxButton size="sm" type="danger" plain @click="confirm">confirm</CgxButton>
    <CgxButton size="sm" @click="dialog.alert({ title: '只是一句提醒', content: '底片怕潮。' })">
      alert
    </CgxButton>
    <CgxButton size="sm" @click="prompt">prompt</CgxButton>
  </CgxSpace>
</template>
