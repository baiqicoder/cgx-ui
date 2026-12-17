<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'

defineOptions({ name: 'CgxWatermark' })

const props = withDefaults(
  defineProps<{
    /** 文字水印内容，可传数组做多行 */
    content?: string | string[]
    /** 字号 */
    fontSize?: number
    /** 颜色 */
    color?: string
    /** 透明度 */
    opacity?: number
    /** 旋转角度 */
    rotate?: number
    /** 水印间距 [水平, 垂直] */
    gap?: [number, number]
    /** 字体 */
    fontFamily?: string
    /** 是否加粗 */
    bold?: boolean
    zIndex?: number
    /** 覆盖父容器（false 时铺满视口） */
    absolute?: boolean
  }>(),
  {
    content: undefined,
    fontSize: 14,
    color: 'rgba(58, 51, 44, 0.16)',
    opacity: 1,
    rotate: -22,
    gap: () => [100, 100],
    fontFamily: 'Noto Serif SC, Songti SC, serif',
    zIndex: 9,
    absolute: true,
  },
)

const { b } = useNamespace('watermark')
const { locale } = useLocale()
/** 没传 content 时用文案包里的默认水印 */
const content = computed(() => props.content ?? locale.value.watermarkDefault)

const dataUrl = ref('')

const build = () => {
  if (typeof document === 'undefined') return
  const lines = Array.isArray(content.value) ? content.value : [content.value]
  const [gapX, gapY] = props.gap
  const fontSize = props.fontSize
  const lineHeight = fontSize * 1.5
  const font = `${props.bold ? '600 ' : ''}${fontSize}px ${props.fontFamily}`

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  // 先量文字宽度，决定单个水印块尺寸
  ctx.font = font
  const textWidth = Math.max(...lines.map((l) => ctx.measureText(l).width), 40)
  const textHeight = lines.length * lineHeight

  const rotateRad = (props.rotate * Math.PI) / 180
  const sin = Math.abs(Math.sin(rotateRad))
  const cos = Math.abs(Math.cos(rotateRad))

  const tileW = Math.ceil(textWidth * cos + textHeight * sin + gapX)
  const tileH = Math.ceil(textHeight * cos + textWidth * sin + gapY)

  canvas.width = tileW * 2
  canvas.height = tileH * 2

  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.font = font
  ctx.fillStyle = props.color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  const drawTile = (ox: number, oy: number) => {
    ctx.save()
    ctx.translate(ox + tileW / 2, oy + tileH / 2)
    ctx.rotate(rotateRad)
    lines.forEach((line, i) => {
      ctx.fillText(line, 0, (i - (lines.length - 1) / 2) * lineHeight)
    })
    ctx.restore()
  }

  for (let y = 0; y < 2; y++) {
    for (let x = 0; x < 2; x++) drawTile(x * tileW, y * tileH)
  }

  dataUrl.value = canvas.toDataURL('image/png')
}

onMounted(build)
watch(
  () => [
    props.content,
    props.fontSize,
    props.color,
    props.rotate,
    props.gap,
    props.fontFamily,
    props.bold,
  ],
  build,
  { deep: true },
)

const style = computed(() => ({
  backgroundImage: dataUrl.value ? `url(${dataUrl.value})` : 'none',
  backgroundSize: `${props.gap[0] + props.fontSize * 4}px auto`,
  opacity: props.opacity,
  zIndex: props.zIndex,
}))
</script>

<template>
  <div :class="b()">
    <slot />
    <div :class="[b('layer'), absolute ? '' : `${b('layer')}--fixed`]" :style="style" aria-hidden="true" />
  </div>
</template>

<style>
.cgx-watermark {
  position: relative;
}

.cgx-watermark__layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-repeat: repeat;
}

.cgx-watermark__layer--fixed {
  position: fixed;
  inset: 0;
}
</style>
