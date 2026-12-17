/**
 * 条形码编码器（零依赖）。
 *
 * - CODE128：支持 A / B / C 三个子集，按内容自动选并自动切换
 * - CODE39：43 字符集，可选 mod-43 校验位
 * - EAN-13 / EAN-8 / UPC-A：商品码，少一位时自动补校验位
 * - ITF-14：交插二五码，物流箱码
 *
 * 输出统一为「模块位串」：'1' 表示深色条，'0' 表示空白。
 * 静区（quiet zone）不包含在内，由渲染层补。
 */
import { getCurrentLocale } from '../config-provider/context'
import { formatMessage } from '../../composables/use-locale'

/** 本模块用到的报错文案键 */
type MsgKey =
  | 'barcodeEncodeEmpty'
  | 'barcodeBadChar'
  | 'barcodeAsciiOnly'
  | 'barcodeCharList'
  | 'barcodeDigits'
  | 'barcodeChecksum'

/**
 * 报错文案：编码器是纯函数模块，拿不到 Vue 上下文，只能读当前全局语言。
 * 组件层展示的是自己的文案（locale.barcodeInvalid），这些 Error 只给开发者看。
 */
const msg = (key: MsgKey, params?: Record<string, string | number>): string =>
  formatMessage(getCurrentLocale()[key], params ?? {})

/* ------------------------------------------------------------------ *
 * CODE128
 * ------------------------------------------------------------------ */

/**
 * Code128 各值的条空宽度序列（每个数字是一段模块宽度，黑起黑止共 6 段）。
 * 下标即码值 0~106，其中 106 是终止符（7 段、总宽 13）。
 */
const CODE128_PATTERNS = [
  '212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213',
  '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132',
  '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211',
  '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313',
  '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331',
  '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111',
  '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214',
  '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111',
  '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141',
  '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141',
  '114131', '311141', '411131', '211412', '211214', '211232', '2331112',
] as const

/** 起始符 A / B / C */
const START_A = 103
const START_B = 104
const START_C = 105
/** 子集切换符 */
const CODE_C = 99
const CODE_B = 100
const CODE_A = 101
/** 终止符 */
const STOP = 106

export type Code128Set = 'A' | 'B' | 'C'

export interface Code128Result {
  /** 模块位串，'1' 为深色条 */
  bits: string
  /** 实际使用的起始子集 */
  startSet: Code128Set
  /** 校验位（0~102） */
  checksum: number
  /** 参与编码的码值序列（含起始符、切换符、校验位、终止符） */
  values: number[]
}

/** 宽度序列转成 '1101...' 位串 */
function patternToBits(pattern: string): string {
  let out = ''
  for (let i = 0; i < pattern.length; i++) {
    out += (i % 2 === 0 ? '1' : '0').repeat(Number(pattern[i]))
  }
  return out
}

const CODE128_BITS = CODE128_PATTERNS.map(patternToBits)

const SWITCH_CODE: Record<Code128Set, number> = { A: CODE_A, B: CODE_B, C: CODE_C }
const START_CODE: Record<Code128Set, number> = { A: START_A, B: START_B, C: START_C }

/** 从 i 开始连续数字的个数 */
function digitRun(text: string, i: number): number {
  let n = 0
  while (i + n < text.length && text[i + n] >= '0' && text[i + n] <= '9') n++
  return n
}

/**
 * 编码成 Code128。
 *
 * 子集选择策略（和主流实现一致）：
 * - 连续 4 位以上数字 → 切 C 子集（两位一码，最省）
 * - 剩余全是数字且为偶数个 → 用 C
 * - 含 ASCII 控制字符（< 32）→ 用 A
 * - 其余 → 用 B（可打印 ASCII）
 */
