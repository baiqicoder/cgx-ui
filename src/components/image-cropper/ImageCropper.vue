<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { addUnit, clamp } from '../../utils'

defineOptions({ name: 'CgxImageCropper' })

type Handle = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w'

const HANDLES: Handle[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']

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
    /** 实时预览缩略图：true = 72px，数字 = 指定边长 */
    preview?: boolean | number
    /** 滚轮缩放策略：auto = 聚焦后或按住 Ctrl/⌘ 才缩放（不抢页面滚动） */
    wheelZoom?: 'auto' | 'always' | 'never'
    disabled?: boolean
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
    alt: undefined,
    preview: false,
    wheelZoom: 'auto',
    disabled: false,
  },
)

const emit = defineEmits<{
  (e: 'change', dataURL: string, info: { width: number; height: number }): void
  (e: 'ready', size: { width: number; height: number }): void
  (e: 'error', error: unknown): void
}>()

const { b, e, m, is, join } = useNamespace('image-cropper')
const { locale } = useLocale()
/** alt 没传时用文案包里的 */
const alt = computed(() => props.alt ?? locale.value.cropperAlt)

const MIN_SIZE = 24

const rootRef = ref<HTMLDivElement | null>(null)
const stageRef = ref<HTMLDivElement | null>(null)
const boxRef = ref<HTMLDivElement | null>(null)
const imgRef = ref<HTMLImageElement | null>(null)

const stageW = ref(0)
const stageH = ref(0)
const naturalW = ref(0)
const naturalH = ref(0)
const loaded = ref(false)
const errored = ref(false)
const zoom = ref(1)
const panX = ref(0)
const panY = ref(0)
const box = ref<Rect>({ x: 0, y: 0, w: 0, h: 0 })

