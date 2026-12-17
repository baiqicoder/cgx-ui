/**
 * 零依赖 QR Code 编码器（ISO/IEC 18004）。
 *
 * 只做「内容 → 模块矩阵」这一件事，渲染交给组件：
 * - 单段编码，自动在 数字 / 字母数字 / 字节(UTF-8) 之间挑最省的模式
 * - 自动选择能装下的最小版本（1 ~ 40）
 * - 自动从 8 种掩码里挑罚分最低的那个
 *
 * 没有 canvas、没有 document 依赖，服务端渲染也能直接算出矩阵。
 */
import { ALIGNMENT_POSITION, RS_BLOCK } from './qrcode-tables'
import { getCurrentLocale } from '../config-provider/context'
import { formatMessage } from '../../composables/use-locale'

/** 本模块用到的报错文案键 */
type MsgKey = 'qrCapacity' | 'qrBadVersion' | 'qrVersionOverflow'

/** 报错文案：编码器拿不到 Vue 上下文，只能读当前全局语言 */
const msg = (key: MsgKey, params?: Record<string, string | number>): string =>
  formatMessage(getCurrentLocale()[key], params ?? {})

export type QRLevel = 'L' | 'M' | 'Q' | 'H'
export type QRMode = 'numeric' | 'alphanumeric' | 'byte'

export interface QREncodeOptions {
  /** 纠错等级，默认 M（约 15% 容错，扫得快也扫得脏） */
  level?: QRLevel
  /** 指定版本 1~40；不传则按内容自动挑最小的 */
  version?: number
  /** 编码模式，默认 auto */
  mode?: QRMode | 'auto'
  /** 静区宽度（模块数），默认 0 —— 组件自己留边距 */
  quietZone?: number
}

export interface QRMatrix {
  /** 版本号 1~40 */
  version: number
  level: QRLevel
  mode: QRMode
  /** 实际使用的掩码 0~7 */
  mask: number
  /** 含静区的边长（模块数） */
  size: number
  /** 纯内容区的边长（模块数） */
  moduleCount: number
  /** [y][x]，true 表示深色 */
  modules: boolean[][]
}

const LEVEL_BITS: Record<QRLevel, number> = { L: 1, M: 0, Q: 3, H: 2 }
const LEVEL_INDEX: Record<QRLevel, number> = { L: 0, M: 1, Q: 2, H: 3 }
const MODE_BITS: Record<QRMode, number> = { numeric: 0b0001, alphanumeric: 0b0010, byte: 0b0100 }

/** 字母数字模式支持的字符表（下标即编码值） */
const ALPHANUMERIC = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:'

/* ------------------------------------------------------------------ *
 * 基础工具
 * ------------------------------------------------------------------ */

class BitBuffer {
  bits: number[] = []

  /** 追加 value 的低 length 位 */
  put(value: number, length: number) {
    for (let i = length - 1; i >= 0; i--) this.bits.push((value >>> i) & 1)
  }

  get length() {
    return this.bits.length
  }
}

/** UTF-8 编码（不依赖 TextEncoder，SSR / 老环境都能跑） */
function toUtf8Bytes(text: string): number[] {
  const out: number[] = []
  for (let i = 0; i < text.length; i++) {
    let code = text.charCodeAt(i)
    // 代理对合成一个码点
    if (code >= 0xd800 && code <= 0xdbff && i + 1 < text.length) {
      const next = text.charCodeAt(i + 1)
      if (next >= 0xdc00 && next <= 0xdfff) {
        code = ((code - 0xd800) << 10) + (next - 0xdc00) + 0x10000
        i++
      }
    }
    if (code < 0x80) {
      out.push(code)
    } else if (code < 0x800) {
      out.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f))
    } else if (code < 0x10000) {
      out.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f))
    } else {
      out.push(
        0xf0 | (code >> 18),
        0x80 | ((code >> 12) & 0x3f),
        0x80 | ((code >> 6) & 0x3f),
        0x80 | (code & 0x3f),
      )
    }
  }
  return out
}

