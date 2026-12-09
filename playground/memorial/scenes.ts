/* 「酉水边 · 杉树坳」纪念页的插图：全部用 SVG 现画，不依赖外部图片，离线也能看。
 *
 * 每张图出两版：
 *   wide —— PC 端，800 × 520（横向，山一层层往里推，主体偏一侧）
 *   tall —— 移动端，620 × 900（竖向，天空占比小、主体更大更居中）
 * 两版不是把同一张图缩放：地平线位置、主体尺寸、元素摆位都按竖屏重新排过。
 */

export type Frame = 'wide' | 'tall'

export interface PhotoSet {
  wide: string
  tall: string
}

interface Palette {
  sky: [string, string]
  far: string
  mid: string
  near: string
  sun: string
  ink: string
}

interface Canvas {
  w: number
  h: number
  /** 远山 / 中景 / 近景三条山脊线的基准高度（占画布高的比例） */
  far: number
  mid: number
  near: number
}

const CANVAS: Record<Frame, Canvas> = {
  wide: { w: 800, h: 520, far: 0.56, mid: 0.68, near: 0.82 },
  tall: { w: 620, h: 900, far: 0.44, mid: 0.57, near: 0.72 },
}

const tall = (f: Frame) => f === 'tall'

/** 把 0~1 的比例换算成画布坐标，保留一位小数 */
const px = (c: Canvas, r: number) => Math.round(c.w * r * 10) / 10
const py = (c: Canvas, r: number) => Math.round(c.h * r * 10) / 10

/* 每个场景的 defs id 加独立前缀，避免同页多个内联 SVG 的 id 冲突 */
let sceneSeq = 0

/* 枇杷果的颜色，几套配色里都用它 */
const FRUIT = '#e2a03c'

/* ---------------- 画布骨架 ---------------- */

function defs(p: Palette, uid: string): string {
  const [sky1, sky2] = p.sky
  return (
    `<defs>` +
    `<linearGradient id="${uid}-s" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${sky1}"/><stop offset="1" stop-color="${sky2}"/>` +
    `</linearGradient>` +
    `<radialGradient id="${uid}-g">` +
    `<stop offset="0" stop-color="${p.sun}" stop-opacity=".92"/>` +
    `<stop offset="1" stop-color="${p.sun}" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<radialGradient id="${uid}-v">` +
    `<stop offset=".56" stop-color="#000" stop-opacity="0"/>` +
    `<stop offset="1" stop-color="#2c2014" stop-opacity=".44"/>` +
    `</radialGradient>` +
    `<filter id="${uid}-n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3"/>` +
    `<feColorMatrix type="saturate" values="0"/></filter>` +
    `</defs>`
  )
}

/** 一层山：起伏的脊线，往下铺到画布底 */
function ridge(c: Canvas, base: number, amp: number, fill: string): string {
  return (
    `<path d="M0 ${py(c, base)}` +
    ` C ${px(c, 0.14)} ${py(c, base - amp)} ${px(c, 0.3)} ${py(c, base + amp * 0.3)} ${px(c, 0.47)} ${py(c, base - amp * 0.2)}` +
    ` S ${px(c, 0.78)} ${py(c, base - amp * 0.9)} ${c.w} ${py(c, base - amp * 0.45)}` +
    ` V ${c.h} H 0 Z" fill="${fill}"/>`
  )
}

interface BackdropOpts {
  /** 太阳位置 / 半径，都是比例 */
  sunX?: number
  sunY?: number
  sunR?: number
  birds?: boolean
  /** 天空里额外的东西（月亮、云之类） */
  sky?: string
}

function backdrop(p: Palette, f: Frame, uid: string, o: BackdropOpts = {}): string {
  const c = CANVAS[f]
  const t = tall(f)
  const sunX = px(c, o.sunX ?? (t ? 0.66 : 0.76))
  const sunY = py(c, o.sunY ?? (t ? 0.16 : 0.24))
  const sunR = c.w * (o.sunR ?? (t ? 0.075 : 0.045))
  const birds = o.birds
    ? `<g stroke="${p.ink}" stroke-width="${t ? 3 : 2.4}" fill="none" opacity=".5" stroke-linecap="round">` +
      `<path d="M${px(c, 0.24)} ${py(c, 0.26)} q10 -8 20 0"/>` +
      `<path d="M${px(c, 0.32)} ${py(c, 0.32)} q10 -8 20 0"/>` +
      `<path d="M${px(c, 0.39)} ${py(c, 0.21)} q9 -7 18 0"/>` +
      `</g>`
    : ''
  return (
    `<rect width="${c.w}" height="${c.h}" fill="url(#${uid}-s)"/>` +
    `<circle cx="${sunX}" cy="${sunY}" r="${sunR * 3.6}" fill="url(#${uid}-g)"/>` +
    `<circle cx="${sunX}" cy="${sunY}" r="${sunR}" fill="${p.sun}" opacity=".88"/>` +
    birds +
    (o.sky ?? '') +
    ridge(c, c.far, 0.12, p.far) +
    ridge(c, c.mid, 0.09, p.mid) +
    ridge(c, c.near, 0.07, p.near)
  )
}