const classes = computed(() =>
  join(
    b(),
    m(props.shape),
    is('loaded', loaded.value),
    is('ready', loaded.value),
    is('disabled', props.disabled),
  ),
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

/* ---------------- 裁剪框 ---------------- */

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

/** 把裁剪框收进图片可见区域（缩放 / 舞台尺寸变化后调用） */
const clampBox = () => {
  const area = bounds.value
  const left = area.w ? area.x : 0
  const top = area.h ? area.y : 0
  const cw = area.w || stageW.value
  const ch = area.h || stageH.value
  const cur = box.value
  if (!cw || !ch || !cur.w || !cur.h) return
  const w = clamp(cur.w, Math.min(MIN_SIZE, cw), cw)
  const h = clamp(cur.h, Math.min(MIN_SIZE, ch), ch)
  box.value = {
    w,
    h,
    x: clamp(cur.x, left, Math.max(left, left + cw - w)),
    y: clamp(cur.y, top, Math.max(top, top + ch - h)),
  }
}

const reset = () => {
  zoom.value = props.minZoom
  panX.value = 0
  panY.value = 0
  box.value = defaultBox()
  clampPan()
}

/* ---------------- 平移约束 ---------------- */

/**
 * 图片平移范围：既要盖住舞台（不露底），又要盖住裁剪框（裁剪结果里不出现空白）。
 * 两条约束取交集，永远非空。
 */
const clampPan = () => {
  const sw = stageW.value
  const sh = stageH.value
  if (!sw || !sh) return
  const dW = drawW.value
  const dH = drawH.value
  const coverX = Math.max(0, (dW - sw) / 2)
  const coverY = Math.max(0, (dH - sh) / 2)
  const bx = box.value

  if (!bx.w || !bx.h) {
    panX.value = clamp(panX.value, -coverX, coverX)
    panY.value = clamp(panY.value, -coverY, coverY)
    return
  }

  const baseX = (sw - dW) / 2
  const baseY = (sh - dH) / 2

  let loX = Math.max(-coverX, bx.x + bx.w - dW - baseX)
  let hiX = Math.min(coverX, bx.x - baseX)
  if (hiX < loX) hiX = loX = (loX + hiX) / 2
  panX.value = clamp(panX.value, loX, hiX)

  let loY = Math.max(-coverY, bx.y + bx.h - dH - baseY)
  let hiY = Math.min(coverY, bx.y - baseY)
  if (hiY < loY) hiY = loY = (loY + hiY) / 2
  panY.value = clamp(panY.value, loY, hiY)
}

/* ---------------- 缩放 ---------------- */

const setZoom = (next: number, anchor?: { x: number; y: number }) => {
  const target = clamp(next, props.minZoom, props.maxZoom)
  if (target === zoom.value) return
  const sw = stageW.value
  const sh = stageH.value
  const prevScale = scale.value
  // 默认以舞台中心为锚点
  const ax = anchor ? anchor.x : sw / 2
  const ay = anchor ? anchor.y : sh / 2
  // 锚点下面是图片的哪个自然坐标点
  const natX = prevScale ? (ax - drawLeft.value) / prevScale : 0
  const natY = prevScale ? (ay - drawTop.value) / prevScale : 0

  zoom.value = target

  // 让同一个自然坐标点缩放后仍落在锚点上
  const nextScale = fitScale.value * target
  const nextW = naturalW.value * nextScale
  const nextH = naturalH.value * nextScale
  panX.value = ax - natX * nextScale - (sw - nextW) / 2
  panY.value = ay - natY * nextScale - (sh - nextH) / 2

  clampPan()
  clampBox()
}

const zoomIn = () => setZoom(zoom.value + 0.1)
const zoomOut = () => setZoom(zoom.value - 0.1)

const zoomPercent = computed(() => Math.round(zoom.value * 100))

const focused = () => {
  if (typeof document === 'undefined') return false
  const active = document.activeElement
  return !!active && !!rootRef.value?.contains(active)
}

const onWheel = (event: WheelEvent) => {
  if (!loaded.value || props.disabled || props.wheelZoom === 'never') return
  // auto：聚焦后或按住 Ctrl / ⌘ 才接管滚轮，否则让页面正常滚动
  const takeOver =
    props.wheelZoom === 'always' || event.ctrlKey || event.metaKey || focused()
  if (!takeOver) return
  event.preventDefault()
  const rect = stageRef.value?.getBoundingClientRect()
  if (!rect) return
  const anchor = { x: event.clientX - rect.left, y: event.clientY - rect.top }
  setZoom(zoom.value + (event.deltaY > 0 ? -0.08 : 0.08), anchor)
}

/* ---------------- 裁剪框几何计算 ---------------- */

/** 拖手柄改大小：锚点法，保证不越界、固定比例时不跑形 */
const resizeRect = (start: Rect, handle: Handle, px: number, py: number, area: Rect): Rect => {
  const minX = area.x
  const minY = area.y
  const maxX = area.x + area.w
  const maxY = area.y + area.h
  const isW = handle.includes('w')
  const isE = handle.includes('e')
  const isN = handle.includes('n')
  const isS = handle.includes('s')
  const ratio = props.aspectRatio

  if (!(ratio > 0)) {
    let l = start.x
    let t = start.y
    let r = start.x + start.w
    let b = start.y + start.h
    if (isW) l = clamp(px, minX, r - MIN_SIZE)
    if (isE) r = clamp(px, l + MIN_SIZE, maxX)
    if (isN) t = clamp(py, minY, b - MIN_SIZE)
    if (isS) b = clamp(py, t + MIN_SIZE, maxY)
    return { x: l, y: t, w: Math.max(1, r - l), h: Math.max(1, b - t) }
  }

  const cx = start.x + start.w / 2
  const cy = start.y + start.h / 2
  // 锚点：被拖方向的对边，没有对边就取中线
  const ax = isW ? start.x + start.w : isE ? start.x : cx
  const ay = isN ? start.y + start.h : isS ? start.y : cy

  // 带方向地算尺寸：越过锚点就变成负数，交给下面的下限收成最小尺寸
  let w = isW ? ax - px : isE ? px - ax : 0
  let h = isN ? ay - py : isS ? py - ay : 0

  if ((isW || isE) && (isN || isS)) {
    // 角手柄：取变化更明显的那个方向
    if (w / ratio > h) h = w / ratio
    else w = h * ratio
  } else if (isW || isE) {
    h = w / ratio
  } else {
    w = h * ratio
  }

  // 贴边时整体回缩，比例不变
  const maxWByX = isW ? ax - minX : isE ? maxX - ax : 2 * Math.min(cx - minX, maxX - cx)
  const maxHByY = isN ? ay - minY : isS ? maxY - ay : 2 * Math.min(cy - minY, maxY - cy)
  const maxW = Math.max(0, Math.min(maxWByX, maxHByY * ratio))
  const minW = Math.min(Math.max(MIN_SIZE, MIN_SIZE * ratio), maxW)
  w = clamp(w, minW, maxW)
  h = w / ratio

  const x = isW ? ax - w : isE ? ax : cx - w / 2
  const y = isN ? ay - h : isS ? ay : cy - h / 2
  return {
    x: clamp(x, minX, Math.max(minX, maxX - w)),
    y: clamp(y, minY, Math.max(minY, maxY - h)),
    w,
    h,
  }
}

/* ---------------- 键盘 ---------------- */

const nudgeMove = (dx: number, dy: number) => {
  const area = bounds.value
  const left = area.w ? area.x : 0
  const top = area.h ? area.y : 0
  const cw = area.w || stageW.value
  const ch = area.h || stageH.value
  const cur = box.value
  box.value = {
    ...cur,
    x: clamp(cur.x + dx, left, Math.max(left, left + cw - cur.w)),
    y: clamp(cur.y + dy, top, Math.max(top, top + ch - cur.h)),
  }
}

const nudgeResize = (dw: number, dh: number) => {
  const area = bounds.value
  const left = area.w ? area.x : 0
  const top = area.h ? area.y : 0
  const cw = area.w || stageW.value
  const ch = area.h || stageH.value
  const cur = box.value
  const ratio = props.aspectRatio

  let w = cur.w + dw
  let h = cur.h + dh
  // 固定比例时，按实际变化的那条边换算另一边（修掉 Alt + ↑↓ 没反应）
  if (ratio > 0) {
    if (dw !== 0) h = w / ratio
    else w = h * ratio
  }

  const maxW = Math.max(1, left + cw - cur.x)
  const maxH = Math.max(1, top + ch - cur.y)
  w = clamp(w, Math.min(MIN_SIZE, maxW), maxW)
  h = clamp(h, Math.min(MIN_SIZE, maxH), maxH)
  if (ratio > 0) {
    if (w / ratio > h) w = h * ratio
    else h = w / ratio
  }
  box.value = { ...cur, w, h }
}

const onBoxKeydown = (event: KeyboardEvent) => {
  if (!loaded.value || props.disabled) return
  const step = event.shiftKey ? 10 : 1
  const resize = event.altKey
  switch (event.key) {
    case 'ArrowLeft':
      resize ? nudgeResize(-step, 0) : nudgeMove(-step, 0)
      break
    case 'ArrowRight':
      resize ? nudgeResize(step, 0) : nudgeMove(step, 0)
      break
    case 'ArrowUp':
      resize ? nudgeResize(0, -step) : nudgeMove(0, -step)
      break
    case 'ArrowDown':
      resize ? nudgeResize(0, step) : nudgeMove(0, step)
      break
    case '+':
    case '=':
      zoomIn()
      break
    case '-':
    case '_':
      zoomOut()
      break
    case '0':
      reset()
      break
    case 'Enter':
      crop()
      break
    default:
      return
  }
  event.preventDefault()
}

/* ---------------- 指针交互 ---------------- */

interface DragState {
  mode: 'move' | 'pan' | 'resize'
  handle: Handle
  pointerId: number
  startX: number
  startY: number
  rect: Rect
  panX: number
  panY: number
}

let drag: DragState | null = null
let listening = false
const pointers = new Map<number, { x: number; y: number }>()
let pinch: { distance: number; zoom: number } | null = null

const distance = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y)