/** 字符计数指示符的位数 */
function charCountBits(mode: QRMode, version: number): number {
  const group = version <= 9 ? 0 : version <= 26 ? 1 : 2
  if (mode === 'numeric') return [10, 12, 14][group]
  if (mode === 'alphanumeric') return [9, 11, 13][group]
  return [8, 16, 16][group]
}

/** 某个版本能放多少数据位（不含纠错码） */
function rawDataModules(version: number): number {
  let result = (16 * version + 128) * version + 64
  if (version >= 2) {
    const numAlign = Math.floor(version / 7) + 2
    result -= (25 * numAlign - 10) * numAlign - 55
    if (version >= 7) result -= 36
  }
  return result
}

/** 展开成一块一块的纠错分块信息（表里每 3 个数字一组，可能有多组） */
function rsBlocks(version: number, level: QRLevel): { totalCount: number; dataCount: number }[] {
  const flat = RS_BLOCK[(version - 1) * 4 + LEVEL_INDEX[level]]
  const out: { totalCount: number; dataCount: number }[] = []
  for (let i = 0; i + 2 < flat.length; i += 3) {
    const count = flat[i]
    for (let k = 0; k < count; k++) out.push({ totalCount: flat[i + 1], dataCount: flat[i + 2] })
  }
  return out
}

/** 某个版本 + 纠错等级下，数据码字的总容量（单位：字节） */
function dataCapacityBytes(version: number, level: QRLevel): number {
  let total = 0
  for (const block of rsBlocks(version, level)) total += block.dataCount
  return total
}

/* ------------------------------------------------------------------ *
 * 伽罗华域（GF(2^8)）与 Reed-Solomon
 * ------------------------------------------------------------------ */

function gfMul(x: number, y: number): number {
  let z = 0
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d)
    z ^= ((y >>> i) & 1) * x
  }
  return z & 0xff
}

/** 生成多项式 (x-α^0)(x-α^1)...(x-α^(degree-1)) 的系数（不含最高次 1） */
function rsDivisor(degree: number): number[] {
  const result = new Array<number>(degree).fill(0)
  result[degree - 1] = 1
  let root = 1
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      result[j] = gfMul(result[j], root)
      if (j + 1 < degree) result[j] ^= result[j + 1]
    }
    root = gfMul(root, 0x02)
  }
  return result
}

/** 对一段数据码字做 RS 纠错编码，返回 ecCount 个纠错码字 */
function rsRemainder(data: number[], divisor: number[]): number[] {
  const result = new Array<number>(divisor.length).fill(0)
  for (const byte of data) {
    const factor = byte ^ result.shift()!
    result.push(0)
    for (let i = 0; i < divisor.length; i++) result[i] ^= gfMul(divisor[i], factor)
  }
  return result
}

/* ------------------------------------------------------------------ *
 * 模式判定与数据编码
 * ------------------------------------------------------------------ */

function detectMode(text: string): QRMode {
  if (/^[0-9]*$/.test(text)) return 'numeric'
  for (const ch of text) if (!ALPHANUMERIC.includes(ch)) return 'byte'
  return 'alphanumeric'
}

/** 把内容写进位流（不含模式指示符和字符计数） */
function writePayload(buffer: BitBuffer, text: string, mode: QRMode) {
  if (mode === 'numeric') {
    for (let i = 0; i < text.length; i += 3) {
      const chunk = text.slice(i, i + 3)
      buffer.put(parseInt(chunk, 10), chunk.length * 3 + 1)
    }
  } else if (mode === 'alphanumeric') {
    for (let i = 0; i < text.length; i += 2) {
      const a = ALPHANUMERIC.indexOf(text[i])
      if (i + 1 < text.length) {
        buffer.put(a * 45 + ALPHANUMERIC.indexOf(text[i + 1]), 11)
      } else {
        buffer.put(a, 6)
      }
    }
  } else {
    for (const byte of toUtf8Bytes(text)) buffer.put(byte, 8)
  }
}

