<!-- 下拉菜单 -->
<!-- items 支持 icon / shortcut / danger / divider，select 事件拿到 key。 -->
<script setup lang="ts">
import { message, type DropdownItem } from '@/index'

const items: DropdownItem[] = [
  { key: 'edit', label: '编辑', icon: 'edit' },
  { key: 'dup', label: '复制一份', icon: 'photo', shortcut: '⌘D' },
  { key: 'd1', label: '', divider: true },
  { key: 'del', label: '删除', icon: 'trash', danger: true },
]

function onSelect(key: string | number) {
  message.info(`选择了：${key}`)
}
</script>

<template>
  <CgxDropdown :items="items" @select="onSelect">
    <CgxButton size="sm">
      更多操作
      <template #icon><CgxIcon name="more" :size="14" /></template>
    </CgxButton>
  </CgxDropdown>
</template>