/** 组装成一张完整的 SVG */
function photo(p: Palette, f: Frame, bg: BackdropOpts, body: string): string {
  const c = CANVAS[f]
  const uid = `p${++sceneSeq}`
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${c.w} ${c.h}" width="${c.w}" height="${c.h}" preserveAspectRatio="xMidYMid slice">` +
    defs(p, uid) +
    backdrop(p, f, uid, bg) +
    body +
    `<rect width="${c.w}" height="${c.h}" fill="url(#${uid}-v)"/>` +
    `<rect width="${c.w}" height="${c.h}" filter="url(#${uid}-n)" opacity=".13" style="mix-blend-mode:multiply"/>` +
    `</svg>`
  )
}

/* ---------------- 旧相册里的几样东西 ---------------- */

interface HouseGeom {
  x: number
  w: number
  top: number
  h: number
  base: number
  apex: number
  roofH: number
  doorX: number
}

function houseGeom(f: Frame): HouseGeom {
  const c = CANVAS[f]
  const t = tall(f)
  const w = c.w * (t ? 0.46 : 0.23)
  const x = c.w * (t ? 0.28 : 0.385)
  const base = py(c, t ? 0.76 : 0.823)
  const h = w * 0.5
  const roofH = w * 0.35
  const top = base - h
  return { x, w, top, h, base, apex: top - roofH, roofH, doorX: x + w * 0.5 }
}

function houseEl(p: Palette, f: Frame, o: { stove?: boolean; snow?: boolean } = {}): string {
  const g = houseGeom(f)
  const { x, w, top, h, apex, roofH } = g
  const over = w * 0.09
  const doorW = w * 0.23
  const doorH = h * 0.58
  const winW = w * 0.17
  const winH = h * 0.26
  const chimney = o.stove
    ? `<rect x="${x + w * 0.8}" y="${apex + roofH * 0.15}" width="${w * 0.075}" height="${roofH * 1.15}" rx="2" fill="${p.ink}" opacity=".88"/>`
    : ''
  const snow = o.snow
    ? `<g fill="#f8f6f0" opacity=".92">` +
      `<path d="M${x - over} ${top} L${x + w / 2} ${apex} L${x + w + over} ${top} L${x + w / 2} ${top - roofH * 0.18} Z"/>` +
      `<rect x="${x - over * 0.6}" y="${top - h * 0.03}" width="${w + over * 1.2}" height="${h * 0.09}" rx="${h * 0.045}"/>` +
      `</g>`
    : ''
  return (
    `<g>` +
    `<path d="M${x - over} ${top} L${x + w / 2} ${apex} L${x + w + over} ${top} Z" fill="${p.ink}" opacity=".84"/>` +
    chimney +
    `<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${p.ink}" opacity=".9"/>` +
    `<rect x="${x + w * 0.385}" y="${top + h * 0.42}" width="${doorW}" height="${doorH}" fill="${p.near}" opacity=".5"/>` +
    `<rect x="${x + w * 0.1}" y="${top + h * 0.24}" width="${winW}" height="${winH}" fill="${p.sun}" opacity=".78"/>` +
    `<rect x="${x + w * 0.73}" y="${top + h * 0.24}" width="${winW}" height="${winH}" fill="${p.sun}" opacity=".6"/>` +
    snow +
    `</g>`
  )
}

/** 门槛上的人：剥豆子 */
function personEl(p: Palette, f: Frame): string {
  const g = houseGeom(f)
  const s = tall(f) ? 1.55 : 1
  return (
    `<g transform="translate(${g.doorX} ${g.base}) scale(${s})">` +
    `<ellipse cx="0" cy="-12" rx="26" ry="30" fill="${p.sun}" opacity=".32"/>` +
    `<g fill="${p.ink}" opacity=".86">` +
    `<circle cx="-2" cy="-36" r="8.5"/>` +
    `<path d="M-12 -26 q10 -5 20 0 l3 18 q-13 5 -26 0 z"/>` +
    `<path d="M-14 -10 h26 l7 10 h-33 z"/>` +
    `</g>` +
    `<g>` +
    `<ellipse cx="24" cy="0" rx="15" ry="6" fill="${p.ink}" opacity=".45"/>` +
    `<ellipse cx="24" cy="-3" rx="15" ry="6" fill="${p.sun}" opacity=".6"/>` +
    `<circle cx="19" cy="-5" r="2" fill="${p.ink}" opacity=".45"/>` +
    `<circle cx="28" cy="-4" r="2" fill="${p.ink}" opacity=".45"/>` +
    `</g>` +
    `</g>`
  )
}