/** 该模式下这段内容需要多少位（含模式指示符 + 字符计数） */
function requiredBits(text: string, mode: QRMode, version: number): number {
  const countBits = charCountBits(mode, version)
  let payloadBits = 0
  if (mode === 'numeric') {
    payloadBits = Math.floor(text.length / 3) * 10
    const rest = text.length % 3
    if (rest === 1) payloadBits += 4
    else if (rest === 2) payloadBits += 7
  } else if (mode === 'alphanumeric') {
    payloadBits = Math.floor(text.length / 2) * 11 + (text.length % 2) * 6
  } else {
    payloadBits = toUtf8Bytes(text).length * 8
  }
  return 4 + countBits + payloadBits
}

/* ------------------------------------------------------------------ *
 * 矩阵绘制
 * ------------------------------------------------------------------ */

const MASKS: ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0,
  (_x, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
]

function createGrid(size: number, fill: boolean): boolean[][] {
  return Array.from({ length: size }, () => new Array<boolean>(size).fill(fill))
}

/** 功能图案（定位、定时、对齐、格式、版本）占用的格子 */
export function getFunctionMap(version: number): boolean[][] {
  const size = version * 4 + 17
  const map = createGrid(size, false)
  const mark = (x: number, y: number) => {
    if (x >= 0 && x < size && y >= 0 && y < size) map[y][x] = true
  }

  // 定位图案 + 分隔符
  for (const [cx, cy] of [
    [3, 3],
    [size - 4, 3],
    [3, size - 4],
  ]) {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) mark(cx + dx, cy + dy)
  }
  // 定时图案
  for (let i = 0; i < size; i++) {
    mark(i, 6)
    mark(6, i)
  }
  // 对齐图案
  const positions = ALIGNMENT_POSITION[version - 1]
  const last = positions.length - 1
  positions.forEach((cy, i) => {
    positions.forEach((cx, j) => {
      const isCorner = (i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)
      if (isCorner) return
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) mark(cx + dx, cy + dy)
    })
  })
  // 格式信息（两处）+ 固定深色模块
  for (let i = 0; i <= 8; i++) {
    mark(8, i)
    mark(i, 8)
  }
  for (let i = 0; i < 8; i++) {
    mark(size - 1 - i, 8)
    mark(8, size - 1 - i)
  }
  mark(8, size - 8)
  // 版本信息（版本 7 起）
  if (version >= 7) {
    for (let i = 0; i < 18; i++) {
      const a = size - 11 + (i % 3)
      const b = Math.floor(i / 3)
      mark(a, b)
      mark(b, a)
    }
  }
  return map
}

