<!-- 基础用法 -->
<!-- options 传静态候选；也可以只传 fetch，在输入时远程取候选（自带防抖）。 -->
<script setup lang="ts">
import { ref } from 'vue'

const local = ref('')
const remote = ref('')

const cities = [
  { value: 'shanghai', label: '上海', description: '沪' },
  { value: 'shenzhen', label: '深圳', description: '深' },
  { value: 'chengdu', label: '成都', description: '蓉' },
  { value: 'xiamen', label: '厦门', description: '鹭' },
]

const pool = ['杭州', '哈尔滨', '合肥', '呼和浩特', '海口', '淮安', '湖州', '惠州']

/** 模拟远程接口：按关键词过滤，300ms 后返回 */
function fetchCities(keyword: string) {
  return new Promise<Array<{ value: string; label: string }>>((resolve) => {
    setTimeout(() => {
      resolve(pool.filter((c) => c.includes(keyword)).map((c) => ({ value: c, label: c })))
    }, 300)
  })
}
</script>

<template>
  <CgxSpace direction="vertical" :size="16" style="max-width: 320px">
    <CgxAutocomplete v-model="local" :options="cities" placeholder="输入城市拼音或名称" clearable />

    <CgxAutocomplete
      v-model="remote"
      :fetch="fetchCities"
      placeholder="远程搜索：输入「h」试试"
      empty-text="没有匹配的城市"
      :limit="5"
      clearable
    />

    <p style="margin: 0; font-size: 13px; opacity: 0.65">
      本地：{{ local || '空' }} ／ 远程：{{ remote || '空' }}
    </p>
  </CgxSpace>
</template>