/** 远处一排树，可以挂果 */
function treesEl(p: Palette, f: Frame, n: number, o: { fruit?: boolean } = {}): string {
  const c = CANVAS[f]
  const t = tall(f)
  const base = py(c, t ? 0.78 : 0.87)
  const start = t ? 0.16 : 0.12
  const step = t ? 0.34 : 0.13
  const trunkW = c.w * (t ? 0.014 : 0.009)
  let out = ''
  for (let i = 0; i < n; i++) {
    const x = px(c, start + i * step)
    const h = c.h * (t ? 0.15 : 0.085) + (i % 3) * c.h * 0.028
    const r = c.w * (t ? 0.085 : 0.033) + (i % 2) * c.w * 0.012
    const topY = base - h
    const cx = x + trunkW / 2
    const fruit = o.fruit
      ? `<g fill="${FRUIT}" opacity=".92">` +
        [0, 1, 2, 3, 4, 5]
          .map((k) => {
            const k1 = t ? 1.7 : 1
            const fx = cx + (((k * 17) % 26) - 13) * k1
            const fy = topY - r * 0.4 + (((k * 11) % 20) - 8) * k1
            return `<circle cx="${Math.round(fx * 10) / 10}" cy="${Math.round(fy * 10) / 10}" r="${t ? 5.4 : 3.6}"/>`
          })
          .join('') +
        `</g>`
      : ''
    out +=
      `<rect x="${x}" y="${topY}" width="${trunkW}" height="${h}" rx="${trunkW / 2}" fill="${p.ink}" opacity=".72"/>` +
      `<circle cx="${cx + r * 0.1}" cy="${topY - r * 0.55}" r="${r}" fill="${p.ink}" opacity=".6"/>` +
      `<circle cx="${cx - r * 0.62}" cy="${topY - r * 0.1}" r="${r * 0.66}" fill="${p.ink}" opacity=".45"/>` +
      `<circle cx="${cx + r * 0.68}" cy="${topY - r * 0.02}" r="${r * 0.6}" fill="${p.ink}" opacity=".4"/>` +
      fruit
  }
  return out
}

/** 田垄：后山那两垄红薯 */
function rowsEl(p: Palette, f: Frame): string {
  const c = CANVAS[f]
  const t = tall(f)
  const lines = [0.87, 0.91, 0.95]
    .map((base, i) => {
      const y = py(c, base)
      const x0 = px(c, (t ? 0.08 : 0.12) + i * 0.02)
      const x1 = px(c, t ? 0.92 : 0.65)
      return `<path d="M${x0} ${y} q ${px(c, 0.22)} ${-py(c, 0.03)} ${x1 - x0} ${-py(c, 0.012)}"/>`
    })
    .join('')
  const leaves = [
    { x: 0.24, y: 0.855 },
    { x: 0.49, y: 0.85 },
    { x: 0.33, y: 0.9 },
    { x: 0.59, y: 0.895 },
  ]
    .map(
      (l) =>
        `<ellipse cx="${px(c, l.x)}" cy="${py(c, l.y)}" rx="${c.w * 0.016}" ry="${c.h * 0.01}"/>`,
    )
    .join('')
  return (
    `<g stroke="${p.ink}" stroke-width="${t ? 4 : 3}" fill="none" opacity=".2" stroke-linecap="round">${lines}</g>` +
    `<g fill="${p.ink}" opacity=".34">${leaves}</g>`
  )
}

/** 山路：到镇上十一里 */
function pathEl(p: Palette, f: Frame): string {
  const c = CANVAS[f]
  const t = tall(f)
  const d = t
    ? `M${px(c, 0.32)} ${c.h} q ${px(c, 0.18)} ${-py(c, 0.16)} ${px(c, 0.08)} ${-py(c, 0.28)}` +
      ` q ${-px(c, 0.05)} ${-py(c, 0.16)} ${px(c, 0.16)} ${-py(c, 0.26)}`
    : `M${px(c, 0.375)} ${c.h} q ${px(c, 0.058)} ${-py(c, 0.127)} ${px(c, 0.13)} ${-py(c, 0.192)}` +
      ` q ${px(c, 0.065)} ${-py(c, 0.058)} ${px(c, 0.045)} ${-py(c, 0.15)}` +
      ` q ${-px(c, 0.012)} ${-py(c, 0.058)} ${px(c, 0.033)} ${-py(c, 0.085)}`
  return (
    `<path d="${d}" fill="none" stroke="${p.sun}" stroke-width="${t ? 26 : 18}" stroke-linecap="round" opacity=".5"/>` +
    `<path d="${d}" fill="none" stroke="${p.ink}" stroke-width="${t ? 3 : 2.5}" stroke-dasharray="7 12" opacity=".25"/>`
  )
}

/** 地上的雪 */
function snowEl(p: Palette, f: Frame): string {
  const c = CANVAS[f]
  const t = tall(f)
  const y = py(c, t ? 0.78 : 0.855)
  return (
    `<g fill="#f8f6f0" opacity=".5">` +
    `<ellipse cx="${px(c, 0.22)}" cy="${y}" rx="${c.w * 0.09}" ry="${c.h * 0.021}"/>` +
    `<ellipse cx="${px(c, 0.79)}" cy="${y + c.h * 0.015}" rx="${c.w * 0.12}" ry="${c.h * 0.025}"/>` +
    `<ellipse cx="${px(c, 0.5)}" cy="${py(c, 0.9)}" rx="${c.w * 0.15}" ry="${c.h * 0.017}"/>` +
    `</g>`
  )
}

/** 门口一双雨鞋 */
function bootsEl(p: Palette, f: Frame): string {
  const c = CANVAS[f]
  const t = tall(f)
  const x = px(c, t ? 0.3 : 0.375)
  const y = py(c, t ? 0.88 : 0.915)
  const s = t ? 1.8 : 1
  return (
    `<g transform="translate(${x} ${y}) scale(${s})" fill="${p.ink}" opacity=".78">` +
    `<path d="M0 0 h11 v18 q10 2 10 8 h-21 z"/>` +
    `<path d="M20 5 h11 v15 q10 2 10 8 h-21 z"/>` +
    `</g>` +
    `<path d="M${x - 4 * s} ${y + 27 * s} h${60 * s}" stroke="${p.ink}" stroke-width="2" opacity=".28"/>`
  )
}