/** 生成最终模块矩阵 */
export function encodeQR(text: string, options: QREncodeOptions = {}): QRMatrix {
  const level = options.level ?? 'M'
  const quietZone = options.quietZone ?? 0
  const content = text ?? ''
  const mode = options.mode && options.mode !== 'auto' ? options.mode : detectMode(content)

  // 1. 选版本
  let version = options.version ?? 0
  if (!version) {
    for (let v = 1; v <= 40; v++) {
      if (requiredBits(content, mode, v) <= dataCapacityBytes(v, level) * 8) {
        version = v
        break
      }
    }
    if (!version) throw new RangeError(msg('qrCapacity'))
  }
  if (version < 1 || version > 40) throw new RangeError(msg('qrBadVersion'))

  const capacityBits = dataCapacityBytes(version, level) * 8
  if (requiredBits(content, mode, version) > capacityBits) {
    throw new RangeError(msg('qrVersionOverflow', { version }))
  }

  // 2. 位流：模式指示符 + 字符计数 + 数据 + 终止符 + 补齐
  const buffer = new BitBuffer()
  buffer.put(MODE_BITS[mode], 4)
  const countLength = mode === 'byte' ? toUtf8Bytes(content).length : content.length
  buffer.put(countLength, charCountBits(mode, version))
  writePayload(buffer, content, mode)

  const terminator = Math.min(4, capacityBits - buffer.length)
  buffer.put(0, terminator)
  while (buffer.length % 8 !== 0) buffer.bits.push(0)
  const padBytes = [0xec, 0x11]
  for (let i = 0; buffer.length < capacityBits; i++) buffer.put(padBytes[i % 2], 8)

  // 3. 分块做 RS 纠错，再交织
  const blocks = rsBlocks(version, level)
  const dataBytes: number[] = []
  for (let i = 0; i < buffer.length; i += 8) {
    let byte = 0
    for (let j = 0; j < 8; j++) byte = (byte << 1) | buffer.bits[i + j]
    dataBytes.push(byte)
  }

  const dataBlocks: number[][] = []
  const ecBlocks: number[][] = []
  let offset = 0
  for (const block of blocks) {
    const chunk = dataBytes.slice(offset, offset + block.dataCount)
    offset += block.dataCount
    dataBlocks.push(chunk)
    ecBlocks.push(rsRemainder(chunk, rsDivisor(block.totalCount - block.dataCount)))
  }

  const codewords: number[] = []
  const maxData = Math.max(...blocks.map((b) => b.dataCount))
  for (let i = 0; i < maxData; i++) {
    for (const chunk of dataBlocks) if (i < chunk.length) codewords.push(chunk[i])
  }
  const maxEc = Math.max(...blocks.map((b) => b.totalCount - b.dataCount))
  for (let i = 0; i < maxEc; i++) {
    for (const chunk of ecBlocks) if (i < chunk.length) codewords.push(chunk[i])
  }

  // 4. 画功能图案
  const size = version * 4 + 17
  const modules = createGrid(size, false)
  const isFunction = getFunctionMap(version)
  const set = (x: number, y: number, dark: boolean) => {
    if (x >= 0 && x < size && y >= 0 && y < size) modules[y][x] = dark
  }

  // 定时图案（先画，定位图案会盖掉它穿过定位图案的部分）
  for (let i = 0; i < size; i++) {
    set(i, 6, i % 2 === 0)
    set(6, i, i % 2 === 0)
  }
  // 定位图案（含分隔符）
  for (const [cx, cy] of [
    [3, 3],
    [size - 4, 3],
    [3, size - 4],
  ]) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx
        const y = cy + dy
        if (x < 0 || x >= size || y < 0 || y >= size) continue
        const dist = Math.max(Math.abs(dx), Math.abs(dy))
        set(x, y, dist !== 2 && dist !== 4)
      }
    }
  }
  // 对齐图案
  const positions = ALIGNMENT_POSITION[version - 1]
  const lastIdx = positions.length - 1
  positions.forEach((cy, i) => {
    positions.forEach((cx, j) => {
      const isCorner = (i === 0 && j === 0) || (i === 0 && j === lastIdx) || (i === lastIdx && j === 0)
      if (isCorner) return
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const dist = Math.max(Math.abs(dx), Math.abs(dy))
          set(cx + dx, cy + dy, dist !== 1)
        }
      }
    })
  })
  // 版本信息（版本 7 起）
  if (version >= 7) {
    let rem = version
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25)
    const bits = (version << 12) | rem
    for (let i = 0; i < 18; i++) {
      const dark = ((bits >>> i) & 1) !== 0
      const a = size - 11 + (i % 3)
      const b = Math.floor(i / 3)
      set(a, b, dark)
      set(b, a, dark)
    }
  }

  // 5. 填数据（从右下角开始之字形走）
  const totalBits = codewords.length * 8
  let bitIndex = 0
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5 // 跳过定时列
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j
        const upward = ((right + 1) & 2) === 0
        const y = upward ? size - 1 - vert : vert
        if (!isFunction[y][x] && bitIndex < totalBits) {
          modules[y][x] = ((codewords[bitIndex >>> 3] >>> (7 - (bitIndex & 7))) & 1) !== 0
          bitIndex++
        }
        // 剩余的 remainder bits 保持浅色
      }
    }
  }

  // 6. 选掩码
  const writeFormatBits = (mask: number) => {
    const data = (LEVEL_BITS[level] << 3) | mask
    let rem = data
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537)
    const bits = ((data << 10) | rem) ^ 0x5412
    const bit = (i: number) => ((bits >>> i) & 1) !== 0

    for (let i = 0; i <= 5; i++) set(8, i, bit(i))
    set(8, 7, bit(6))
    set(8, 8, bit(7))
    set(7, 8, bit(8))
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i))
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i))
    for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i))
    set(8, size - 8, true) // 固定深色模块
  }

  const applyMask = (mask: number) => {
    const fn = MASKS[mask]
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!isFunction[y][x] && fn(x, y)) modules[y][x] = !modules[y][x]
      }
    }
  }

  let bestMask = 0
  let minPenalty = Infinity
  for (let mask = 0; mask < 8; mask++) {
    applyMask(mask)
    writeFormatBits(mask)
    const penalty = computePenalty(modules, size)
    if (penalty < minPenalty) {
      minPenalty = penalty
      bestMask = mask
    }
    applyMask(mask) // 异或两次还原
  }
  applyMask(bestMask)
  writeFormatBits(bestMask)

  // 7. 补静区
  if (quietZone > 0) {
    const padded = createGrid(size + quietZone * 2, false)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) padded[y + quietZone][x + quietZone] = modules[y][x]
    }
    return {
      version,
      level,
      mode,
      mask: bestMask,
      size: size + quietZone * 2,
      moduleCount: size,
      modules: padded,
    }
  }

  return { version, level, mode, mask: bestMask, size, moduleCount: size, modules }
}