export function encodeCode128(text: string): Code128Result {
  if (!text) throw new Error(msg('barcodeEncodeEmpty'))

  const codes: number[] = []
  for (const ch of text) {
    const c = ch.charCodeAt(0)
    if (c < 0 || c > 126) {
      throw new Error(msg('barcodeAsciiOnly', { char: ch }))
    }
  }

  // 起始子集
  const total = text.length
  let startSet: Code128Set
  if (/^\d+$/.test(text) && total >= 2 && total % 2 === 0) {
    startSet = 'C'
  } else if (digitRun(text, 0) >= 4) {
    startSet = 'C'
  } else if ([...text].some((ch) => ch.charCodeAt(0) < 32)) {
    startSet = 'A'
  } else {
    startSet = 'B'
  }

  const values: number[] = [START_CODE[startSet]]
  let set: Code128Set = startSet
  let i = 0

  while (i < total) {
    const code = text.charCodeAt(i)
    const run = digitRun(text, i)
    const rest = total - i

    // 本位置最适合的子集：
    // - 连续 4 位以上数字切 C 才真能省码
    // - 已经在 C 集、且剩余全是偶数个数字时继续留在 C（否则末尾会多一次来回切换）
    let target: Code128Set
    if (run >= 4 || (set === 'C' && run === rest && run % 2 === 0)) target = 'C'
    else if (code < 32) target = 'A'
    else target = 'B'

    if (target !== set) {
      values.push(SWITCH_CODE[target])
      set = target
    }

    if (set === 'C') {
      if (rest >= 2) {
        values.push(Number(text.slice(i, i + 2)))
        i += 2
      } else {
        // 只剩一位数字，切回 B 收尾
        values.push(CODE_B)
        set = 'B'
      }
      continue
    }

    if (set === 'A') {
      // A 集：0~31 → 64~95，32~95 → 0~63
      values.push(code < 32 ? code + 64 : code - 32)
    } else {
      values.push(code - 32)
    }
    i++
  }

  // 校验位 = 起始符 + Σ(位序 × 码值)，位序从 1 开始
  let sum = values[0]
  for (let k = 1; k < values.length; k++) sum += k * values[k]
  const checksum = sum % 103
  values.push(checksum, STOP)

  let bits = ''
  for (const v of values) bits += CODE128_BITS[v]

  return { bits, startSet, checksum, values }
}

/* ------------------------------------------------------------------ *
 * EAN-13
 * ------------------------------------------------------------------ */

/** L 码表（左侧奇数位） */
const EAN_L = [
  '0001101', '0011001', '0010011', '0111101', '0100011',
  '0110001', '0101111', '0111011', '0110111', '0001011',
] as const

/** R 码 = L 码逐位取反 */
const EAN_R = EAN_L.map((code) => [...code].map((b) => (b === '1' ? '0' : '1')).join(''))

/** G 码 = L 码取反后反转 */
const EAN_G = EAN_L.map((code) =>
  [...code]
    .reverse()
    .map((b) => (b === '1' ? '0' : '1'))
    .join(''),
)

/** 首位数字决定左侧 6 位的 L / G 组合 */
const EAN_PARITY = [
  'LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG',
  'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL',
] as const

/** EAN-13 校验位：奇数位权重 1、偶数位权重 3，补到 10 的倍数 */
export function ean13Checksum(digits12: string): number {
  let sum = 0
  for (let i = 0; i < 12; i++) {
    sum += Number(digits12[i]) * (i % 2 === 0 ? 1 : 3)
  }
  return (10 - (sum % 10)) % 10
}

export interface Ean13Result {
  bits: string
  /** 补全校验位后的 13 位码 */
  code: string
}

/**
 * 编码成 EAN-13。传入 12 位会自动补校验位；传 13 位会校验最后一位。
 */
export function encodeEAN13(text: string): Ean13Result {
  const raw = text.replace(/[\s-]/g, '')
  if (!/^\d{12,13}$/.test(raw)) {
    throw new Error(msg('barcodeDigits', { sym: 'EAN-13', range: '12/13' }))
  }

  const body = raw.slice(0, 12)
  const check = ean13Checksum(body)
  if (raw.length === 13 && Number(raw[12]) !== check) {
    throw new Error(msg('barcodeChecksum', { sym: 'EAN-13', check, actual: raw[12] }))
  }
  const code = body + check

  const parity = EAN_PARITY[Number(code[0])]
  let bits = '101' // 起始符
  for (let i = 0; i < 6; i++) {
    const d = Number(code[i + 1])
    bits += parity[i] === 'L' ? EAN_L[d] : EAN_G[d]
  }
  bits += '01010' // 中间分隔符
  for (let i = 0; i < 6; i++) {
    bits += EAN_R[Number(code[i + 7])]
  }
  bits += '101' // 终止符

  return { bits, code }
}

