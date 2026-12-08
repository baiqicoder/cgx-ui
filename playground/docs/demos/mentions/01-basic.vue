<!-- 提及输入 -->
<!-- 输入 prefix（默认 @）后弹出候选，选中会把名字插进文本；也可用 fetch 远程搜索。 -->
<script setup lang="ts">
import { ref } from 'vue'

const text = ref('')
const remoteText = ref('')

const people = [
  { value: 'lin', label: '林小满', description: '设计' },
  { value: 'zhou', label: '周野', description: '前端' },
  { value: 'chen', label: '陈迟', description: '后端' },
  { value: 'sun', label: '孙可', description: '产品' },
]

function searchPeople(keyword: string) {
  return new Promise<typeof people>((resolve) => {
    setTimeout(() => resolve(people.filter((p) => p.label.includes(keyword))), 250)
  })
}
</script>

<template>
  <CgxSpace direction="vertical" :size="16" style="max-width: 420px">
    <CgxMentions v-model="text" :options="people" :rows="3" placeholder="输入 @ 提个人" />

    <CgxMentions
      v-model="remoteText"
      :fetch="searchPeople"
      prefix="@"
      :rows="3"
      :limit="4"
      placeholder="远程搜索：输入 @ 再打字"
    />

    <p style="margin: 0; font-size: 13px; opacity: 0.65; white-space: pre-wrap">{{ text || '还没输入' }}</p>
  </CgxSpace>
</template>
