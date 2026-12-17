<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { addUnit } from '../../utils'
import { encodeQR, type QRLevel, type QRMatrix } from './qrcode-core'

defineOptions({ name: 'CgxQRCode' })

const props = withDefaults(
  defineProps<{
    /** 二维码内容 */
    value?: string
    /** 边长（px 或任意 CSS 长度） */
    size?: number | string
    /** 纠错等级，越高越抗污损、能装的内容越少 */
    level?: QRLevel
    /** 固定版本 1~40，不传则按内容自动选 */
    version?: number
    /** 静区宽度（模块数），规范建议 4 */
    margin?: number
    /** 深色模块颜色（保持高对比，别用主题色） */
    color?: string
    /** 浅色背景色 */
    bgColor?: string
    /** 中心 logo 图片地址 */
    icon?: string
    /** logo 边长占整体的比例，0 ~ 0.4 */
    iconSize?: number
    /** 外边框 */
    bordered?: boolean
    /** 状态：loading 显示加载、expired 显示刷新 */
    status?: 'active' | 'loading' | 'expired'
    /** 加载中文案 */
    loadingText?: string
    /** 失效文案 */
    expiredText?: string
    /** 无障碍描述，默认取 value */
    label?: string
  }>(),
  {
    value: '',
    size: 160,
    level: 'M',
    margin: 2,
    color: '#000000',
    bgColor: '#ffffff',
    iconSize: 0.22,
    status: 'active',
    loadingText: undefined,
    expiredText: undefined,
  },
)

const emit = defineEmits<{
  (e: 'refresh'): void
  (e: 'error', error: Error): void
}>()

const { b, m, is, join } = useNamespace('qrcode')
const { locale } = useLocale()

const svgRef = ref<SVGSVGElement | null>(null)

/** 编码结果；内容为空或装不下时记录错误，模板走兜底 */
const encoded = computed<{ matrix: QRMatrix | null; error: Error | null }>(() => {
  const text = props.value ?? ''
  if (!text) return { matrix: null, error: null }
  try {
    return {
      matrix: encodeQR(text, {
        level: props.level,
        version: props.version,
        quietZone: Math.max(0, props.margin),
      }),
      error: null,
    }
  } catch (err) {
    return { matrix: null, error: err instanceof Error ? err : new Error(String(err)) }
  }
})

const matrix = computed(() => encoded.value.matrix)
const error = computed(() => encoded.value.error)

// 编码失败时抛给外部，方便埋点
watch(error, (err) => {
  if (err) emit('error', err)
})

/** 每行连续的深色模块合并成一条 path，体积能压掉一大半 */
const pathD = computed(() => {
  const data = matrix.value
  if (!data) return ''
  const { modules, size } = data
  let d = ''
  for (let y = 0; y < size; y++) {
    const row = modules[y]
    let x = 0
    while (x < size) {
      if (!row[x]) {
        x++
        continue
      }
      let run = 1
      while (x + run < size && row[x + run]) run++
      d += `M${x} ${y}h${run}v1h-${run}z`
      x += run
    }
  }
  return d
})

const viewBox = computed(() => {
  const data = matrix.value
  return data ? `0 0 ${data.size} ${data.size}` : '0 0 1 1'
})

const pixelSize = computed(() => addUnit(props.size))

const classes = computed(() =>
  join(b(), m(props.status), is('bordered', props.bordered), is('empty', !props.value)),
)

const label = computed(() => props.label ?? props.value)

const overlayText = computed(() => {
  if (props.status === 'loading') return props.loadingText ?? locale.value.qrLoading
  if (props.status === 'expired') return props.expiredText ?? locale.value.qrExpired
  return ''
})

/** 只有失效态才允许点一下重新生成 */
function handleClick() {
  if (props.status === 'expired') emit('refresh')
}

/** 当前 SVG 序列化后的文本（用于转图片） */
function serializeSvg(): string {
  const svg = svgRef.value
  if (!svg) throw new Error(locale.value.notRendered)
  return new XMLSerializer().serializeToString(svg)
}

