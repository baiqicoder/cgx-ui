<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { addUnit, clamp } from '../../utils'

defineOptions({ name: 'CgxImageCropper' })

type Handle = 'nw' | 'ne' | 'sw' | 'se'

interface Rect {
  x: number
  y: number
  w: number
  h: number
}

const props = withDefaults(
  defineProps<{
    /** 图片地址 */
    src: string
    /** 宽高比，0 表示自由裁剪 */
    aspectRatio?: number
    /** 裁剪框形状（circle 只影响预览和导出） */
    shape?: 'rect' | 'circle'
    /** 舞台高度 */
    height?: number | string
    /** 缩放范围 */
    minZoom?: number
    maxZoom?: number
    /** 导出宽度，0 表示按原图像素 */
    outputWidth?: number
    outputType?: 'image/png' | 'image/jpeg' | 'image/webp'
    outputQuality?: number
    /** 显示底部工具条（缩放 / 重置 / 裁剪） */
    showToolbar?: boolean
    /** 三分线 */
    grid?: boolean
    /** 图片跨域属性，需要 canvas 导出时一般要加 anonymous */
    crossorigin?: '' | 'anonymous' | 'use-credentials'
    alt?: string
  }>(),
  {
    aspectRatio: 0,
    shape: 'rect',
    height: 320,
    minZoom: 1,
    maxZoom: 3,
    outputWidth: 0,
    outputType: 'image/png',
    outputQuality: 0.92,
    showToolbar: true,
    grid: true,
    crossorigin: 'anonymous',
    alt: '待裁剪图片',
  },
)

const emit = defineEmits<{
  (e: 'change', dataURL: string, info: { width: number; height: number }): void
  (e: 'ready', size: { width: number; height: number }): void
  (e: 'error', error: unknown): void
}>()

const { b, e, m, is, join } = useNamespace('image-cropper')

const MIN_SIZE = 24

const stageRef = ref<HTMLDivElement | null>(null)
const imgRef = ref<HTMLImageElement | null>(null)

const stageW = ref(0)
const stageH = ref(0)
const naturalW = ref(0)
const naturalH = ref(0)
const loaded = ref(false)
const zoom = ref(1)
const panX = ref(0)
const panY = ref(0)
const box = ref<Rect>({ x: 0, y: 0, w: 0, h: 0 })

const classes = computed(() =>
  join(b(), m(props.shape), is('loaded', loaded.value)),
)

/** 图片铺满舞台的基准缩放 */
const fitScale = computed(() => {
  if (!naturalW.value || !naturalH.value || !stageW.value || !stageH.value) return 1
  return Math.min(stageW.value / naturalW.value, stageH.value / naturalH.value)
})

const scale = computed(() => fitScale.value * zoom.value)
const drawW = computed(() => naturalW.value * scale.value)
const drawH = computed(() => naturalH.value * scale.value)

const drawLeft = computed(() => (stageW.value - drawW.value) / 2 + panX.value)
const drawTop = computed(() => (stageH.value - drawH.value) / 2 + panY.value)

const imageStyle = computed(() => ({
  width: `${drawW.value}px`,
  height: `${drawH.value}px`,
  left: `${drawLeft.value}px`,
  top: `${drawTop.value}px`,
}))

/** 图片在舞台里实际占据的区域，裁剪框不能跑出去 */
const bounds = computed(() => {
  const x = Math.max(0, drawLeft.value)
  const y = Math.max(0, drawTop.value)
  const right = Math.min(stageW.value, drawLeft.value + drawW.value)
  const bottom = Math.min(stageH.value, drawTop.value + drawH.value)
  return { x, y, w: Math.max(0, right - x), h: Math.max(0, bottom - y) }
})

const boxStyle = computed(() => ({
  left: `${box.value.x}px`,
  top: `${box.value.y}px`,
  width: `${box.value.w}px`,
  height: `${box.value.h}px`,
}))