/* ------------------------------------------------------------------ *
 * EAN-8 / UPC-A
 * ------------------------------------------------------------------ */

/**
 * 统一的 mod-10 校验位：数据位从右数第 1 位权重 3，向左交替 1 / 3。
 * EAN-13 / EAN-8 / UPC-A / ITF-14 全部适用。
 */
export function mod10Checksum(body: string): number {
  let sum = 0
  const n = body.length
  for (let i = 0; i < n; i++) {
    const fromRight = n - 1 - i
    sum += Number(body[i]) * (fromRight % 2 === 0 ? 3 : 1)
  }
  return (10 - (sum % 10)) % 10
}

export interface Ean8Result {
  bits: string
  /** 补齐校验位后的 8 位码 */
  code: string
}

/** 编码成 EAN-8。7 位自动补校验位，8 位会校验最后一位。 */
export function encodeEAN8(text: string): Ean8Result {
  const raw = text.replace(/[\s-]/g, '')
  if (!/^\d{7,8}$/.test(raw)) throw new Error(msg('barcodeDigits', { sym: 'EAN-8', range: '7/8' }))

  const body = raw.slice(0, 7)
  const check = mod10Checksum(body)
  if (raw.length === 8 && Number(raw[7]) !== check) {
    throw new Error(msg('barcodeChecksum', { sym: 'EAN-8', check, actual: raw[7] }))
  }
  const code = body + check

  let bits = '101' // 起始符
  for (let i = 0; i < 4; i++) bits += EAN_L[Number(code[i])]
  bits += '01010' // 中间分隔符
  for (let i = 0; i < 4; i++) bits += EAN_R[Number(code[i + 4])]
  bits += '101' // 终止符

  return { bits, code }
}

export interface UpcAResult {
  bits: string
  /** 补齐校验位后的 12 位码 */
  code: string
}

/** 编码成 UPC-A。11 位自动补校验位，12 位会校验最后一位。 */
export function encodeUPCA(text: string): UpcAResult {
  const raw = text.replace(/[\s-]/g, '')
  if (!/^\d{11,12}$/.test(raw)) throw new Error(msg('barcodeDigits', { sym: 'UPC-A', range: '11/12' }))

  const body = raw.slice(0, 11)
  const check = mod10Checksum(body)
  if (raw.length === 12 && Number(raw[11]) !== check) {
    throw new Error(msg('barcodeChecksum', { sym: 'UPC-A', check, actual: raw[11] }))
  }
  const code = body + check

  let bits = '101'
  for (let i = 0; i < 6; i++) bits += EAN_L[Number(code[i])]
  bits += '01010'
  for (let i = 0; i < 6; i++) bits += EAN_R[Number(code[i + 6])]
  bits += '101'

  return { bits, code }
}

/* ------------------------------------------------------------------ *
 * CODE39
 * ------------------------------------------------------------------ */

/** Code39 支持的 43 个字符，下标即 mod-43 校验值 */
const CODE39_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%'

/** 每个字符 9 段宽度模式（1 窄 2 宽，条空交替，条起条止） */
const CODE39_PATTERNS = [
  '111221211', '211211112', '112211112', '212211111', '111221112',
  '211221111', '112221111', '111211212', '211211211', '112211211',
  '211112112', '112112112', '212112111', '111122112', '211122111',
  '112122111', '111112212', '211112211', '112112211', '111122211',
  '211111122', '112111122', '212111121', '111121122', '211121121',
  '112121121', '111111222', '211111221', '112111221', '111121221',
  '221111112', '122111112', '222111111', '121121112', '221121111',
  '122121111', '121111212', '221111211', '122111211', '121212111',
  '121211121', '121112121', '111212121',
]

