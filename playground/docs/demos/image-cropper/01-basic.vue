<!-- 图片裁剪 -->
<!-- aspect-ratio 固定比例（0 = 自由），shape 支持圆形预览；@change 拿到裁剪后的 dataURL。 -->
<script setup lang="ts">
import { ref } from 'vue'

const svg = (w: number, h: number, bg: string) =>
  `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>` +
  `<rect width='${w}' height='${h}' fill='${bg}'/>` +
  `<circle cx='${w / 2}' cy='${h / 2}' r='${Math.min(w, h) / 3}' fill='%23fdfcf8'/>` +
  `<circle cx='${w / 2}' cy='${h / 2}' r='${Math.min(w, h) / 6}' fill='%23c8452f'/></svg>`

const src = svg(800, 500, '%23e8a33d')
const out = ref('')
const size = ref<{ width: number; height: number } | null>(null)

function onChange(dataURL: string, info: { width: number; height: number }) {
  out.value = dataURL
  size.value = info
}
</script>

<template>
  <CgxSpace direction="vertical" :size="14" style="max-width: 520px">
    <CgxImageCropper
      :src="src"
      :aspect-ratio="1"
      :height="260"
      grid
      :output-width="480"
      @change="onChange"
    />

    <CgxText size="sm" type="secondary">
      {{ out ? `裁剪结果 ${size?.width} × ${size?.height}` : '拖动裁剪框试试' }}
    </CgxText>

    <img v-if="out" :src="out" alt="裁剪结果" style="width: 120px; border-radius: 8px" />
  </CgxSpace>
</template>
