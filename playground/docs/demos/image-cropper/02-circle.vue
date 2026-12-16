<!-- 圆形裁剪 + 自定义缩放范围 -->
<!-- shape="circle" 让预览和导出都是圆的；preview 传数字可自定义缩略图边长。 -->
<script setup lang="ts">
import { ref } from 'vue'

const svg = (w: number, h: number) =>
  `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>` +
  `<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>` +
  `<stop offset='0' stop-color='%23f3d9a4'/><stop offset='1' stop-color='%23b04a3a'/></linearGradient></defs>` +
  `<rect width='${w}' height='${h}' fill='url(%23g)'/>` +
  `<text x='50%' y='52%' font-size='${Math.round(w / 9)}' text-anchor='middle' fill='%23fffdf7' ` +
  `font-family='serif'>cgx-ui</text></svg>`

const src = svg(640, 640)
const out = ref('')
const disabled = ref(false)
const cropper = ref<{ reset: () => void; zoomIn: () => void } | null>(null)
</script>

<template>
  <CgxSpace direction="vertical" :size="12" style="max-width: 480px">
    <CgxImageCropper
      ref="cropper"
      :src="src"
      shape="circle"
      :aspect-ratio="1"
      :height="240"
      :min-zoom="1"
      :max-zoom="4"
      :preview="88"
      :disabled="disabled"
      @change="(url: string) => (out = url)"
    />

    <CgxSpace :size="8">
      <CgxButton size="sm" :disabled="disabled" @click="cropper?.zoomIn()">放大一级</CgxButton>
      <CgxButton size="sm" :disabled="disabled" @click="cropper?.reset()">重置</CgxButton>
      <CgxButton size="sm" @click="disabled = !disabled">
        {{ disabled ? '恢复可操作' : '禁用' }}
      </CgxButton>
    </CgxSpace>

    <img v-if="out" :src="out" alt="裁剪结果" style="width: 88px; border-radius: 50%" />
  </CgxSpace>
</template>