const stageStyle = computed(() => ({ height: addUnit(props.height) }))

/* ---------------- 裁剪框初始化 ---------------- */

const defaultBox = (): Rect => {
  const area = bounds.value
  const cw = area.w || stageW.value
  const ch = area.h || stageH.value
  const originX = area.w ? area.x : 0
  const originY = area.h ? area.y : 0
  const ratio = props.aspectRatio
  if (!cw || !ch) return { x: 0, y: 0, w: 0, h: 0 }

  let w = cw * 0.7
  let h = ch * 0.7
  if (ratio > 0) {
    if (w / h > ratio) w = h * ratio
    else h = w / ratio
    if (w > cw * 0.9) {
      w = cw * 0.9
      h = w / ratio
    }
    if (h > ch * 0.9) {
      h = ch * 0.9
      w = h * ratio
    }
  }
  return { x: originX + (cw - w) / 2, y: originY + (ch - h) / 2, w, h }
}

const reset = () => {
  zoom.value = props.minZoom
  panX.value = 0
  panY.value = 0
  box.value = defaultBox()
}

/* ---------------- 键盘微调 ---------------- */

/** 用方向键移动裁剪框（Alt + 方向键改大小，Shift 加速） */
const nudge = (dx: number, dy: number, resize: boolean) => {
  const area = bounds.value
  const cw = area.w || stageW.value
  const ch = area.h || stageH.value
  const left = area.w ? area.x : 0
  const top = area.h ? area.y : 0
  const cur = box.value

  if (!resize) {
    box.value = {
      ...cur,
      x: clamp(cur.x + dx, left, Math.max(left, left + cw - cur.w)),
      y: clamp(cur.y + dy, top, Math.max(top, top + ch - cur.h)),
    }
    return
  }

  const maxW = Math.max(MIN_SIZE, left + cw - cur.x)
  const maxH = Math.max(MIN_SIZE, top + ch - cur.y)
  let w = clamp(cur.w + dx, MIN_SIZE, maxW)
  let h = props.aspectRatio > 0 ? w / props.aspectRatio : clamp(cur.h + dy, MIN_SIZE, maxH)
  if (h > maxH) {
    h = maxH
    if (props.aspectRatio > 0) w = h * props.aspectRatio
  }
  box.value = { ...cur, w, h }
}

const onBoxKeydown = (event: KeyboardEvent) => {
  if (!loaded.value) return
  const step = event.shiftKey ? 10 : 1
  const resize = event.altKey
  switch (event.key) {
    case 'ArrowLeft':
      nudge(-step, 0, resize)
      break
    case 'ArrowRight':
      nudge(step, 0, resize)
      break
    case 'ArrowUp':
      nudge(0, -step, resize)
      break
    case 'ArrowDown':
      nudge(0, step, resize)
      break
    default:
      return
  }
  event.preventDefault()
}

/* ---------------- 拖动 ---------------- */

let drag: { handle: Handle | 'move'; startX: number; startY: number; rect: Rect } | null = null

const clampPan = () => {
  const maxX = Math.max(0, (drawW.value - stageW.value) / 2)
  const maxY = Math.max(0, (drawH.value - stageH.value) / 2)
  panX.value = clamp(panX.value, -maxX, maxX)
  panY.value = clamp(panY.value, -maxY, maxY)
}