/** 灶台、灶膛的火、屋顶的烟 */
function stoveEl(p: Palette, f: Frame): string {
  const g = houseGeom(f)
  const s = g.w / 180
  const bx = g.x + g.w * 0.66
  const by = g.base - g.h * 0.9
  return (
    `<g transform="translate(${bx} ${by}) scale(${s})">` +
    `<rect x="0" y="0" width="48" height="36" rx="4" fill="${p.ink}" opacity=".9"/>` +
    `<rect x="8" y="10" width="32" height="22" rx="3" fill="${p.near}" opacity=".55"/>` +
    `<ellipse cx="24" cy="18" rx="26" ry="14" fill="${p.sun}" opacity=".3"/>` +
    `<path d="M16 32 q4 -20 8 -6 q3 -16 8 0 q3 -8 6 4 z" fill="#f0a95c" opacity=".95"/>` +
    `</g>` +
    `<g transform="translate(${bx} ${by}) scale(${s})" fill="none" stroke="${p.sun}" stroke-width="5" stroke-linecap="round" opacity=".45">` +
    `<path d="M25 -104 q16 -24 4 -46 q-12 -22 6 -40"/>` +
    `<path d="M36 -100 q12 -20 2 -38"/>` +
    `</g>`
  )
}

/* ---------------- 旧相册的六张图 ---------------- */

interface SceneOptions {
  house?: boolean
  trees?: number
  birds?: boolean
  /** 太阳位置 / 半径，都是相对画布宽高的比例 */
  sunX?: number
  sunY?: number
  sunR?: number
  person?: boolean
  fruit?: boolean
  rows?: boolean
  stove?: boolean
  path?: boolean
  snow?: boolean
  boots?: boolean
}

function scene(p: Palette, f: Frame, o: SceneOptions = {}): string {
  let body = ''
  if (o.rows) body += rowsEl(p, f)
  if (o.path) body += pathEl(p, f)
  if (o.trees) body += treesEl(p, f, o.trees, { fruit: o.fruit })
  if (o.house) body += houseEl(p, f, { stove: o.stove, snow: o.snow })
  if (o.stove) body += stoveEl(p, f)
  if (o.person) body += personEl(p, f)
  if (o.snow) body += snowEl(p, f)
  if (o.boots) body += bootsEl(p, f)
  return photo(p, f, { sunX: o.sunX, sunY: o.sunY, sunR: o.sunR, birds: o.birds }, body)
}

const SPRING: Palette = {
  sky: ['#efe3c9', '#c8d2bd'],
  far: '#b9c2a5',
  mid: '#9aa887',
  near: '#7e8d6b',
  sun: '#f4dcaa',
  ink: '#4c5140',
}
const SUMMER: Palette = {
  sky: ['#f0e5c6', '#cfd9bc'],
  far: '#a9bd93',
  mid: '#8ba874',
  near: '#6f8f5c',
  sun: '#f6e2a8',
  ink: '#3f4a37',
}
const AUTUMN: Palette = {
  sky: ['#f3ddc0', '#e3c09e'],
  far: '#c9a681',
  mid: '#b0895f',
  near: '#8c6a49',
  sun: '#f0c07a',
  ink: '#4b3a2b',
}
const WINTER: Palette = {
  sky: ['#eae7e0', '#ccd0d3'],
  far: '#c4c9cd',
  mid: '#aeb5ba',
  near: '#9aa3a9',
  sun: '#f5f2e9',
  ink: '#3f4448',
}
const KITCHEN: Palette = {
  sky: ['#e8cba6', '#c99b6f'],
  far: '#b9885f',
  mid: '#a2704a',
  near: '#835437',
  sun: '#f2cf8f',
  ink: '#3b2519',
}
const TRAIL: Palette = {
  sky: ['#e7ddcd', '#c0c8b7'],
  far: '#aeb69f',
  mid: '#8e9a7f',
  near: '#6e7a60',
  sun: '#eedfae',
  ink: '#3f4636',
}

/** 一张图同时生成两版 */
function set(build: (f: Frame) => string): PhotoSet {
  return { wide: build('wide'), tall: build('tall') }
}

export type PhotoKey = 'yard' | 'village' | 'field' | 'winter' | 'kitchen' | 'trail'

export const photos: Record<PhotoKey, PhotoSet> = {
  /** 院子：她坐在门槛上剥豆子 */
  yard: set((f) => scene(SPRING, f, { house: true, trees: 2, birds: true, person: true })),
  /** 村口的老枇杷树 */
  village: set((f) => scene(SUMMER, f, { trees: 3, birds: true, fruit: true, path: true })),
  /** 后山的田：两垄红薯 */
  field: set((f) => scene(AUTUMN, f, { sunX: 0.3, sunY: 0.34, sunR: 0.038, rows: true })),
  /** 冬天的屋顶，雪，还有一双雨鞋 */
  winter: set((f) =>
    scene(WINTER, f, { house: true, trees: 1, sunX: 0.8, sunY: 0.26, sunR: 0.033, snow: true, boots: true }),
  ),
  /** 灶房：灶台、灶膛的火、屋顶的烟 */
  kitchen: set((f) => scene(KITCHEN, f, { house: true, sunX: 0.375, sunY: 0.37, sunR: 0.035, stove: true })),
  /** 上山的路：一条盘上去的土路 */
  trail: set((f) => scene(TRAIL, f, { trees: 2, birds: true, sunX: 0.52, sunY: 0.23, path: true })),
}

