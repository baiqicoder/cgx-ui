<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { addUnit, clamp } from '../../utils'

defineOptions({ name: 'CgxSignature' })

interface Point {
  x: number
  y: number
}

interface Stroke {
  color: string
  width: number
  points: Point[]
}

const props = withDefaults(
  defineProps<{
    /** 当前签名图的 dataURL，v-model */
    modelValue?: string
    /** 画布宽（CSS 像素） */
    width?: number
    /** 画布高（CSS 像素） */
    height?: number
    /** 笔迹颜色 */
    color?: string
    /** 笔迹粗细 */
    lineWidth?: number
    /** 画布背景色，留空为透明 */
    bgColor?: string
    disabled?: boolean
    /** 导出时裁掉四周空白 */
    trim?: boolean
    /** 导出格式 */
    exportType?: 'image/png' | 'image/jpeg' | 'image/webp'
    /** 导出质量（jpeg / webp 有效） */
    exportQuality?: number
    /** 撤销栈深度 */
    maxHistory?: number
    /** 空状态提示 */
    placeholder?: string
    /** 显示 撤销 / 清空 按钮 */
    showToolbar?: boolean
    /** 笔迹平滑（二次贝塞尔） */
    smooth?: boolean
  }>(),
  {
    modelValue: '',
    width: 480,
    height: 200,
    color: '#1f1b16',
    lineWidth: 2.4,
    bgColor: '',
    disabled: false,
    trim: true,
    exportType: 'image/png',
    exportQuality: 0.92,
    maxHistory: 30,
    placeholder: undefined,
    showToolbar: true,
    smooth: true,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'change', value: string, empty: boolean): void
  (e: 'start'): void
  (e: 'end', value: string): void
  (e: 'clear'): void
  (e: 'undo'): void
}>()

const { b, e, m, is, join } = useNamespace('signature')
const { locale } = useLocale()
/** 占位符没传时用文案包里的 */
const placeholder = computed(() => props.placeholder ?? locale.value.signPlaceholder)

const canvasRef = ref<HTMLCanvasElement | null>(null)
const empty = ref(true)
const drawing = ref(false)

let ctx: CanvasRenderingContext2D | null = null
let dpr = 1
let strokes: Stroke[] = []
let current: Stroke | null = null

const size = computed(() => ({ width: props.width, height: props.height }))

const classes = computed(() =>
  join(b(), is('disabled', props.disabled), is('empty', empty.value), is('drawing', drawing.value)),
)

/* ---------------- 绘制 ---------------- */

const paintBackground = (context: CanvasRenderingContext2D) => {
  context.clearRect(0, 0, props.width, props.height)
  if (props.bgColor) {
    context.fillStyle = props.bgColor
    context.fillRect(0, 0, props.width, props.height)
  }
}

const traceStroke = (context: CanvasRenderingContext2D, stroke: Stroke) => {
  const points = stroke.points
  if (!points.length) return
  context.strokeStyle = stroke.color
  context.lineWidth = stroke.width
  context.lineCap = 'round'
  context.lineJoin = 'round'

  if (points.length === 1) {
    const p = points[0]
    context.beginPath()
    context.arc(p.x, p.y, stroke.width / 2, 0, Math.PI * 2)
    context.fillStyle = stroke.color
    context.fill()
    return
  }

  context.beginPath()
  context.moveTo(points[0].x, points[0].y)
  if (props.smooth && points.length > 2) {
    for (let i = 1; i < points.length - 1; i += 1) {
      const mid = {
        x: (points[i].x + points[i + 1].x) / 2,
        y: (points[i].y + points[i + 1].y) / 2,
      }
      context.quadraticCurveTo(points[i].x, points[i].y, mid.x, mid.y)
    }
    const last = points[points.length - 1]
    context.lineTo(last.x, last.y)
  } else {
    for (let i = 1; i < points.length; i += 1) context.lineTo(points[i].x, points[i].y)
  }
  context.stroke()
}

const redraw = () => {
  if (!ctx) return
  ctx.save()
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  paintBackground(ctx)
  for (const stroke of strokes) traceStroke(ctx, stroke)
  ctx.restore()
  empty.value = strokes.length === 0
}

/* ---------------- 坐标 ---------------- */

const pointFromEvent = (event: PointerEvent): Point => {
  const canvas = canvasRef.value
  if (!canvas) return { x: 0, y: 0 }
  const rect = canvas.getBoundingClientRect()
  const scaleX = props.width / (rect.width || props.width)
  const scaleY = props.height / (rect.height || props.height)
  return {
    x: clamp((event.clientX - rect.left) * scaleX, 0, props.width),
    y: clamp((event.clientY - rect.top) * scaleY, 0, props.height),
  }
}

/* ---------------- 导出 ---------------- */

const toDataURL = (
  type: string = props.exportType,
  quality: number = props.exportQuality,
): string => {
  const canvas = canvasRef.value
  if (!canvas) return ''
  if (!props.trim || !strokes.length) return canvas.toDataURL(type, quality)

  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const stroke of strokes) {
    for (const p of stroke.points) {
      minX = Math.min(minX, p.x)
      minY = Math.min(minY, p.y)
      maxX = Math.max(maxX, p.x)
      maxY = Math.max(maxY, p.y)
    }
  }
  if (!Number.isFinite(minX)) return canvas.toDataURL(type, quality)

  const pad = Math.max(6, props.lineWidth * 2)
  const left = clamp(Math.floor(minX - pad), 0, props.width)
  const top = clamp(Math.floor(minY - pad), 0, props.height)
  const right = clamp(Math.ceil(maxX + pad), 0, props.width)
  const bottom = clamp(Math.ceil(maxY + pad), 0, props.height)
  const w = Math.max(1, right - left)
  const h = Math.max(1, bottom - top)

  const out = document.createElement('canvas')
  out.width = Math.round(w * dpr)
  out.height = Math.round(h * dpr)
  const octx = out.getContext('2d')
  if (!octx) return canvas.toDataURL(type, quality)
  if (props.bgColor) {
    octx.fillStyle = props.bgColor
    octx.fillRect(0, 0, out.width, out.height)
  }
  octx.drawImage(
    canvas,
    Math.round(left * dpr),
    Math.round(top * dpr),
    Math.round(w * dpr),
    Math.round(h * dpr),
    0,
    0,
    Math.round(w * dpr),
    Math.round(h * dpr),
  )
  return out.toDataURL(type, quality)
}