const onPointerMove = (event: PointerEvent) => {
  if (!drag) return
  const dx = event.clientX - drag.startX
  const dy = event.clientY - drag.startY
  const start = drag.rect
  const area = bounds.value
  const cw = area.w || stageW.value
  const ch = area.h || stageH.value
  const left = area.w ? area.x : 0
  const top = area.h ? area.y : 0

  if (drag.handle === 'move') {
    box.value = {
      ...start,
      x: clamp(start.x + dx, left, Math.max(left, left + cw - start.w)),
      y: clamp(start.y + dy, top, Math.max(top, top + ch - start.h)),
    }
    return
  }

  const handle = drag.handle
  const anchorX = handle.includes('w') ? start.x + start.w : start.x
  const anchorY = handle.includes('n') ? start.y + start.h : start.y
  const cornerX = clamp((handle.includes('w') ? start.x : start.x + start.w) + dx, left, left + cw)
  const cornerY = clamp((handle.includes('n') ? start.y : start.y + start.h) + dy, top, top + ch)

  let w = Math.abs(cornerX - anchorX)
  let h = Math.abs(cornerY - anchorY)

  if (props.aspectRatio > 0) {
    if (w / Math.max(h, 1) > props.aspectRatio) h = w / props.aspectRatio
    else w = h * props.aspectRatio
    w = Math.max(w, MIN_SIZE)
    h = w / props.aspectRatio
  } else {
    w = Math.max(w, MIN_SIZE)
    h = Math.max(h, MIN_SIZE)
  }

  let x = cornerX >= anchorX ? anchorX : anchorX - w
  let y = cornerY >= anchorY ? anchorY : anchorY - h

  // 贴边时整体回缩，保持比例
  if (x < left) {
    if (props.aspectRatio > 0) w += x - left
    x = left
  }
  if (y < top) {
    if (props.aspectRatio > 0) h += y - top
    y = top
  }
  if (x + w > left + cw) {
    if (props.aspectRatio > 0) h -= x + w - (left + cw)
    w = left + cw - x
  }
  if (y + h > top + ch) {
    if (props.aspectRatio > 0) w -= y + h - (top + ch)
    h = top + ch - y
  }
  if (props.aspectRatio > 0) {
    if (w < MIN_SIZE) {
      w = MIN_SIZE
      h = w / props.aspectRatio
    } else {
      h = w / props.aspectRatio
    }
  }

  box.value = {
    x: clamp(x, left, Math.max(left, left + cw - w)),
    y: clamp(y, top, Math.max(top, top + ch - h)),
    w: clamp(w, MIN_SIZE, cw),
    h: clamp(h, MIN_SIZE, ch),
  }
}

const endDrag = () => {
  drag = null
  if (typeof document === 'undefined') return
  document.removeEventListener('pointermove', onPointerMove)
  document.removeEventListener('pointerup', endDrag)
  document.removeEventListener('pointercancel', endDrag)
}

const startDrag = (handle: Handle | 'move', event: PointerEvent) => {
  if (!loaded.value) return
  event.preventDefault()
  drag = { handle, startX: event.clientX, startY: event.clientY, rect: { ...box.value } }
  if (typeof document === 'undefined') return
  document.addEventListener('pointermove', onPointerMove)
  document.addEventListener('pointerup', endDrag)
  document.addEventListener('pointercancel', endDrag)
}

/* ---------------- 缩放 ---------------- */

const setZoom = (next: number) => {
  zoom.value = clamp(next, props.minZoom, props.maxZoom)
  clampPan()
}

const zoomIn = () => setZoom(zoom.value + 0.1)
const zoomOut = () => setZoom(zoom.value - 0.1)

const onWheel = (event: WheelEvent) => {
  if (!loaded.value) return
  event.preventDefault()
  setZoom(zoom.value + (event.deltaY > 0 ? -0.06 : 0.06))
}

/* ---------------- 导出 ---------------- */