/** 起始 / 终止符 `*` */
const CODE39_START = '121121211'

export interface Code39Result {
  bits: string
  /** 实际编码的字符（已转大写，含校验位） */
  code: string
  /** mod-43 校验字符，未启用时为空串 */
  checkChar: string
}

/** Code39 的 mod-43 校验字符 */
export function code39Checksum(text: string): string {
  let sum = 0
  for (const ch of text.toUpperCase()) {
    const idx = CODE39_CHARS.indexOf(ch)
    if (idx < 0) throw new Error(msg('barcodeBadChar', { sym: 'CODE39', char: ch }))
    sum += idx
  }
  return CODE39_CHARS[sum % 43]
}

/**
 * 编码成 Code39。小写会自动转大写。
 *
 * @param options.checksum 是否追加 mod-43 校验字符（默认不加，和多数扫码枪一致）
 * @param options.wide 宽段宽度（模块数），默认 2
 */
export function encodeCode39(
  text: string,
  options: { checksum?: boolean; wide?: number } = {},
): Code39Result {
  if (!text) throw new Error(msg('barcodeEncodeEmpty'))
  const wide = options.wide ?? 2
  const body = text.toUpperCase()
  for (const ch of body) {
    if (!CODE39_CHARS.includes(ch)) {
      throw new Error(msg('barcodeCharList', { sym: 'CODE39', char: ch, chars: CODE39_CHARS }))
    }
  }
  const checkChar = options.checksum ? code39Checksum(body) : ''
  const payload = body + checkChar

  let bits = ''
  const emit = (pattern: string) => {
    for (let i = 0; i < pattern.length; i++) {
      const w = pattern[i] === '2' ? wide : 1
      bits += (i % 2 === 0 ? '1' : '0').repeat(w)
    }
  }

  emit(CODE39_START)
  for (const ch of payload) {
    bits += '0' // 字符间窄空
    emit(CODE39_PATTERNS[CODE39_CHARS.indexOf(ch)])
  }
  bits += '0'
  emit(CODE39_START)

  return { bits, code: payload, checkChar }
}

/* ------------------------------------------------------------------ *
 * ITF-14（交插二五码）
 * ------------------------------------------------------------------ */

/** 每个数字 5 元素宽度模式，1 为宽 */
const ITF_PATTERNS = [
  '00110', '10001', '01001', '11000', '00101',
  '10100', '01100', '00011', '10010', '01010',
]

export interface Itf14Result {
  bits: string
  /** 补齐校验位后的 14 位码 */
  code: string
}

/**
 * 编码成 ITF-14（物流箱码）。13 位自动补校验位，14 位会校验最后一位。
 *
 * @param options.wide 宽段宽度（模块数），默认 3
 */
export function encodeITF14(text: string, options: { wide?: number } = {}): Itf14Result {
  const wide = options.wide ?? 3
  const raw = text.replace(/[\s-]/g, '')
  if (!/^\d{13,14}$/.test(raw)) throw new Error(msg('barcodeDigits', { sym: 'ITF-14', range: '13/14' }))

  const body = raw.slice(0, 13)
  const check = mod10Checksum(body)
  if (raw.length === 14 && Number(raw[13]) !== check) {
    throw new Error(msg('barcodeChecksum', { sym: 'ITF-14', check, actual: raw[13] }))
  }
  const code = body + check

  let bits = '1010' // 起始：窄条 窄空 窄条 窄空
  for (let i = 0; i < code.length; i += 2) {
    const bars = ITF_PATTERNS[Number(code[i])]
    const spaces = ITF_PATTERNS[Number(code[i + 1])]
    for (let k = 0; k < 5; k++) {
      bits += '1'.repeat(bars[k] === '1' ? wide : 1)
      bits += '0'.repeat(spaces[k] === '1' ? wide : 1)
    }
  }
  bits += `${'1'.repeat(wide)}01` // 终止：宽条 窄空 窄条

  return { bits, code }
}