const commit = () => {
  const dataURL = toDataURL()
  emit('update:modelValue', dataURL)
  emit('change', dataURL, strokes.length === 0)
}

/* ---------------- 交互 ---------------- */

const onPointerDown = (event: PointerEvent) => {
  if (props.disabled || !ctx) return
  if (event.pointerType === 'mouse' && event.button !== 0) return
  const canvas = canvasRef.value
  canvas?.setPointerCapture?.(event.pointerId)
  drawing.value = true
  current = { color: props.color, width: props.lineWidth, points: [pointFromEvent(event)] }
  strokes.push(current)
  redraw()
  emit('start')
}

const onPointerMove = (event: PointerEvent) => {
  if (!drawing.value || !current || !ctx) return
  const point = pointFromEvent(event)
  const last = current.points[current.points.length - 1]
  if (last && Math.abs(last.x - point.x) < 0.4 && Math.abs(last.y - point.y) < 0.4) return
  current.points.push(point)
  redraw()
}

const onPointerUp = (event: PointerEvent) => {
  if (!drawing.value) return
  drawing.value = false
  canvasRef.value?.releasePointerCapture?.(event.pointerId)
  current = null
  if (strokes.length > props.maxHistory) strokes = strokes.slice(-props.maxHistory)
  redraw()
  emit('end', toDataURL())
  commit()
}

const clear = () => {
  strokes = []
  current = null
  redraw()
  emit('update:modelValue', '')
  emit('change', '', true)
  emit('clear')
}

const undo = () => {
  if (!strokes.length) return
  strokes.pop()
  redraw()
  emit('undo')
  commit()
}

/* ---------------- 生命周期 ---------------- */

const setup = () => {
  const canvas = canvasRef.value
  if (!canvas) return
  dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 3) : 1
  canvas.width = Math.round(props.width * dpr)
  canvas.height = Math.round(props.height * dpr)
  canvas.style.width = addUnit(props.width) ?? `${props.width}px`
  canvas.style.height = addUnit(props.height) ?? `${props.height}px`
  ctx = canvas.getContext('2d')
  redraw()
}

onMounted(setup)

onBeforeUnmount(() => {
  ctx = null
})

watch(
  () => [props.width, props.height, props.bgColor, props.smooth],
  () => {
    const keep = strokes.map((s) => ({ ...s, points: s.points.map((p) => ({ ...p })) }))
    setup()
    strokes = keep
    redraw()
  },
)

/** 外部清空（比如表单 reset）时同步画布 */
watch(
  () => props.modelValue,
  (next) => {
    if (!next && strokes.length) {
      strokes = []
      redraw()
    }
  },
)

defineExpose({ clear, undo, toDataURL, isEmpty: () => strokes.length === 0, redraw })
</script>

<template>
  <div :class="classes">
    <div :class="e('canvas-wrap')" :style="{ width: addUnit(width), height: addUnit(height) }">
      <canvas
        ref="canvasRef"
        :class="e('canvas')"
        role="img"
        :aria-label="placeholder"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
        @pointerleave="onPointerUp"
      />
      <span v-if="empty" :class="e('placeholder')">{{ placeholder }}</span>
      <span :class="e('baseline')" aria-hidden="true" />
    </div>

    <div v-if="showToolbar" :class="e('toolbar')">
      <button type="button" :class="e('action')" :disabled="disabled || empty" @click="undo">{{ locale.signUndo }}</button>
      <button type="button" :class="e('action')" :disabled="disabled || empty" @click="clear">{{ locale.signClear }}</button>
    </div>
  </div>
</template>

<style>
.cgx-signature {
  display: inline-flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.cgx-signature__canvas-wrap {
  position: relative;
  max-width: 100%;
  overflow: hidden;
  background: var(--cgx-color-bg-container, #fff);
  border: 1px solid var(--cgx-color-border-2);
  border-radius: var(--cgx-radius-md);
  transition: border-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-signature.cgx-is-drawing .cgx-signature__canvas-wrap {
  border-color: var(--cgx-color-primary-border);
}

.cgx-signature__canvas {
  display: block;
  touch-action: none;
  cursor: crosshair;
}

.cgx-signature.cgx-is-disabled .cgx-signature__canvas {
  cursor: not-allowed;
  opacity: 0.6;
}

.cgx-signature__placeholder {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text-3);
  pointer-events: none;
}

.cgx-signature__baseline {
  position: absolute;
  left: 12%;
  right: 12%;
  bottom: 22%;
  border-bottom: 1px dashed var(--cgx-color-border-2);
  pointer-events: none;
}

.cgx-signature__toolbar {
  display: flex;
  gap: 6px;
}

.cgx-signature__action {
  padding: 2px 9px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-2);
  background: transparent;
  border: 1px solid var(--cgx-color-border-2);
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-signature__action:hover:not(:disabled) {
  color: var(--cgx-color-primary);
  border-color: var(--cgx-color-primary-border);
}

.cgx-signature__action:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
</style>