const crop = (): string => {
  const img = imgRef.value
  if (!img || !loaded.value || !box.value.w || !box.value.h) return ''
  const naturalX = (box.value.x - drawLeft.value) / scale.value
  const naturalY = (box.value.y - drawTop.value) / scale.value
  const naturalCropW = box.value.w / scale.value
  const naturalCropH = box.value.h / scale.value

  const outW = props.outputWidth > 0 ? props.outputWidth : Math.max(1, Math.round(naturalCropW))
  const outH = Math.max(1, Math.round((outW * naturalCropH) / naturalCropW))

  const canvas = document.createElement('canvas')
  canvas.width = outW
  canvas.height = outH
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''
  if (props.outputType === 'image/jpeg') {
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, outW, outH)
  }
  ctx.imageSmoothingQuality = 'high'
  if (props.shape === 'circle') {
    ctx.beginPath()
    ctx.ellipse(outW / 2, outH / 2, outW / 2, outH / 2, 0, 0, Math.PI * 2)
    ctx.closePath()
    ctx.clip()
  }
  try {
    ctx.drawImage(img, naturalX, naturalY, naturalCropW, naturalCropH, 0, 0, outW, outH)
  } catch (error) {
    emit('error', error)
    return ''
  }
  const dataURL = canvas.toDataURL(props.outputType, props.outputQuality)
  emit('change', dataURL, { width: outW, height: outH })
  return dataURL
}

/* ---------------- 图片 / 容器尺寸 ---------------- */

const onImageLoad = () => {
  const img = imgRef.value
  if (!img) return
  naturalW.value = img.naturalWidth || img.width
  naturalH.value = img.naturalHeight || img.height
  loaded.value = true
  reset()
  emit('ready', { width: naturalW.value, height: naturalH.value })
}

const onImageError = (event: Event) => {
  loaded.value = false
  emit('error', event)
}

let observer: ResizeObserver | null = null

const measure = () => {
  const stage = stageRef.value
  if (!stage) return
  const nextW = stage.clientWidth
  const nextH = stage.clientHeight
  if (nextW === stageW.value && nextH === stageH.value) return
  const hadBox = box.value.w > 0
  stageW.value = nextW
  stageH.value = nextH
  if (!hadBox) box.value = defaultBox()
  else {
    box.value = {
      ...box.value,
      x: clamp(box.value.x, 0, Math.max(0, nextW - box.value.w)),
      y: clamp(box.value.y, 0, Math.max(0, nextH - box.value.h)),
    }
  }
  clampPan()
}

onMounted(() => {
  measure()
  if (typeof ResizeObserver !== 'undefined' && stageRef.value) {
    observer = new ResizeObserver(measure)
    observer.observe(stageRef.value)
  }
  const img = imgRef.value
  if (img?.complete && img.naturalWidth) onImageLoad()
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
  endDrag()
})

watch(
  () => props.aspectRatio,
  () => {
    box.value = defaultBox()
  },
)

watch(zoom, clampPan)

watch(
  () => props.src,
  () => {
    loaded.value = false
  },
)

defineExpose({ crop, reset, zoomIn, zoomOut, setZoom })
</script>

<template>
  <div :class="classes">
    <div ref="stageRef" :class="e('stage')" :style="stageStyle" @wheel="onWheel">
      <img
        ref="imgRef"
        :class="e('image')"
        :style="imageStyle"
        :src="src"
        :alt="alt"
        :crossorigin="crossorigin || undefined"
        draggable="false"
        @load="onImageLoad"
        @error="onImageError"
      />

      <div
        :class="e('box')"
        :style="boxStyle"
        role="group"
        tabindex="0"
        aria-label="裁剪框：方向键移动，Alt + 方向键改大小，Shift 加速"
        @pointerdown="startDrag('move', $event)"
        @keydown="onBoxKeydown"
      >
        <div v-if="grid" :class="e('grid')" aria-hidden="true">
          <i :class="e('line-v')" style="left: 33.33%" />
          <i :class="e('line-v')" style="left: 66.66%" />
          <i :class="e('line-h')" style="top: 33.33%" />
          <i :class="e('line-h')" style="top: 66.66%" />
        </div>
        <span
          v-for="handle in (['nw', 'ne', 'sw', 'se'] as Handle[])"
          :key="handle"
          :class="[e('handle'), m(handle)]"
          aria-hidden="true"
          @pointerdown.stop="startDrag(handle, $event)"
        />
      </div>

      <div v-if="!loaded" :class="e('placeholder')">图片加载中…</div>
    </div>

    <div v-if="showToolbar" :class="e('toolbar')">
      <button type="button" :class="e('action')" :disabled="!loaded" @click="zoomOut">－</button>
      <input
        :class="e('zoom')"
        type="range"
        :min="minZoom"
        :max="maxZoom"
        step="0.01"
        :value="zoom"
        :disabled="!loaded"
        aria-label="缩放"
        @input="setZoom(Number(($event.target as HTMLInputElement).value))"
      />
      <button type="button" :class="e('action')" :disabled="!loaded" @click="zoomIn">＋</button>
      <button type="button" :class="e('action')" :disabled="!loaded" @click="reset">重置</button>
      <button type="button" :class="[e('action'), e('action-primary')]" :disabled="!loaded" @click="crop">
        裁剪
      </button>
    </div>
  </div>