/** 导出成图片 data URL */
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
    const side = typeof props.size === 'number' ? props.size : img.width || 160
    const scale = 2 // 导出按 2 倍图，贴到海报上不糊
    const canvas = document.createElement('canvas')
    canvas.width = side * scale
    canvas.height = side * scale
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
async function download(filename = 'qrcode.png'): Promise<void> {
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
  <div :class="classes" :style="{ '--cgx-qrcode-size': pixelSize }">
    <div
      :class="b('canvas')"
      role="img"
      :aria-label="label || locale.qrLabel"
      :aria-busy="status === 'loading'"
      @click="handleClick"
    >
      <svg
        v-if="matrix"
        ref="svgRef"
        :class="b('svg')"
        :viewBox="viewBox"
        :width="size"
        :height="size"
        xmlns="http://www.w3.org/2000/svg"
        shape-rendering="crispEdges"
      >
        <rect :width="matrix.size" :height="matrix.size" :fill="bgColor" />
        <path :class="b('modules')" :d="pathD" :fill="color" />
      </svg>

      <img
        v-if="matrix && icon"
        :class="b('logo')"
        :src="icon"
        alt=""
        :style="{ width: `${iconSize * 100}%`, height: `${iconSize * 100}%` }"
      />

      <!-- 加载 / 失效遮罩 -->
      <div v-if="overlayText" :class="join(b('mask'), m(status))">
        <span v-if="status === 'loading'" :class="b('spinner')" aria-hidden="true" />
        <span :class="b('mask-text')">{{ overlayText }}</span>
        <span v-if="status === 'expired'" :class="b('refresh')">{{ locale.qrRefresh }}</span>
      </div>

      <!-- 内容为空 / 编码失败 -->
      <div v-else-if="!matrix" :class="join(b('mask'), m('error'))">
        <span :class="b('mask-text')">{{ error ? locale.qrTooLong : locale.qrEmpty }}</span>
      </div>
    </div>

    <div v-if="$slots.default" :class="b('caption')">
      <slot />
    </div>
  </div>
</template>

<style>
.cgx-qrcode {
  --cgx-qrcode-size: 160px;
  --cgx-qrcode-padding: 8px;
  --cgx-qrcode-radius: var(--cgx-radius-md, 8px);
  --cgx-qrcode-border: var(--cgx-color-border);
  --cgx-qrcode-mask-bg: rgba(255, 255, 255, 0.9);

  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  line-height: 1.5;
}

.cgx-qrcode--bordered {
  padding: var(--cgx-qrcode-padding);
  border: 1px solid var(--cgx-qrcode-border);
  border-radius: var(--cgx-qrcode-radius);
  background: var(--cgx-color-bg);
}

.cgx-qrcode__canvas {
  position: relative;
  width: var(--cgx-qrcode-size);
  height: var(--cgx-qrcode-size);
  border-radius: calc(var(--cgx-qrcode-radius) - 2px);
  overflow: hidden;
  background: #fff;
}

.cgx-qrcode__svg {
  display: block;
  width: 100%;
  height: 100%;
}

.cgx-qrcode__logo {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  padding: 3px;
  border-radius: 4px;
  background: #fff;
  object-fit: contain;
  box-sizing: content-box;
}

.cgx-qrcode__mask {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 12px;
  background: var(--cgx-qrcode-mask-bg);
  backdrop-filter: blur(2px);
  color: #6d6355;
  font-size: 12px;
  line-height: 1.5;
  text-align: center;
  cursor: default;
}

.cgx-qrcode__mask--expired {
  cursor: pointer;
}

.cgx-qrcode__mask--error {
  color: #9c9184;
}

.cgx-qrcode__mask-text {
  word-break: break-word;
}

.cgx-qrcode__refresh {
  font-size: 11px;
  color: var(--cgx-color-primary);
}

.cgx-qrcode__caption {
  max-width: var(--cgx-qrcode-size);
  font-size: 12px;
  line-height: 1.5;
  color: var(--cgx-color-text-2);
  text-align: center;
  word-break: break-word;
}

.cgx-qrcode__spinner {
  width: 20px;
  height: 20px;
  border: 2px solid var(--cgx-color-border);
  border-top-color: var(--cgx-color-primary);
  border-radius: 50%;
  animation: cgx-qrcode-spin 0.8s linear infinite;
}

@keyframes cgx-qrcode-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .cgx-qrcode__spinner {
    animation-duration: 2.4s;
  }
}
</style>