const startPinch = () => {
  const pts = [...pointers.values()].slice(0, 2)
  if (pts.length < 2) return
  drag = null
  pinch = { distance: distance(pts[0], pts[1]) || 1, zoom: zoom.value }
}

const updatePinch = () => {
  const pts = [...pointers.values()].slice(0, 2)
  if (!pinch || pts.length < 2) return
  const rect = stageRef.value?.getBoundingClientRect()
  const mid = {
    x: (pts[0].x + pts[1].x) / 2 - (rect?.left ?? 0),
    y: (pts[0].y + pts[1].y) / 2 - (rect?.top ?? 0),
  }
  setZoom(pinch.zoom * (distance(pts[0], pts[1]) / pinch.distance), mid)
}

const onPointerMove = (event: PointerEvent) => {
  if (pointers.has(event.pointerId)) {
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
  }
  if (pointers.size >= 2) {
    updatePinch()
    return
  }
  if (!drag || drag.pointerId !== event.pointerId) return
  const stage = stageRef.value
  if (!stage) return
  const rect = stage.getBoundingClientRect()
  const dx = event.clientX - drag.startX
  const dy = event.clientY - drag.startY

  if (drag.mode === 'pan') {
    // 拖遮罩：移动图片，裁剪框原地不动
    panX.value = drag.panX + dx
    panY.value = drag.panY + dy
    clampPan()
    return
  }

  const area = bounds.value
  const left = area.w ? area.x : 0
  const top = area.h ? area.y : 0
  const cw = area.w || stageW.value
  const ch = area.h || stageH.value

  if (drag.mode === 'move') {
    box.value = {
      ...drag.rect,
      x: clamp(drag.rect.x + dx, left, Math.max(left, left + cw - drag.rect.w)),
      y: clamp(drag.rect.y + dy, top, Math.max(top, top + ch - drag.rect.h)),
    }
    return
  }

  box.value = resizeRect(
    drag.rect,
    drag.handle,
    event.clientX - rect.left,
    event.clientY - rect.top,
    { x: left, y: top, w: cw, h: ch },
  )
}