/* ---------------- 上山的路：五个站点，五张不同的图 ---------------- */

export type TrailKey = 'gate' | 'bridge' | 'pavilion' | 'grove' | 'grave'

/** ① 村口：老枇杷树、树皮上那道刻痕、两条岔路 */
function gateEl(p: Palette, f: Frame): string {
  const c = CANVAS[f]
  const t = tall(f)
  const base = py(c, t ? 0.8 : 0.87)
  const cx = px(c, t ? 0.46 : 0.36)
  const trunkW = c.w * (t ? 0.052 : 0.032)
  const trunkH = c.h * (t ? 0.3 : 0.25)
  const topY = base - trunkH
  const r = c.w * (t ? 0.19 : 0.11)

  /* 两条岔路：一条上山，一条往溪边 */
  const fork =
    `<g fill="none" stroke="${p.sun}" stroke-linecap="round" opacity=".45">` +
    `<path d="M${px(c, 0.18)} ${c.h} Q ${px(c, 0.28)} ${py(c, 0.92)} ${cx - trunkW * 2} ${base}" stroke-width="${t ? 26 : 18}"/>` +
    `<path d="M${px(c, 0.86)} ${c.h} Q ${px(c, 0.66)} ${py(c, 0.92)} ${cx + trunkW * 3} ${base + c.h * 0.012}" stroke-width="${t ? 20 : 14}"/>` +
    `</g>`

  const rocks =
    `<g fill="${p.ink}" opacity=".4">` +
    `<ellipse cx="${cx - trunkW * 4}" cy="${base + c.h * 0.012}" rx="${c.w * 0.035}" ry="${c.h * 0.012}"/>` +
    `<ellipse cx="${cx + trunkW * 5}" cy="${base + c.h * 0.03}" rx="${c.w * 0.028}" ry="${c.h * 0.01}"/>` +
    `</g>`

  const trunk =
    `<path d="M${cx - trunkW / 2} ${base} L${cx - trunkW * 0.38} ${topY} L${cx + trunkW * 0.38} ${topY} L${cx + trunkW / 2} ${base} Z" fill="${p.ink}" opacity=".8"/>` +
    `<path d="M${cx} ${topY + trunkH * 0.24} q ${-r * 0.5} ${-r * 0.28} ${-r * 0.82} ${-r * 0.52}" stroke="${p.ink}" stroke-width="${t ? 9 : 6}" fill="none" opacity=".5" stroke-linecap="round"/>` +
    `<path d="M${cx} ${topY + trunkH * 0.36} q ${r * 0.5} ${-r * 0.24} ${r * 0.8} ${-r * 0.48}" stroke="${p.ink}" stroke-width="${t ? 8 : 5}" fill="none" opacity=".45" stroke-linecap="round"/>`

  /* 树皮上那道痕：她小时候刻的 */
  const markY = base - trunkH * 0.44
  const mark =
    `<g stroke="${p.sun}" stroke-width="${t ? 3.2 : 2.2}" stroke-linecap="round" opacity=".8">` +
    `<path d="M${cx - trunkW * 0.16} ${markY} l ${trunkW * 0.5} ${-c.h * 0.008}"/>` +
    `<path d="M${cx - trunkW * 0.12} ${markY + c.h * 0.02} l ${trunkW * 0.44} ${c.h * 0.005}"/>` +
    `</g>`

  const crown =
    `<circle cx="${cx}" cy="${topY - r * 0.5}" r="${r}" fill="${p.ink}" opacity=".62"/>` +
    `<circle cx="${cx - r * 0.74}" cy="${topY - r * 0.04}" r="${r * 0.62}" fill="${p.ink}" opacity=".45"/>` +
    `<circle cx="${cx + r * 0.72}" cy="${topY - r * 0.1}" r="${r * 0.58}" fill="${p.ink}" opacity=".4"/>` +
    `<circle cx="${cx + r * 0.14}" cy="${topY - r * 1.12}" r="${r * 0.44}" fill="${p.ink}" opacity=".5"/>`

  const spots: Array<[number, number]> = [
    [-0.52, -0.5],
    [-0.12, -0.86],
    [0.34, -0.6],
    [0.6, -0.14],
    [-0.36, -0.06],
    [0.08, -0.3],
    [-0.02, 0.08],
  ]
  const fruit =
    `<g fill="${FRUIT}" opacity=".95">` +
    spots
      .map(
        ([ox, oy]) =>
          `<circle cx="${Math.round((cx + r * ox) * 10) / 10}" cy="${Math.round((topY - r * 0.5 + r * oy) * 10) / 10}" r="${t ? 5.2 : 3.4}"/>`,
      )
      .join('') +
    `</g>`

  return fork + rocks + trunk + mark + crown + fruit
}