/* ------------------------------------------------------------------ *
 * 统一入口
 * ------------------------------------------------------------------ */

export type BarcodeFormat = 'CODE128' | 'CODE39' | 'EAN13' | 'EAN8' | 'UPCA' | 'ITF14'

/** 文字分段：按模块坐标摆放（允许负数，表示落在左侧静区内） */
export interface TextGroup {
  text: string
  start: number
  end: number
}

export interface BarcodeResult {
  /** 模块位串 */
  bits: string
  /** 规范化后的内容（商品码会补全校验位） */
  code: string
  /** 保护条（guard bar）的模块区间 [start, end)，渲染时加长 */
  guards?: Array<[number, number]>
  /** 文字分段，缺省表示整段居中 */
  textGroups?: TextGroup[]
  /** 规范建议的静区宽度（模块数） */
  quietZone?: number
}

/** 按格式编码，失败抛 Error */
export function encodeBarcode(value: string, format: BarcodeFormat = 'CODE128'): BarcodeResult {
  switch (format) {
    case 'EAN13': {
      const { bits, code } = encodeEAN13(value)
      return { bits, code, guards: [[0, 3], [45, 50], [92, 95]], textGroups: ean13Text(code), quietZone: 9 }
    }
    case 'EAN8': {
      const { bits, code } = encodeEAN8(value)
      return { bits, code, guards: [[0, 3], [31, 36], [64, 67]], textGroups: ean8Text(code), quietZone: 7 }
    }
    case 'UPCA': {
      const { bits, code } = encodeUPCA(value)
      return { bits, code, guards: [[0, 3], [45, 50], [92, 95]], textGroups: upcaText(code), quietZone: 9 }
    }
    case 'ITF14': {
      const { bits, code } = encodeITF14(value)
      const len = bits.length
      return { bits, code, guards: [[0, 4], [len - 3, len]], quietZone: 10 }
    }
    case 'CODE39': {
      const { bits, code } = encodeCode39(value)
      return { bits, code, quietZone: 10 }
    }
    default:
      return { bits: encodeCode128(value).bits, code: value, quietZone: 10 }
  }
}

/** EAN-13 文字：首位在左静区、左右各 6 位对齐条、末位在右静区 */
function ean13Text(code: string): TextGroup[] {
  const groups: TextGroup[] = [{ text: code[0], start: -3, end: 0 }]
  for (let i = 0; i < 6; i++) groups.push({ text: code[i + 1], start: 3 + i * 7, end: 10 + i * 7 })
  for (let i = 0; i < 6; i++) groups.push({ text: code[i + 7], start: 50 + i * 7, end: 57 + i * 7 })
  groups.push({ text: code[12], start: 95, end: 98 })
  return groups
}

/** EAN-8 文字：左右各 4 位 */
function ean8Text(code: string): TextGroup[] {
  const groups: TextGroup[] = []
  for (let i = 0; i < 4; i++) groups.push({ text: code[i], start: 3 + i * 7, end: 10 + i * 7 })
  for (let i = 0; i < 4; i++) groups.push({ text: code[i + 4], start: 36 + i * 7, end: 43 + i * 7 })
  return groups
}

/** UPC-A 文字：首位在左静区、中间各 5 位、末位在右静区 */
function upcaText(code: string): TextGroup[] {
  const groups: TextGroup[] = [{ text: code[0], start: -3, end: 0 }]
  for (let i = 1; i <= 5; i++) groups.push({ text: code[i], start: 3 + i * 7, end: 10 + i * 7 })
  for (let i = 6; i <= 10; i++) groups.push({ text: code[i], start: 50 + (i - 6) * 7, end: 57 + (i - 6) * 7 })
  groups.push({ text: code[11], start: 95, end: 98 })
  return groups
}

/** 供单元测试 / 校验脚本使用的内部表 */
export const __tables = {
  CODE128_PATTERNS,
  CODE39_CHARS,
  CODE39_PATTERNS,
  CODE39_START,
  ITF_PATTERNS,
  EAN_L,
  EAN_R,
  EAN_G,
  EAN_PARITY,
}
