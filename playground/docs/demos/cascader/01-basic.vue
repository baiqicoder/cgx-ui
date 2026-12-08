<!-- 基础级联 -->
<!-- v-model 是完整路径的数组；separator 控制回显分隔符，change-on-select 允许选中间层。 -->
<script setup lang="ts">
import { ref } from 'vue'

const path = ref<Array<string | number>>([])

const options = [
  {
    value: 'zhejiang',
    label: '浙江',
    children: [
      { value: 'hangzhou', label: '杭州', children: [{ value: 'xihu', label: '西湖' }, { value: 'binjiang', label: '滨江' }] },
      { value: 'ningbo', label: '宁波', children: [{ value: 'haishu', label: '海曙' }] },
    ],
  },
  {
    value: 'sichuan',
    label: '四川',
    children: [
      { value: 'chengdu', label: '成都', children: [{ value: 'wuhou', label: '武侯' }, { value: 'jinjiang', label: '锦江' }] },
      { value: 'leshan', label: '乐山', children: [{ value: 'emei', label: '峨眉山', disabled: true }] },
    ],
  },
]
</script>

<template>
  <CgxSpace direction="vertical" :size="16" style="max-width: 320px">
    <CgxCascader v-model="path" :options="options" placeholder="请选择省 / 市 / 区" clearable />
    <CgxCascader :options="options" separator=" / " placeholder="换一个分隔符" />
    <CgxCascader :options="options" change-on-select placeholder="选到任意一层即可" />
    <p style="margin: 0; font-size: 13px; opacity: 0.65">选中路径：{{ path.join(' / ') || '空' }}</p>
  </CgxSpace>
</template>