const onPointerUp = (event: PointerEvent) => {
  pointers.delete(event.pointerId)
  if (pointers.size < 2) pinch = null
  if (drag && drag.pointerId === event.pointerId) drag = null
  if (!pointers.size) detach()
}

const attach = () => {
  if (listening || typeof document === 'undefined') return
  listening = true
  document.addEventListener('pointermove', onPointerMove)
  document.addEventListener('pointerup', onPointerUp)
  document.addEventListener('pointercancel', onPointerUp)
}

const detach = () => {
  if (!listening || typeof document === 'undefined') return
  listening = false
  document.removeEventListener('pointermove', onPointerMove)
  document.removeEventListener('pointerup', onPointerUp)
  document.removeEventListener('pointercancel', onPointerUp)
}

const focusBox = () => {
  if (props.disabled) return
  boxRef.value?.focus?.({ preventScroll: true })
}

const startPointer = (mode: DragState['mode'], handle: Handle, event: PointerEvent) => {
  if (!loaded.value || props.disabled) return
  if (event.pointerType === 'mouse' && event.button !== 0) return
  event.preventDefault()
  focusBox()
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
  if (pointers.size >= 2) {
    startPinch()
    attach()
    return
  }
  drag = {
    mode,
    handle,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    rect: { ...box.value },
    panX: panX.value,
    panY: panY.value,
  }
  attach()
}

/** 点在遮罩上（裁剪框外）拖动 = 平移图片 */
const onStagePointerDown = (event: PointerEvent) => startPointer('pan', 'se', event)
const onBoxPointerDown = (event: PointerEvent) => startPointer('move', 'se', event)
const onHandlePointerDown = (handle: Handle, event: PointerEvent) =>
  startPointer('resize', handle, event)