</template>

<style>
.cgx-image-cropper {
  display: inline-flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  max-width: 100%;
}

.cgx-image-cropper__stage {
  position: relative;
  overflow: hidden;
  width: 100%;
  background: repeating-conic-gradient(
      var(--cgx-color-fill-2, #eee) 0% 25%,
      transparent 0% 50%
    )
    50% / 16px 16px;
  border-radius: var(--cgx-radius-md);
  user-select: none;
  touch-action: none;
}

.cgx-image-cropper__image {
  position: absolute;
  display: block;
  max-width: none;
  user-select: none;
  pointer-events: none;
}

.cgx-image-cropper__box {
  position: absolute;
  box-sizing: border-box;
  border: 1px solid rgba(255, 255, 255, 0.9);
  box-shadow: 0 0 0 9999px rgba(20, 16, 12, 0.45);
  cursor: move;
}

.cgx-image-cropper--circle .cgx-image-cropper__box {
  border-radius: 50%;
}

.cgx-image-cropper__box:focus-visible {
  outline: 2px solid var(--cgx-color-primary, #b04a3a);
  outline-offset: 2px;
}

.cgx-image-cropper__grid {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.cgx-image-cropper--circle .cgx-image-cropper__grid {
  display: none;
}

.cgx-image-cropper__line-v,
.cgx-image-cropper__line-h {
  position: absolute;
  background: rgba(255, 255, 255, 0.35);
}

.cgx-image-cropper__line-v {
  top: 0;
  bottom: 0;
  width: 1px;
}

.cgx-image-cropper__line-h {
  left: 0;
  right: 0;
  height: 1px;
}

.cgx-image-cropper__handle {
  position: absolute;
  width: 12px;
  height: 12px;
  background: #fff;
  border: 1px solid rgba(20, 16, 12, 0.25);
  border-radius: 2px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
}

.cgx-image-cropper__handle--nw {
  top: -6px;
  left: -6px;
  cursor: nwse-resize;
}

.cgx-image-cropper__handle--ne {
  top: -6px;
  right: -6px;
  cursor: nesw-resize;
}

.cgx-image-cropper__handle--sw {
  bottom: -6px;
  left: -6px;
  cursor: nesw-resize;
}

.cgx-image-cropper__handle--se {
  bottom: -6px;
  right: -6px;
  cursor: nwse-resize;
}

.cgx-image-cropper__placeholder {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text-3);
  pointer-events: none;
}

.cgx-image-cropper__toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
}

.cgx-image-cropper__zoom {
  flex: 1;
  min-width: 60px;
  accent-color: var(--cgx-color-primary);
  cursor: pointer;
}

.cgx-image-cropper__action {
  padding: 2px 10px;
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

.cgx-image-cropper__action:hover:not(:disabled) {
  color: var(--cgx-color-primary);
  border-color: var(--cgx-color-primary-border);
}

.cgx-image-cropper__action:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.cgx-image-cropper__action-primary {
  color: var(--cgx-color-primary);
  border-color: var(--cgx-color-primary-border);
}
</style>
