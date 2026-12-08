<!-- 基础取色器 -->
<!-- 值是 #rrggbb 字符串；presets 放常用色，show-alpha 后值为 #rrggbbaa。 -->
<script setup lang="ts">
import { ref } from 'vue'

const color = ref('#c8452f')
const alpha = ref('#c8452fff')

const presets = ['#c8452f', '#e8a33d', '#3f7d5a', '#2f5d8a', '#6b4c8a', '#111111']
</script>

<template>
  <CgxSpace direction="vertical" :size="16">
    <CgxSpace :size="12" wrap>
      <CgxColorPicker v-model="color" :presets="presets" show-input clearable />
      <CgxColorPicker v-model="color" size="sm" />
      <CgxColorPicker :model-value="color" disabled />
    </CgxSpace>

    <CgxColorPicker v-model="alpha" show-alpha :presets="presets" />

    <p style="margin: 0; font-size: 13px; opacity: 0.65">颜色：{{ color }} ／ 带透明度：{{ alpha }}</p>
  </CgxSpace>
</template>
