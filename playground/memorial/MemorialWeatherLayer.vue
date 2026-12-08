<script setup lang="ts">
/**
 * 全页天气遮罩
 *
 * 一整块铺满视口的 canvas，画两样东西：
 *   1. 天色 —— 按本地时间算，夜里压暗偏蓝，阴雨加一层灰
 *   2. 天气粒子 —— 雨 / 雪 / 雾 / 星 / 浮尘，跟着 wttr.in 的真实天气变
 *
 * 关键点：pointer-events: none，鼠标完全穿透到下面的页面，
 * 不挡任何点击、选中、拖拽。
 *
 * 性能：只在可见时跑 rAF；切到后台 / 隐藏标签页就停；
 * 尊重 prefers-reduced-motion（只画静态天色，不跑粒子）。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { precipitationOf, skyState, type SkyState, type WeatherKind } from './weather'
import { useWeather } from './use-weather'

const props = withDefaults(
  defineProps<{
    /** 整体浓度 0~1，1 为默认 */
    intensity?: number
    /** 是否画天色滤镜 */
    tint?: boolean
    /** 是否画粒子 */
    particles?: boolean
    /** 层级：页面内容之上、返回按钮（999）之下 */
    zIndex?: number
  }>(),
  { intensity: 1, tint: true, particles: true, zIndex: 20 },
)

const { data } = useWeather()

const canvasRef = ref<HTMLCanvasElement | null>(null)

/* ---------------- 时间 / 天气派生 ---------------- */

/** 天色变化很慢，20 秒刷一次足够，不用每秒算 */
const now = ref(new Date())
const kind = computed<WeatherKind>(() => data.value?.now.kind ?? 'clear')
const today = computed(() => data.value?.days[0])
const sky = computed<SkyState>(() =>
  skyState(now.value, kind.value, today.value?.sunrise, today.value?.sunset),
)
const precip = computed(() => precipitationOf(kind.value, sky.value.isDay))

/* ---------------- 画布状态 ---------------- */

let ctx: CanvasRenderingContext2D | null = null
let w = 0
let h = 0
let dpr = 1
let raf = 0
let running = false
let lastTs = 0
let reduceMotion = false

interface Drop {
  x: number
  y: number
  len: number
  sp: number
  a: number
  slant: number
}
interface Flake {
  x: number
  y: number
  r: number
  sp: number
  a: number
  ph: number
  sw: number
}
interface Star {
  x: number
  y: number
  r: number
  a: number
  ph: number
  tw: number
}
interface Bank {
  x: number
  y: number
  rx: number
  ry: number
  sp: number
  a: number
}
interface Mote {
  x: number
  y: number
  r: number
  sp: number
  a: number
  ph: number
}

let drops: Drop[] = []
let flakes: Flake[] = []
let stars: Star[] = []
let banks: Bank[] = []
let motes: Mote[] = []

const rnd = (a: number, b: number) => a + Math.random() * (b - a)

/** 当前天色对应的目标滤镜色（含透明度） */
function targetTint(): { r: number; g: number; b: number; a: number } {
  const s = sky.value
  const [nr, ng, nb] = hexToRgb(s.skyTop)

  // 夜色：光越弱越暗，正午几乎为零
  const nightA = Math.min(0.34, Math.pow(Math.max(0, 1 - s.light), 1.15) * 0.4)
  const night = { r: nr * 0.58, g: ng * 0.64, b: nb * 0.8, a: nightA }

  // 天气灰：阴雨 / 雾再压一层冷灰，比纯夜色更「闷」
  const grayMap: Partial<Record<WeatherKind, number>> = {
    overcast: 0.055,
    rain: 0.075,
    shower: 0.05,
    thunder: 0.13,
    fog: 0.11,
    snow: 0.045,
  }
  const gray = { r: 74, g: 84, b: 98, a: grayMap[kind.value] ?? 0 }

  const a = night.a + gray.a * (1 - night.a)
  const total = night.a + gray.a || 1
  return {
    r: (night.r * night.a + gray.r * gray.a) / total,
    g: (night.g * night.a + gray.g * gray.a) / total,
    b: (night.b * night.a + gray.b * gray.a) / total,
    a: Math.min(0.36, a) * props.intensity,
  }
}

