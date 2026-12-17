<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { encodeBarcode, type BarcodeFormat, type BarcodeResult } from './barcode-codec'

defineOptions({ name: 'CgxBarcode' })

const props = withDefaults(
  defineProps<{
    /** 条码内容 */
    value?: string
    /** 编码格式 */
    format?: BarcodeFormat
    /** 单模块宽度（px），越大越宽越清晰 */
    width?: number
    /** 条高（px） */
    height?: number
    /** 静区宽度（px）。不传则按格式规范自动取（建议模块数 × 条宽） */
    margin?: number
    /** 条色 */
    color?: string
    /** 底色 */
    bgColor?: string
    /** 是否在下方显示可读文字 */
    showText?: boolean
    /** 可读文字，缺省取编码内容（EAN-13 会补全校验位） */
    text?: string
    /** 文字字号（px） */
    fontSize?: number
    /** 外边框 */
    bordered?: boolean
    /** 无障碍描述 */
    label?: string
  }>(),
  {
    value: '',
    format: 'CODE128',
    width: 2,
    height: 60,
    color: '#000000',
    bgColor: '#ffffff',
    showText: true,
    fontSize: 12,
    bordered: false,
  },
)

const emit = defineEmits<{
  (e: 'error', error: Error): void
}>()

const { b, is, join } = useNamespace('barcode')
const { locale, t } = useLocale()

const svgRef = ref<SVGSVGElement | null>(null)

/** 编码结果 */
const encoded = computed<{ result: BarcodeResult | null; error: Error | null }>(() => {
  const raw = props.value ?? ''
  if (!raw) return { result: null, error: null }
  try {
    return { result: encodeBarcode(raw, props.format), error: null }
  } catch (err) {
    return { result: null, error: err instanceof Error ? err : new Error(String(err)) }
  }
})

const bits = computed(() => encoded.value.result?.bits ?? '')
const error = computed(() => encoded.value.error)
/** 保护条模块区间 */
const guards = computed(() => encoded.value.result?.guards ?? [])
/** 文字分段（商品码才有） */
const textGroups = computed(() => encoded.value.result?.textGroups ?? [])
/** 静区宽度（px） */
const marginPx = computed(
  () => props.margin ?? (encoded.value.result?.quietZone ?? 10) * props.width,
)

watch(error, (err) => {
  if (err) emit('error', err)
})

const textHeight = computed(() => (props.showText ? props.fontSize + 8 : 0))

/** 保护条比数据条多出的高度 */
const guardExtra = computed(() =>
  guards.value.length ? Math.max(4, Math.round(props.height * 0.12)) : 0,
)

const totalWidth = computed(() => marginPx.value * 2 + bits.value.length * props.width)

const totalHeight = computed(
  () => marginPx.value * 2 + props.height + guardExtra.value + textHeight.value,
)

const viewBox = computed(() => `0 0 ${totalWidth.value} ${totalHeight.value}`)

/** 连续的深色模块合并成一条，路径数量最少；保护条单独一段（更长） */
const paths = computed(() => {
  const data = bits.value
  if (!data) return { normal: '', guard: '' }
  const w = props.width
  const top = marginPx.value
  const h = props.height
  const extra = guardExtra.value
  const zones = guards.value
  let normal = ''
  let guard = ''
  let x = 0
  while (x < data.length) {
    if (data[x] === '0') {
      x++
      continue
    }
    let run = 1
    while (x + run < data.length && data[x + run] === '1') run++
    const left = marginPx.value + x * w
    const isGuard = zones.some(([start, end]) => x < end && x + run > start)
    if (isGuard) guard += `M${left} ${top}h${run * w}v${h + extra}h-${run * w}z`
    else normal += `M${left} ${top}h${run * w}v${h}h-${run * w}z`
    x += run
  }
  return { normal, guard }
})

const displayText = computed(() => props.text ?? encoded.value.result?.code ?? '')

/** 文字摆放：商品码按模块区间分段，其余整段居中 */
const textItems = computed(() => {
  if (!props.showText) return []
  const groups = textGroups.value
  if (props.text || !groups.length) {
    return [{ text: displayText.value, x: totalWidth.value / 2 }]
  }
  return groups.map((group) => ({
    text: group.text,
    x: marginPx.value + ((group.start + group.end) / 2) * props.width,
  }))
})

const textY = computed(
  () => marginPx.value + props.height + guardExtra.value + 6 + props.fontSize * 0.8,
)

const classes = computed(() =>
  join(b(), is('bordered', props.bordered), is('empty', !props.value)),
)

/** 当前 SVG 序列化文本 */
function serializeSvg(): string {
  const svg = svgRef.value
  if (!svg) throw new Error(locale.value.notRendered)
  return new XMLSerializer().serializeToString(svg)
}

/** 导出成图片 data URL（按 2 倍图，贴到印刷品上不糊） */
async function toDataURL(type = 'image/png', quality = 1): Promise<string> {
  const xml = serializeSvg()
  const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  try {
    const img = new Image()
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve()
      img.onerror = () => reject(new Error(locale.value.renderFailed))
      img.src = url
    })
    const scale = 2
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(totalWidth.value * scale))
    canvas.height = Math.max(1, Math.round(totalHeight.value * scale))
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error(locale.value.canvasUnsupported)
    ctx.fillStyle = props.bgColor
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL(type, quality)
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** 下载成图片文件 */
async function download(filename = 'barcode.png'): Promise<void> {
  const href = await toDataURL()
  const a = document.createElement('a')
  a.href = href
  a.download = filename
  a.rel = 'noopener'
  a.click()
}

defineExpose({ toDataURL, download, svgRef })
</script>

<template>
  <div :class="classes">
    <svg
      v-if="bits"
      ref="svgRef"
      :class="b('svg')"
      :viewBox="viewBox"
      :width="totalWidth"
      :height="totalHeight"
      xmlns="http://www.w3.org/2000/svg"
      shape-rendering="crispEdges"
      role="img"
      :aria-label="label || t(locale.barcodeLabel, { text: displayText })"
    >
      <rect :width="totalWidth" :height="totalHeight" :fill="bgColor" />
      <path v-if="paths.normal" :class="b('bars')" :d="paths.normal" :fill="color" />
      <path
        v-if="paths.guard"
        :class="[b('bars'), b('guard')]"
        :d="paths.guard"
        :fill="color"
      />
      <text
        v-for="(item, index) in textItems"
        :key="index"
        :class="b('text')"
        :x="item.x"
        :y="textY"
        :fill="color"
        :font-size="fontSize"
        text-anchor="middle"
      >
        {{ item.text }}
      </text>
    </svg>

    <div v-else :class="b('placeholder')">
      {{ error ? locale.barcodeInvalid : locale.barcodeEmpty }}
    </div>
  </div>
</template>

<style>
.cgx-barcode {
  display: inline-flex;
  line-height: 0;
  max-width: 100%;
  overflow: hidden;
}

.cgx-barcode--bordered {
  padding: 8px;
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md, 8px);
  background: var(--cgx-color-bg);
}

.cgx-barcode__svg {
  display: block;
  max-width: 100%;
  height: auto;
}

.cgx-barcode__text {
  font-family: var(--cgx-font-mono, ui-monospace, 'SFMono-Regular', Menlo, monospace);
  letter-spacing: 1px;
}

.cgx-barcode__placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 120px;
  min-height: 60px;
  padding: 12px;
  border: 1px dashed var(--cgx-color-border);
  border-radius: var(--cgx-radius-sm, 4px);
  color: var(--cgx-color-text-3);
  font-size: 12px;
  line-height: 1.5;
}
</style>
