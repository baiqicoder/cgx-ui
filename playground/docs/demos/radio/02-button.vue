<!-- 按钮样式 -->
<!-- RadioGroup 加 button 后整组变成分段按钮，适合工具栏里的视图切换。 -->
<script setup lang="ts">
import { ref } from 'vue'

const view = ref<string | number>('grid')
const period = ref<string | number>('week')
</script>

<template>
  <CgxSpace direction="vertical" :size="14">
    <CgxRadioGroup v-model="view" button>
      <CgxRadio value="grid" label="网格" />
      <CgxRadio value="list" label="列表" />
      <CgxRadio value="board" label="看板" />
    </CgxRadioGroup>

    <CgxRadioGroup v-model="period" button size="sm">
      <CgxRadio value="day" label="日" />
      <CgxRadio value="week" label="周" />
      <CgxRadio value="month" label="月" />
    </CgxRadioGroup>

    <CgxRadioGroup v-model="view" button disabled>
      <CgxRadio value="grid" label="网格" />
      <CgxRadio value="list" label="列表" />
    </CgxRadioGroup>
  </CgxSpace>
</template>
