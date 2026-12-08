<!-- 单选与多选 -->
<!-- options 里可以带 disabled；multiple 时 v-model 是数组，max-tag-count 控制折叠。 -->
<script setup lang="ts">
import { ref } from 'vue'
import type { SelectOption } from '@/index'

const one = ref<string | number | null>('album')
const many = ref<Array<string | number>>(['album', 'lamp'])

const options: SelectOption[] = [
  { label: '旧相册', value: 'album' },
  { label: '暮色', value: 'dusk' },
  { label: '夜灯', value: 'lamp' },
  { label: '胶片（缺货）', value: 'film', disabled: true },
]
</script>

<template>
  <CgxSpace direction="vertical" :size="12" style="width: 100%; max-width: 320px">
    <CgxSelect v-model="one" :options="options" placeholder="选一个主题" clearable />
    <CgxSelect v-model="many" :options="options" multiple :max-tag-count="2" />
    <CgxSelect v-model="one" :options="options" filterable placeholder="可以搜索" />
  </CgxSpace>
</template>