/** ② 石桥：溪水、石拱桥、被水磨亮的石头 */
function bridgeEl(p: Palette, f: Frame): string {
  const c = CANVAS[f]
  const t = tall(f)
  const waterTop = py(c, t ? 0.64 : 0.72)
  const deck = py(c, t ? 0.58 : 0.64)
  const bw = c.w * (t ? 0.7 : 0.46)
  const bx = c.w / 2 - bw / 2
  const thick = c.h * (t ? 0.05 : 0.055)
  const archH = c.h * (t ? 0.08 : 0.09)
  const archW = bw * 0.5
  const ax = c.w / 2 - archW / 2
  const ay = deck + thick

  const water =
    `<rect x="0" y="${waterTop}" width="${c.w}" height="${c.h - waterTop}" fill="${p.near}" opacity=".5"/>` +
    `<g stroke="${p.sun}" stroke-width="${t ? 3 : 2.4}" stroke-linecap="round" opacity=".55">` +
    [0.06, 0.18, 0.3, 0.62, 0.74, 0.86]
      .map((rx, i) => `<path d="M${px(c, rx)} ${py(c, (t ? 0.7 : 0.78) + i * 0.042)} h${px(c, 0.08)}"/>`)
      .join('') +
    `</g>`

  const bridge =
    `<path d="M${bx} ${deck} Q ${c.w / 2} ${deck - archH * 1.7} ${bx + bw} ${deck} L ${bx + bw} ${ay} L ${bx} ${ay} Z" fill="${p.ink}" opacity=".82"/>` +
    /* 桥洞 */
    `<path d="M${ax} ${ay} Q ${c.w / 2} ${ay - archH * 1.4} ${ax + archW} ${ay} Z" fill="${p.near}"/>` +
    `<path d="M${ax} ${ay} Q ${c.w / 2} ${ay - archH * 1.4} ${ax + archW} ${ay}" fill="none" stroke="${p.ink}" stroke-width="${t ? 3 : 2.4}" opacity=".3"/>` +
    /* 桥面的石板缝 */
    `<g stroke="${p.sun}" stroke-width="${t ? 2 : 1.6}" opacity=".4">` +
    [0.24, 0.4, 0.56, 0.72]
      .map((k) => `<path d="M${bx + bw * k} ${deck - archH * 1.1} v ${thick * 0.7}"/>`)
      .join('') +
    `</g>`

  /* 溪边的石头：被水磨得发亮 */
  const stones =
    `<g fill="${p.ink}" opacity=".45">` +
    `<ellipse cx="${bx - c.w * 0.06}" cy="${waterTop + c.h * 0.03}" rx="${c.w * 0.06}" ry="${c.h * 0.022}"/>` +
    `<ellipse cx="${bx + bw + c.w * 0.07}" cy="${waterTop + c.h * 0.05}" rx="${c.w * 0.055}" ry="${c.h * 0.02}"/>` +
    `</g>` +
    `<g fill="${p.sun}" opacity=".5">` +
    `<ellipse cx="${bx - c.w * 0.07}" cy="${waterTop + c.h * 0.022}" rx="${c.w * 0.03}" ry="${c.h * 0.008}"/>` +
    `<ellipse cx="${bx + bw + c.w * 0.06}" cy="${waterTop + c.h * 0.042}" rx="${c.w * 0.026}" ry="${c.h * 0.007}"/>` +
    `</g>`

  return water + stones + bridge
}

/** ③ 半山亭：歇脚的小亭子、石凳、台阶 */
function pavilionEl(p: Palette, f: Frame): string {
  const c = CANVAS[f]
  const t = tall(f)
  const base = py(c, t ? 0.68 : 0.74)
  const w = c.w * (t ? 0.46 : 0.24)
  const x = c.w / 2 - w / 2
  const postH = c.h * (t ? 0.09 : 0.085)
  const top = base - postH
  const roofH = postH * 0.9
  const over = w * 0.17

  /* 台阶：上山的路在这里拐了一下 */
  const steps =
    `<path d="M${px(c, 0.1)} ${py(c, 0.94)} Q ${px(c, 0.34)} ${py(c, 0.86)} ${px(c, 0.44)} ${base + postH * 0.1}" fill="none" stroke="${p.sun}" stroke-width="${t ? 22 : 16}" stroke-linecap="round" opacity=".4"/>` +
    `<path d="M${px(c, 0.56)} ${base + postH * 0.1} Q ${px(c, 0.7)} ${py(c, 0.86)} ${px(c, 0.92)} ${py(c, 0.93)}" fill="none" stroke="${p.sun}" stroke-width="${t ? 18 : 13}" stroke-linecap="round" opacity=".32"/>` +
    `<g stroke="${p.ink}" stroke-width="${t ? 2 : 1.6}" opacity=".22" stroke-linecap="round">` +
    [0.1, 0.2, 0.3]
      .map(
        (k) =>
          `<path d="M${x - w * 0.35 + w * k * 0.2} ${base + postH * (0.5 + k)} h${w * 0.34}"/>`,
      )
      .join('') +
    `</g>`

  const posts = [0, 0.3, 0.7, 1]
    .map(
      (k) =>
        `<rect x="${x + w * k - w * 0.013}" y="${top}" width="${w * 0.026}" height="${postH}" fill="${p.ink}" opacity=".82"/>`,
    )
    .join('')

  const roof =
    `<path d="M${x - over} ${top} L${x + w / 2} ${top - roofH} L${x + w + over} ${top} Z" fill="${p.ink}" opacity=".86"/>` +
    `<path d="M${x - over} ${top} L${x + w + over} ${top}" stroke="${p.ink}" stroke-width="${postH * 0.13}" stroke-linecap="round" opacity=".65"/>`

  const bench =
    `<rect x="${x + w * 0.3}" y="${base - postH * 0.3}" width="${w * 0.4}" height="${postH * 0.1}" rx="${postH * 0.04}" fill="${p.ink}" opacity=".5"/>` +
    `<rect x="${x + w * 0.36}" y="${base - postH * 0.2}" width="${w * 0.28}" height="${postH * 0.2}" fill="${p.ink}" opacity=".32"/>`

  return steps + posts + bench + roof
}