/** 平滑过渡，避免 20 秒一刷时天色「跳」一下 */
const curTint = { r: 24, g: 28, b: 44, a: 0 }

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  const n = Number.parseInt(full, 16)
  if (Number.isNaN(n)) return [20, 24, 40]
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/* ---------------- 粒子构建 ---------------- */

const area = () => Math.max(1, w * h)

function buildParticles() {
  const p = precip.value
  const kindMul =
    kind.value === 'thunder' ? 1.5 : kind.value === 'rain' ? 1.15 : kind.value === 'shower' ? 0.75 : 1

  drops = []
  flakes = []
  stars = []
  banks = []
  motes = []

  if (p === 'rain') {
    const n = Math.round(Math.min(260, Math.max(70, area() / 9000)) * kindMul * props.intensity)
    for (let i = 0; i < n; i++) {
      drops.push({
        x: rnd(-40, w + 40),
        y: rnd(-h, h),
        len: rnd(11, 26),
        sp: rnd(880, 1500) * (kind.value === 'thunder' ? 1.25 : 1),
        a: rnd(0.18, 0.5),
        // 风向只影响倾斜，不影响观感太多，给一点随机更像自然
        slant: rnd(0.08, 0.26),
      })
    }
  } else if (p === 'snow') {
    const n = Math.round(Math.min(190, Math.max(50, area() / 16000)) * props.intensity)
    for (let i = 0; i < n; i++) {
      flakes.push({
        x: rnd(0, w),
        y: rnd(-h, h),
        r: rnd(1, 2.6),
        sp: rnd(26, 74),
        a: rnd(0.3, 0.8),
        ph: rnd(0, Math.PI * 2),
        sw: rnd(0.4, 1.3),
      })
    }
  } else if (p === 'fog') {
    for (let i = 0; i < 7; i++) {
      banks.push({
        x: rnd(-w * 0.3, w),
        y: rnd(h * 0.05, h * 0.9),
        rx: rnd(w * 0.22, w * 0.5),
        ry: rnd(h * 0.06, h * 0.16),
        sp: rnd(4, 14),
        a: rnd(0.05, 0.11),
      })
    }
  } else if (p === 'star') {
    const n = Math.round(Math.min(240, Math.max(70, area() / 13000)) * props.intensity)
    for (let i = 0; i < n; i++) {
      stars.push({
        x: rnd(0, w),
        y: rnd(0, h * 0.86),
        r: rnd(0.5, 1.5),
        a: rnd(0.25, 0.85),
        ph: rnd(0, Math.PI * 2),
        tw: rnd(0.5, 2.2),
      })
    }
  } else if (p === 'sparkle') {
    const n = Math.round(Math.min(70, Math.max(22, area() / 42000)) * props.intensity)
    for (let i = 0; i < n; i++) {
      motes.push({
        x: rnd(0, w),
        y: rnd(0, h),
        r: rnd(0.8, 2.1),
        sp: rnd(5, 16),
        a: rnd(0.12, 0.42),
        ph: rnd(0, Math.PI * 2),
      })
    }
  }
}

/* ---------------- 绘制 ---------------- */

function drawTint(dt: number) {
  if (!ctx) return
  const t = targetTint()
  const k = 1 - Math.exp(-Math.max(0, dt) * 0.9)
  curTint.r += (t.r - curTint.r) * k
  curTint.g += (t.g - curTint.g) * k
  curTint.b += (t.b - curTint.b) * k
  curTint.a += (t.a - curTint.a) * k
  if (curTint.a < 0.002) return
  ctx.fillStyle = `rgba(${Math.round(curTint.r)}, ${Math.round(curTint.g)}, ${Math.round(curTint.b)}, ${curTint.a.toFixed(4)})`
  ctx.fillRect(0, 0, w, h)
}