/* ---------------- 导出 ---------------- */

const crop = (): string => {
  const img = imgRef.value
  if (!img || !loaded.value || props.disabled || !box.value.w || !box.value.h) return ''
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

/* ---------------- 实时预览 ---------------- */

const previewSize = computed(() => {
  if (!props.preview) return 0
  return typeof props.preview === 'number' ? props.preview : 72
})

/** 预览框里放一张按裁剪框等比缩放、位移过的原图，随拖动实时更新 */
const previewGeom = computed(() => {
  const size = previewSize.value
  const cur = box.value
  if (!size || !loaded.value || !cur.w || !cur.h) return null
  const k = Math.min(size / cur.w, size / cur.h)
  return {
    box: { width: `${cur.w * k}px`, height: `${cur.h * k}px` },
    img: {
      width: `${drawW.value * k}px`,
      height: `${drawH.value * k}px`,
      left: `${-(cur.x - drawLeft.value) * k}px`,
      top: `${-(cur.y - drawTop.value) * k}px`,
    },
  }
})

/* ---------------- 图片 / 容器尺寸 ---------------- */

const onImageLoad = () => {
  const img = imgRef.value
  if (!img) return
  naturalW.value = img.naturalWidth || img.width
  naturalH.value = img.naturalHeight || img.height
  errored.value = false
  loaded.value = true
  reset()
  emit('ready', { width: naturalW.value, height: naturalH.value })
}

const onImageError = (event: Event) => {
  loaded.value = false
  errored.value = true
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
  else clampBox()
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
  detach()
  pointers.clear()
})

watch(
  () => props.aspectRatio,
  () => {
    box.value = defaultBox()
    clampPan()
  },
)

watch(zoom, () => {
  clampBox()
  clampPan()
})

watch(
  () => props.src,
  () => {
    loaded.value = false
    errored.value = false
  },
)

watch(
  () => props.disabled,
  (next) => {
    if (next) {
      detach()
      pointers.clear()
      drag = null
      pinch = null
    }
  },
)

defineExpose({ crop, reset, zoomIn, zoomOut, setZoom })
</script>

<template>
  <div ref="rootRef" :class="classes">
    <div
      ref="stageRef"
      :class="e('stage')"
      :style="stageStyle"
      @wheel="onWheel"
      @pointerdown="onStagePointerDown"
    >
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
        ref="boxRef"
        :class="e('box')"
        :style="boxStyle"
        role="group"
        tabindex="0"
        :aria-label="locale.cropperAria"
        @pointerdown.stop="onBoxPointerDown"
        @keydown="onBoxKeydown"
      >
        <div v-if="grid" :class="e('grid')" aria-hidden="true">
          <i :class="e('line-v')" style="left: 33.33%" />
          <i :class="e('line-v')" style="left: 66.66%" />
          <i :class="e('line-h')" style="top: 33.33%" />
          <i :class="e('line-h')" style="top: 66.66%" />
        </div>
        <span
          v-for="handle in HANDLES"
          :key="handle"
          :class="join(e('handle'), e(`handle--${handle}`))"
          aria-hidden="true"
          @pointerdown.stop="onHandlePointerDown(handle, $event)"
        />
      </div>

      <div
        v-if="previewGeom"
        :class="e('preview')"
        :style="previewGeom.box"
        aria-hidden="true"
      >
        <img
          :src="src"
          :style="previewGeom.img"
          :crossorigin="crossorigin || undefined"
          alt=""
          draggable="false"
        />
      </div>

      <div v-if="!loaded && !errored" :class="e('placeholder')">{{ locale.cropperLoading }}</div>
      <div v-if="errored" :class="e('placeholder')">{{ locale.cropperFailed }}</div>
    </div>

    <div v-if="showToolbar" :class="e('toolbar')">
      <button
        type="button"
        :class="e('action')"
        :disabled="!loaded || disabled"
        :aria-label="locale.imageZoomOut"
        @click="zoomOut"
      >
        －
      </button>
      <input
        :class="e('zoom')"
        type="range"
        :min="minZoom"
        :max="maxZoom"
        step="0.01"
        :value="zoom"
        :disabled="!loaded || disabled"
        :aria-label="locale.cropperZoom"
        @input="setZoom(Number(($event.target as HTMLInputElement).value))"
      />
      <button
        type="button"
        :class="e('action')"
        :disabled="!loaded || disabled"
        :aria-label="locale.imageZoomIn"
        @click="zoomIn"
      >
        ＋
      </button>
      <span :class="e('percent')" aria-hidden="true">{{ zoomPercent }}%</span>
      <button
        type="button"
        :class="e('action')"
        :disabled="!loaded || disabled"
        :title="locale.cropperHint"
        @click="reset"
      >
        {{ locale.reset }}
      </button>
      <button
        type="button"
        :class="[e('action'), e('action-primary')]"
        :disabled="!loaded || disabled"
        @click="crop"
      >
        {{ locale.cropperApply }}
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