/** ④ 枇杷林：她嫁过来那年种的，现在有十几棵 */
function groveEl(p: Palette, f: Frame): string {
  const c = CANVAS[f]
  const t = tall(f)
  const base = py(c, t ? 0.8 : 0.88)
  const road =
    `<path d="M${px(c, t ? 0.42 : 0.46)} ${c.h} Q ${px(c, t ? 0.5 : 0.52)} ${py(c, 0.94)} ${px(c, 0.54)} ${base - c.h * 0.02}" fill="none" stroke="${p.sun}" stroke-width="${t ? 44 : 28}" stroke-linecap="round" opacity=".35"/>`

  const spots = t
    ? [
        { x: 0.14, s: 1.15 },
        { x: 0.44, s: 1.45 },
        { x: 0.82, s: 1.2 },
        { x: 0.28, s: 0.9 },
        { x: 0.66, s: 0.98 },
      ]
    : [
        { x: 0.1, s: 1 },
        { x: 0.3, s: 1.15 },
        { x: 0.5, s: 0.9 },
        { x: 0.7, s: 1.1 },
        { x: 0.9, s: 0.95 },
      ]

  const trees = spots
    .map((sp, i) => {
      const cx = px(c, sp.x)
      const trunkW = c.w * (t ? 0.02 : 0.011) * sp.s
      const trunkH = c.h * (t ? 0.17 : 0.12) * sp.s
      const topY = base - trunkH - (i % 2) * c.h * 0.025
      const r = c.w * (t ? 0.105 : 0.052) * sp.s
      const fruit =
        `<g fill="${FRUIT}" opacity=".92">` +
        [
          [-0.5, -0.4],
          [0.1, -0.62],
          [0.46, -0.2],
          [-0.16, 0.1],
          [0.2, 0.02],
        ]
          .map(
            ([ox, oy]) =>
              `<circle cx="${Math.round((cx + r * (ox ?? 0)) * 10) / 10}" cy="${Math.round((topY - r * 0.4 + r * (oy ?? 0)) * 10) / 10}" r="${t ? 4.8 : 3.2}"/>`,
          )
          .join('') +
        `</g>`
      return (
        `<rect x="${cx - trunkW / 2}" y="${topY}" width="${trunkW}" height="${base - topY}" rx="${trunkW / 2}" fill="${p.ink}" opacity=".75"/>` +
        `<circle cx="${cx}" cy="${topY - r * 0.5}" r="${r}" fill="${p.ink}" opacity=".58"/>` +
        `<circle cx="${cx - r * 0.66}" cy="${topY - r * 0.02}" r="${r * 0.6}" fill="${p.ink}" opacity=".44"/>` +
        `<circle cx="${cx + r * 0.66}" cy="${topY - r * 0.06}" r="${r * 0.55}" fill="${p.ink}" opacity=".38"/>` +
        fruit
      )
    })
    .join('')

  return road + trees
}