/** 白天的太阳光晕：只在晴 / 少云时给，阴雨天加了反而假 */
function drawSunGlow() {
  if (!ctx) return
  const s = sky.value
  if (!s.isDay) return
  if (['overcast', 'rain', 'shower', 'thunder', 'fog'].includes(kind.value)) return

  const x = s.sunProgress * w
  // 一条很扁的弧，太阳越高越靠上
  const y = h * 0.34 - Math.sin(Math.PI * s.sunProgress) * h * 0.2
  const r = Math.max(w, h) * 0.62

  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, `rgba(255, 238, 196, ${0.11 * props.intensity})`)
  g.addColorStop(0.42, `rgba(255, 228, 172, ${0.04 * props.intensity})`)
  g.addColorStop(1, 'rgba(255, 228, 172, 0)')

  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  ctx.restore()
}

function drawRain(dt: number) {
  if (!ctx) return
  ctx.save()
  ctx.strokeStyle = 'rgba(214, 228, 244, 1)'
  ctx.lineWidth = 1
  ctx.lineCap = 'round'
  for (const d of drops) {
    d.y += d.sp * dt
    d.x += d.sp * d.slant * dt
    if (d.y - d.len > h) {
      d.y = rnd(-60, -10)
      d.x = rnd(-40, w + 40)
    }
    if (d.x > w + 40) d.x -= w + 80
    ctx.globalAlpha = d.a
    ctx.beginPath()
    ctx.moveTo(d.x, d.y)
    ctx.lineTo(d.x - d.len * d.slant, d.y - d.len)
    ctx.stroke()
  }
  ctx.restore()
}

