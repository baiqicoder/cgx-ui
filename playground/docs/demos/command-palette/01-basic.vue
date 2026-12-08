<!-- 命令面板 -->
<!-- Ctrl/⌘ + K 打开；items 支持 group 分组、keywords 补充搜索词、shortcut 显示快捷键。 -->
<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { message } from '@/index'

const open = ref(false)

const items = [
  { id: 'go-button', label: 'Button 按钮', description: '基础按钮', group: '组件', icon: 'grid', keywords: ['anniu'] },
  { id: 'go-table', label: 'Table 表格', description: '数据表格', group: '组件', icon: 'list' },
  { id: 'go-form', label: 'Form 表单', description: '表单校验', group: '组件', icon: 'edit' },
  { id: 'theme', label: '切换主题', description: '深浅色切换', group: '命令', icon: 'moon', shortcut: '⌘ D' },
  { id: 'reload', label: '重新加载', group: '命令', icon: 'refresh' },
  { id: 'about', label: '关于 cgx-ui', group: '帮助', icon: 'info', disabled: true },
]

function onSelect(item: { label: string }) {
  message.info(`执行：${item.label}`)
}

function onKey(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    open.value = true
  }
}

onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <CgxSpace direction="vertical" :size="12">
    <CgxButton @click="open = true">打开命令面板（或按 Ctrl / ⌘ + K）</CgxButton>

    <CgxCommandPalette
      v-model="open"
      :items="items"
      placeholder="搜索组件或命令…"
      empty-text="没有匹配项"
      @select="onSelect"
    />
  </CgxSpace>
</template>