/* ------------------------------------------------------------------ *
 * 掩码罚分（规范的 4 条规则）
 * ------------------------------------------------------------------ */

function computePenalty(modules: boolean[][], size: number): number {
  let penalty = 0

  // 规则 1：同色连续 5 个以上
  const scanLine = (getter: (i: number) => boolean) => {
    let run = 1
    for (let i = 1; i < size; i++) {
      if (getter(i) === getter(i - 1)) {
        run++
      } else {
        if (run >= 5) penalty += 3 + (run - 5)
        run = 1
      }
    }
    if (run >= 5) penalty += 3 + (run - 5)
  }
  for (let y = 0; y < size; y++) scanLine((i) => modules[y][i])
  for (let x = 0; x < size; x++) scanLine((i) => modules[i][x])

  // 规则 2：2x2 同色方块
  for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size - 1; x++) {
      const v = modules[y][x]
      if (v === modules[y][x + 1] && v === modules[y + 1][x] && v === modules[y + 1][x + 1]) {
        penalty += 3
      }
    }
  }

  // 规则 3：类似定位图案的 1:1:3:1:1
  const patternA = [true, false, true, true, true, false, true, false, false, false, false]
  const patternB = [false, false, false, false, true, false, true, true, true, false, true]
  const matches = (line: boolean[], start: number, pattern: boolean[]) => {
    for (let i = 0; i < 11; i++) if (line[start + i] !== pattern[i]) return false
    return true
  }
  const pad = (line: boolean[]) => [...new Array<boolean>(4).fill(false), ...line, ...new Array<boolean>(4).fill(false)]
  const scanPattern = (line: boolean[]) => {
    const padded = pad(line)
    for (let i = 0; i + 11 <= padded.length; i++) {
      if (matches(padded, i, patternA)) penalty += 40
      if (matches(padded, i, patternB)) penalty += 40
    }
  }
  for (let y = 0; y < size; y++) scanPattern(modules[y])
  for (let x = 0; x < size; x++) scanPattern(modules.map((row) => row[x]))

  // 规则 4：深色占比偏离 50%
  let dark = 0
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (modules[y][x]) dark++
  const total = size * size
  penalty += Math.floor(Math.abs(dark * 20 - total * 10) / total) * 10

  return penalty
}