function drawSnow(dt: number) {
  if (!ctx) return
  ctx.save()
  ctx.fillStyle = '#ffffff'
  for (const f of flakes) {
    f.y += f.sp * dt
    f.ph += dt * f.sw
    if (f.y - f.r > h) {
      f.y = rnd(-40, -6)
      f.x = rnd(0, w)
    }
    const x = f.x + Math.sin(f.ph) * 13
    ctx.globalAlpha = f.a
    ctx.beginPath()
    ctx.arc(x, f.y, f.r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

function drawFog(dt: number) {
  if (!ctx) return
  ctx.save()
  for (const b of banks) {
    b.x += b.sp * dt
    if (b.x - b.rx > w) b.x = -b.rx
    const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.rx)
    g.addColorStop(0, `rgba(248, 250, 252, ${b.a})`)
    g.addColorStop(1, 'rgba(248, 250, 252, 0)')
    ctx.fillStyle = g
    ctx.save()
    ctx.translate(b.x, b.y)
    ctx.scale(1, b.ry / b.rx)
    ctx.translate(-b.x, -b.y)
    ctx.beginPath()
    ctx.arc(b.x, b.y, b.rx, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  ctx.restore()
}

function drawStars(dt: number) {
  if (!ctx) return
  ctx.save()
  ctx.fillStyle = '#ffffff'
  for (const s of stars) {
    s.ph += dt * s.tw
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(s.ph))
    ctx.globalAlpha = s.a * tw
    ctx.beginPath()
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

function drawMotes(dt: number) {
  if (!ctx) return
  ctx.save()
  ctx.fillStyle = 'rgba(255, 246, 220, 1)'
  for (const m of motes) {
    m.y -= m.sp * dt
    m.ph += dt * 0.9
    if (m.y < -6) {
      m.y = h + rnd(0, 30)
      m.x = rnd(0, w)
    }
    const x = m.x + Math.sin(m.ph) * 8
    ctx.globalAlpha = m.a * (0.6 + 0.4 * Math.abs(Math.sin(m.ph)))
    ctx.beginPath()
    ctx.arc(x, m.y, m.r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

/** 四角压暗，画面更收得住 */
function drawVignette() {
  if (!ctx) return
  const cx = w / 2
  const cy = h * 0.46
  const inner = Math.min(w, h) * 0.34
  const outer = Math.max(w, h) * 0.8
  const g = ctx.createRadialGradient(cx, cy, inner, cx, cy, outer)
  g.addColorStop(0, 'rgba(0, 0, 0, 0)')
  g.addColorStop(1, `rgba(0, 0, 0, ${0.15 * props.intensity})`)
  ctx.save()
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  ctx.restore()
}

function draw(dt: number) {
  if (!ctx) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)

  if (props.tint) drawTint(dt)

  if (props.particles) {
    drawSunGlow()
    const p = precip.value
    if (p === 'rain') drawRain(dt)
    else if (p === 'snow') drawSnow(dt)
    else if (p === 'fog') drawFog(dt)
    else if (p === 'star') drawStars(dt)
    else if (p === 'sparkle') drawMotes(dt)
  }

  drawVignette()
}

/* ---------------- 循环 ---------------- */

function frame(ts: number) {
  if (!running) return
  // 掉帧时 dt 会很大，夹一下，避免粒子瞬移
  const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000))
  lastTs = ts
  draw(dt)
  raf = requestAnimationFrame(frame)
}

function start() {
  if (running || reduceMotion) return
  if (document.visibilityState === 'hidden') return
  running = true
  lastTs = performance.now()
  raf = requestAnimationFrame(frame)
}

function stop() {
  running = false
  if (raf) cancelAnimationFrame(raf)
  raf = 0
}

/* ---------------- 尺寸 ---------------- */

function resize() {
  const canvas = canvasRef.value
  if (!canvas) return

  dpr = Math.min(window.devicePixelRatio || 1, 2)
  w = window.innerWidth
  h = window.innerHeight

  canvas.width = Math.max(1, Math.round(w * dpr))
  canvas.height = Math.max(1, Math.round(h * dpr))
  canvas.style.width = `${w}px`
  canvas.style.height = `${h}px`

  ctx = canvas.getContext('2d')
  buildParticles()

  if (reduceMotion) {
    // 静态一帧：只要天色和一点粒子分布，不做动画
    draw(1)
  }
}

/* ---------------- 生命周期 ---------------- */

let resizeTimer: ReturnType<typeof setTimeout> | null = null
const onResize = () => {
  // 拖窗口时别每像素都重建粒子
  if (resizeTimer) clearTimeout(resizeTimer)
  resizeTimer = setTimeout(() => {
    resize()
    resizeTimer = null
  }, 160)
}

const onVisibility = () => {
  if (document.visibilityState === 'hidden') stop()
  else start()
}

onMounted(() => {
  reduceMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  resize()
  if (!reduceMotion) start()

  window.addEventListener('resize', onResize, { passive: true })
  document.addEventListener('visibilitychange', onVisibility)
})

onBeforeUnmount(() => {
  stop()
  if (resizeTimer) clearTimeout(resizeTimer)
  window.removeEventListener('resize', onResize)
  document.removeEventListener('visibilitychange', onVisibility)
})

// 天气类型变了要换粒子；时间每 20 秒推一次，天色慢慢过渡
watch(precip, () => {
  buildParticles()
  if (reduceMotion) draw(1)
})

watch(kind, () => {
  buildParticles()
  if (reduceMotion) draw(1)
})

let clockTimer: ReturnType<typeof setInterval> | null = null
onMounted(() => {
  clockTimer = setInterval(() => (now.value = new Date()), 20000)
})
onBeforeUnmount(() => {
  if (clockTimer) clearInterval(clockTimer)
})

defineExpose({ resize })
</script>

<template>
  <div class="sky-layer" :style="{ zIndex }" aria-hidden="true">
    <canvas ref="canvasRef" class="sky-layer__canvas" />
  </div>
</template>

<style scoped>
.sky-layer {
  position: fixed;
  inset: 0;
  overflow: hidden;
  /* 关键：整层不接收任何指针事件，鼠标 / 触摸全部穿透到下面的页面 */
  pointer-events: none;
  user-select: none;
  contain: strict;
}

.sky-layer__canvas {
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
</style>