/** ⑤ 坟前：朝南的坡上，看得见屋 */
function graveEl(p: Palette, f: Frame): string {
  const c = CANVAS[f]
  const t = tall(f)
  const base = py(c, t ? 0.8 : 0.87)
  const w = c.w * (t ? 0.3 : 0.15)
  const x = c.w / 2 - w / 2
  const h = w * 1.45
  const top = base - h
  const stone = '#cfd3c6'

  /* 坡上远处的屋：她说「看得见屋就行」 */
  const houses =
    `<g fill="${p.ink}" opacity=".45">` +
    `<path d="M${px(c, 0.16)} ${py(c, 0.735)} l ${c.w * 0.03} ${-c.h * 0.022} l ${c.w * 0.03} ${c.h * 0.022} z"/>` +
    `<rect x="${px(c, 0.175)}" y="${py(c, 0.735)}" width="${c.w * 0.025}" height="${c.h * 0.014}"/>` +
    `<path d="M${px(c, 0.24)} ${py(c, 0.745)} l ${c.w * 0.026} ${-c.h * 0.019} l ${c.w * 0.026} ${c.h * 0.019} z"/>` +
    `<rect x="${px(c, 0.253)}" y="${py(c, 0.745)}" width="${c.w * 0.021}" height="${c.h * 0.012}"/>` +
    `</g>`

  const mound =
    `<ellipse cx="${c.w / 2}" cy="${base + h * 0.06}" rx="${w * 1.5}" ry="${h * 0.18}" fill="${p.ink}" opacity=".36"/>`

  const tablet =
    `<path d="M${x} ${base} V${top + w * 0.5} A ${w / 2} ${w / 2} 0 0 1 ${x + w} ${top + w * 0.5} V${base} Z" fill="${stone}" opacity=".92"/>` +
    `<path d="M${x} ${base} V${top + w * 0.5} A ${w / 2} ${w / 2} 0 0 1 ${x + w} ${top + w * 0.5}" fill="none" stroke="${p.ink}" stroke-width="${t ? 2.6 : 2}" opacity=".35"/>` +
    `<g stroke="${p.ink}" stroke-width="${t ? 3 : 2.2}" stroke-linecap="round" opacity=".38">` +
    `<path d="M${c.w / 2} ${top + h * 0.26} v ${h * 0.4}"/>` +
    `<path d="M${c.w / 2 - w * 0.17} ${top + h * 0.3} v ${h * 0.3}"/>` +
    `<path d="M${c.w / 2 + w * 0.17} ${top + h * 0.3} v ${h * 0.3}"/>` +
    `</g>`

  /* 碑前摆的东西：中间三炷香，左右紧挨着花和供果
   * 顺序按「香炉 → 花 → 供果」排，都在碑脚一线，别散到两边去 */
  const fy = base + h * 0.06
  const side = w * 0.5

  /* 三炷香：居中，中间那炷略高 */
  const cx = c.w / 2
  const stick = (dx: number, len: number) =>
    `<path d="M${cx + dx} ${fy} v ${-len}"/>`
  const tip = (dx: number, len: number, r: number) =>
    `<circle cx="${cx + dx}" cy="${fy - len}" r="${r}"/>`

  const burner =
    `<ellipse cx="${cx}" cy="${fy}" rx="${w * 0.17}" ry="${w * 0.05}" fill="${stone}" opacity=".8"/>` +
    `<path d="M${cx - w * 0.17} ${fy} a ${w * 0.17} ${w * 0.09} 0 0 0 ${w * 0.34} 0" fill="${stone}" opacity=".55"/>`

  const incense =
    burner +
    `<g stroke="${p.ink}" stroke-width="${t ? 2.2 : 1.6}" opacity=".55" stroke-linecap="round">` +
    stick(0, h * 0.23) +
    stick(w * 0.07, h * 0.2) +
    stick(-w * 0.07, h * 0.2) +
    `</g>` +
    `<g fill="#c76a5a" opacity=".92">` +
    tip(0, h * 0.23, t ? 2.8 : 2.1) +
    tip(w * 0.07, h * 0.2, t ? 2.5 : 1.9) +
    tip(-w * 0.07, h * 0.2, t ? 2.5 : 1.9) +
    `</g>`

  /* 左边一束花，紧挨着香 */
  const fx = cx - side
  const flowers =
    `<g opacity=".9">` +
    `<path d="M${fx} ${fy} q ${-w * 0.07} ${-h * 0.12} ${-w * 0.03} ${-h * 0.19}" stroke="${p.ink}" stroke-width="${t ? 2.2 : 1.6}" fill="none" opacity=".5"/>` +
    `<path d="M${fx} ${fy} q ${w * 0.02} ${-h * 0.11} ${w * 0.06} ${-h * 0.16}" stroke="${p.ink}" stroke-width="${t ? 2 : 1.5}" fill="none" opacity=".45"/>` +
    `<circle cx="${fx - w * 0.03}" cy="${fy - h * 0.2}" r="${w * 0.085}" fill="#c76a5a"/>` +
    `<circle cx="${fx + w * 0.07}" cy="${fy - h * 0.17}" r="${w * 0.065}" fill="#d8b46a"/>` +
    `<circle cx="${fx - w * 0.11}" cy="${fy - h * 0.12}" r="${w * 0.055}" fill="#b8a86c"/>` +
    `</g>`

  /* 右边一盘供果，紧挨着香 */
  const ox = cx + side
  const offerings =
    `<g opacity=".92">` +
    `<ellipse cx="${ox}" cy="${fy}" rx="${w * 0.18}" ry="${w * 0.055}" fill="${stone}" opacity=".8"/>` +
    `<ellipse cx="${ox}" cy="${fy}" rx="${w * 0.18}" ry="${w * 0.055}" fill="none" stroke="${p.ink}" stroke-width="${t ? 1.6 : 1.2}" opacity=".3"/>` +
    `<circle cx="${ox - w * 0.075}" cy="${fy - w * 0.065}" r="${w * 0.055}" fill="#c98a4a"/>` +
    `<circle cx="${ox + w * 0.015}" cy="${fy - w * 0.08}" r="${w * 0.06}" fill="#c76a5a"/>` +
    `<circle cx="${ox + w * 0.1}" cy="${fy - w * 0.055}" r="${w * 0.05}" fill="#d8b46a"/>` +
    `</g>`

  return houses + mound + tablet + flowers + offerings + incense
}

function trailBody(key: TrailKey, p: Palette, f: Frame): string {
  switch (key) {
    case 'gate':
      return gateEl(p, f)
    case 'bridge':
      return bridgeEl(p, f)
    case 'pavilion':
      return pavilionEl(p, f)
    case 'grove':
      return groveEl(p, f)
    case 'grave':
      return graveEl(p, f)
  }
}

function trailShot(key: TrailKey, f: Frame): string {
  const t = tall(f)
  const sunX =
    key === 'bridge' ? (t ? 0.34 : 0.3) : key === 'grove' ? (t ? 0.28 : 0.24) : t ? 0.62 : 0.72
  return photo(TRAIL, f, { birds: key === 'gate', sunX, sunY: t ? 0.16 : 0.22 }, trailBody(key, TRAIL, f))
}

export const trailPhotos: Record<TrailKey, PhotoSet> = {
  gate: set((f) => trailShot('gate', f)),
  bridge: set((f) => trailShot('bridge', f)),
  pavilion: set((f) => trailShot('pavilion', f)),
  grove: set((f) => trailShot('grove', f)),
  grave: set((f) => trailShot('grave', f)),
}