.cgx-image-cropper.cgx-is-disabled {
  opacity: 0.6;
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
  cursor: grab;
}

.cgx-image-cropper.cgx-is-disabled .cgx-image-cropper__stage {
  cursor: not-allowed;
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

/* 图片还没加载完之前，裁剪框占位但不显示（也不接指针） */
.cgx-image-cropper:not(.cgx-is-ready) .cgx-image-cropper__box {
  opacity: 0;
  pointer-events: none;
  box-shadow: none;
}

.cgx-image-cropper__box:focus {
  outline: none;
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

/* 手柄：视觉 14px，热区靠 ::before 再向外扩 7px，触摸也好按 */
.cgx-image-cropper__handle {
  position: absolute;
  box-sizing: border-box;
  width: 14px;
  height: 14px;
  background: #fff;
  border: 1px solid rgba(20, 16, 12, 0.25);
  border-radius: 3px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
}

.cgx-image-cropper__handle::before {
  content: '';
  position: absolute;
  inset: -7px;
}

.cgx-image-cropper__handle--nw {
  top: -7px;
  left: -7px;
  cursor: nwse-resize;
}

.cgx-image-cropper__handle--ne {
  top: -7px;
  right: -7px;
  cursor: nesw-resize;
}

.cgx-image-cropper__handle--sw {
  bottom: -7px;
  left: -7px;
  cursor: nesw-resize;
}

.cgx-image-cropper__handle--se {
  bottom: -7px;
  right: -7px;
  cursor: nwse-resize;
}

/* 边中点手柄做成长条，和角手柄区分开 */
.cgx-image-cropper__handle--n,
.cgx-image-cropper__handle--s {
  left: 50%;
  width: 22px;
  height: 8px;
  margin-left: -11px;
  border-radius: 4px;
  cursor: ns-resize;
}

.cgx-image-cropper__handle--n {
  top: -4px;
}

.cgx-image-cropper__handle--s {
  bottom: -4px;
}

.cgx-image-cropper__handle--e,
.cgx-image-cropper__handle--w {
  top: 50%;
  width: 8px;
  height: 22px;
  margin-top: -11px;
  border-radius: 4px;
  cursor: ew-resize;
}

.cgx-image-cropper__handle--e {
  right: -4px;
}

.cgx-image-cropper__handle--w {
  left: -4px;
}

/* 实时预览 */
.cgx-image-cropper__preview {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 2;
  overflow: hidden;
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border-2);
  border-radius: var(--cgx-radius-sm);
  box-shadow: var(--cgx-shadow-sm);
  pointer-events: none;
}

.cgx-image-cropper--circle .cgx-image-cropper__preview {
  border-radius: 50%;
}

.cgx-image-cropper__preview img {
  position: absolute;
  display: block;
  max-width: none;
  user-select: none;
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

.cgx-image-cropper__percent {
  min-width: 40px;
  font-family: var(--cgx-font-mono);
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
  text-align: right;
  font-variant-numeric: tabular-nums;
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
