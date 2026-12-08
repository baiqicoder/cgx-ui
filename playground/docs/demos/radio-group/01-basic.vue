<!-- 单选组 -->
<!-- button 变成按钮组样式，vertical 竖排。 -->
<script setup lang="ts">
import { ref } from 'vue'

const theme = ref('album')
const size = ref('md')
</script>

<template>
  <CgxSpace direction="vertical" :size="14">
    <CgxRadioGroup v-model="theme">
      <CgxRadio value="album">旧相册</CgxRadio>
      <CgxRadio value="dusk">暮色</CgxRadio>
      <CgxRadio value="lamp">夜灯</CgxRadio>
    </CgxRadioGroup>

    <CgxRadioGroup v-model="size" button>
      <CgxRadio value="sm">小</CgxRadio>
      <CgxRadio value="md">中</CgxRadio>
      <CgxRadio value="lg">大</CgxRadio>
    </CgxRadioGroup>

    <CgxRadioGroup v-model="theme" disabled>
      <CgxRadio value="album">禁用整组</CgxRadio>
      <CgxRadio value="dusk">暮色</CgxRadio>
    </CgxRadioGroup>
  </CgxSpace>
</template>
