/**
 * 「此刻的山上」—— 天气 + 时间
 *
 * 数据源：https://wttr.in （免费、无需 key、返回 Access-Control-Allow-Origin: *）
 * 时间：本地时钟，永远可用。
 *
 * 设计原则：天气是「渐进增强」。
 * 回忆页原本强调离线也能看（插图全是 SVG 现画），所以：
 *   - 时间系统不依赖网络，始终工作
 *   - 天气拿不到就降级显示，不影响页面其余部分
 *   - 结果缓存 10 分钟（服务端也是 Cache-Control: max-age=600）
 */

/* ---------------- 类型 ---------------- */

/** 归并后的天气类别，决定粒子动效与天色 */
export type WeatherKind =
  | 'clear'
  | 'partly'
  | 'cloudy'
  | 'overcast'
  | 'rain'
  | 'shower'
  | 'snow'
  | 'fog'
  | 'thunder'

export interface WeatherNow {
  /** 摄氏温度 */
  temp: number
  /** 体感温度 */
  feels: number
  humidity: number
  windKmph: number
  windDir: string
  /** 云量 0~100 */
  cloud: number
  /** 能见度 km */
  visibility: number
  uv: number
  /** 降水量 mm */
  precip: number
  /** 中文描述 */
  desc: string
  /** 原始英文描述 */
  raw: string
  code: string
  kind: WeatherKind
  /** 观测时间，如 07:49 AM */
  observedAt: string
}

export interface WeatherDay {
  date: string
  max: number
  min: number
  sunrise: string
  sunset: string
  moonPhase: string
  moonIllum: number
  kind: WeatherKind
  desc: string
  chanceOfRain: number
}

export interface WeatherData {
  now: WeatherNow
  days: WeatherDay[]
  area: string
  region: string
  /** 拉到数据的时间戳 */
  fetchedAt: number
}

export type WeatherStatus = 'idle' | 'loading' | 'ready' | 'error'

/* ---------------- WWO 天气代码 → 类别 + 中文 ---------------- */

const WWO: Record<string, [WeatherKind, string]> = {
  '113': ['clear', '晴'],
  '116': ['partly', '多云'],
  '119': ['cloudy', '多云转阴'],
  '122': ['overcast', '阴'],
  '143': ['fog', '薄雾'],
  // wttr.in 在标准 WWO 之外多给的几个码，不补就会掉进「兜底」文案
  '149': ['fog', '烟霾'],
  '248': ['fog', '雾'],
  '176': ['shower', '零星阵雨'],
  '179': ['snow', '零星阵雪'],
  '182': ['snow', '雨夹雪'],
  '185': ['rain', '冻毛毛雨'],
  '200': ['thunder', '雷阵雨'],
  '227': ['snow', '风吹雪'],
  '230': ['snow', '暴风雪'],
  '260': ['fog', '冻雾'],
  '263': ['rain', '零星毛毛雨'],
  '266': ['rain', '毛毛雨'],
  '281': ['rain', '冻毛毛雨'],
  '284': ['rain', '强冻毛毛雨'],
  '293': ['rain', '零星小雨'],
  '296': ['rain', '小雨'],
  '299': ['rain', '间歇中雨'],
  '302': ['rain', '中雨'],
  '305': ['rain', '间歇大雨'],
  '308': ['rain', '大雨'],
  '311': ['rain', '小冻雨'],
  '314': ['rain', '冻雨'],
  '317': ['snow', '小雨夹雪'],
  '320': ['snow', '雨夹雪'],
  '323': ['snow', '零星小雪'],
  '326': ['snow', '小雪'],
  '329': ['snow', '零星中雪'],
  '332': ['snow', '中雪'],
  '335': ['snow', '零星大雪'],
  '338': ['snow', '大雪'],
  '350': ['snow', '冰粒'],
  '353': ['shower', '小阵雨'],
  '356': ['shower', '阵雨'],
  '359': ['shower', '暴雨'],
  '362': ['snow', '小阵雨夹雪'],
  '365': ['snow', '阵雨夹雪'],
  '368': ['snow', '小阵雪'],
  '371': ['snow', '阵雪'],
  '374': ['snow', '小冰粒'],
  '377': ['snow', '冰粒'],
  '386': ['thunder', '雷阵雨'],
  '389': ['thunder', '强雷阵雨'],
  '392': ['thunder', '雷阵雪'],
  '395': ['thunder', '强雷阵雪'],
}

/** 代码和描述都认不出来时的兜底文案；界面上据此决定要不要附原始描述 */
export const FALLBACK_DESC = '天气未报'

const UNKNOWN: [WeatherKind, string] = ['cloudy', FALLBACK_DESC]

/**
 * 描述文本 → 类别。代码没收录时按英文描述兜底。
 *
 * 顺序有讲究：
 *   - "Patchy light rain with thunder" 该算雷雨，所以先认雷
 *   - "Freezing fog" 该算雾而不是雪，所以雾霾排在雪前面
 *   - "Smoky haze" / "Blowing dust" 这类归到雾霾，视觉上用低对比天色
 */
const DESC_RULES: { re: RegExp; hit: [WeatherKind, string] }[] = [
  { re: /thunder|lightning/i, hit: ['thunder', '雷雨'] },
  { re: /fog|mist|haze|smoke|smog|dust|sand/i, hit: ['fog', '雾霾'] },
  { re: /snow|sleet|blizzard|ice pellet/i, hit: ['snow', '雪'] },
  { re: /rain|drizzle|shower|torrential/i, hit: ['rain', '雨'] },
  { re: /overcast/i, hit: ['overcast', '阴'] },
  { re: /cloud/i, hit: ['cloudy', '多云'] },
  { re: /sun|clear/i, hit: ['clear', '晴'] },
]

function decode(code: string | number | undefined, fallbackText?: string) {
  const key = String(code ?? '').trim()
  const hit = WWO[key]
  if (hit) return hit

  const t = (fallbackText ?? '').trim()
  for (const rule of DESC_RULES) if (rule.re.test(t)) return rule.hit

  return UNKNOWN
}

/* ---------------- 拉数据 ---------------- */

/** wttr.in 返回的原始结构（只声明用到的字段） */
interface WttrRaw {
  current_condition?: {
    temp_C?: string
    FeelsLikeC?: string
    humidity?: string
    weatherCode?: string
    weatherDesc?: { value?: string }[]
    winddir16Point?: string
    windspeedKmph?: string
    cloudcover?: string
    visibility?: string
    uvIndex?: string
    precipMM?: string
    observation_time?: string
  }[]
  nearest_area?: {
    areaName?: { value?: string }[]
    region?: { value?: string }[]
  }[]
  weather?: {
    date?: string
    maxtempC?: string
    mintempC?: string
    astronomy?: { sunrise?: string; sunset?: string; moon_phase?: string; moon_illumination?: string }[]
    hourly?: {
      chanceofrain?: string
      weatherCode?: string
      weatherDesc?: { value?: string }[]
    }[]
  }[]
}

const num = (v: unknown, fallback = 0): number => {
  const n = Number.parseFloat(String(v ?? ''))
  return Number.isFinite(n) ? n : fallback
}

function pickArea(raw: WttrRaw): { area: string; region: string } {
  const area = raw.nearest_area?.[0]
  return {
    area: area?.areaName?.[0]?.value ?? '半岭村',
    region: area?.region?.[0]?.value ?? '',
  }
}

export function parseWttr(raw: WttrRaw): WeatherData | null {
  const cur = raw.current_condition?.[0]
  if (!cur) return null

  const rawDesc = cur.weatherDesc?.[0]?.value?.trim() ?? ''
  const [kind, desc] = decode(cur.weatherCode, rawDesc)

  const now: WeatherNow = {
    temp: Math.round(num(cur.temp_C)),
    feels: Math.round(num(cur.FeelsLikeC, num(cur.temp_C))),
    humidity: Math.round(num(cur.humidity)),
    windKmph: Math.round(num(cur.windspeedKmph)),
    windDir: cur.winddir16Point ?? '',
    cloud: Math.round(num(cur.cloudcover)),
    visibility: Math.round(num(cur.visibility)),
    uv: Math.round(num(cur.uvIndex)),
    precip: num(cur.precipMM),
    desc,
    raw: rawDesc,
    code: String(cur.weatherCode ?? ''),
    kind,
    observedAt: cur.observation_time ?? '',
  }

  const days: WeatherDay[] = (raw.weather ?? []).map((d) => {
    // 取正午那一段作为当天的代表天气，比第一段（凌晨）更贴近观感
    const hourly = d.hourly ?? []
    const noon = hourly[Math.min(4, Math.max(0, hourly.length - 1))] ?? hourly[0]
    const dDesc = noon?.weatherDesc?.[0]?.value?.trim() ?? ''
    const [dKind, dZh] = decode(noon?.weatherCode, dDesc)
    const astro = d.astronomy?.[0]
    return {
      date: d.date ?? '',
      max: Math.round(num(d.maxtempC)),
      min: Math.round(num(d.mintempC)),
      sunrise: astro?.sunrise ?? '',
      sunset: astro?.sunset ?? '',
      moonPhase: astro?.moon_phase ?? '',
      moonIllum: Math.round(num(astro?.moon_illumination)),
      kind: dKind,
      desc: dZh,
      chanceOfRain: Math.round(num(noon?.chanceofrain)),
    }
  })

  const { area, region } = pickArea(raw)

  return { now, days, area, region, fetchedAt: Date.now() }
}

/* ---------------- 城市 ---------------- */

/** IP 定位拿不到天气时用它 */
export const DEFAULT_CITY = 'Chongqing'

export interface CityOption {
  /** 传给 wttr.in 的查询名 */
  en: string
  /** 显示名 */
  zh: string
  /** 搜索用的拼音 / 缩写 */
  py: string
}

/** 城市网格里展示的城市 */
export const CITIES: CityOption[] = [
  { en: 'Chongqing', zh: '重庆', py: 'chongqing cq' },
  { en: 'Beijing', zh: '北京', py: 'beijing bj' },
  { en: 'Shanghai', zh: '上海', py: 'shanghai sh' },
  { en: 'Tianjin', zh: '天津', py: 'tianjin tj' },
  { en: 'Guangzhou', zh: '广州', py: 'guangzhou gz' },
  { en: 'Shenzhen', zh: '深圳', py: 'shenzhen sz' },
  { en: 'Chengdu', zh: '成都', py: 'chengdu cd' },
  { en: 'Hangzhou', zh: '杭州', py: 'hangzhou hz' },
  { en: 'Nanjing', zh: '南京', py: 'nanjing nj' },
  { en: 'Wuhan', zh: '武汉', py: 'wuhan wh' },
  { en: "Xi'an", zh: '西安', py: 'xian xa' },
  { en: 'Changsha', zh: '长沙', py: 'changsha cs' },
  { en: 'Zhengzhou', zh: '郑州', py: 'zhengzhou zz' },
  { en: 'Suzhou', zh: '苏州', py: 'suzhou sz' },
  { en: 'Qingdao', zh: '青岛', py: 'qingdao qd' },
  { en: 'Xiamen', zh: '厦门', py: 'xiamen xm' },
  { en: 'Fuzhou', zh: '福州', py: 'fuzhou fz' },
  { en: 'Kunming', zh: '昆明', py: 'kunming km' },
  { en: 'Guiyang', zh: '贵阳', py: 'guiyang gy' },
  { en: 'Nanning', zh: '南宁', py: 'nanning nn' },
  { en: 'Haikou', zh: '海口', py: 'haikou hk' },
  { en: 'Sanya', zh: '三亚', py: 'sanya sy' },
  { en: 'Lanzhou', zh: '兰州', py: 'lanzhou lz' },
  { en: 'Xining', zh: '西宁', py: 'xining xn' },
  { en: 'Yinchuan', zh: '银川', py: 'yinchuan yc' },
  { en: 'Urumqi', zh: '乌鲁木齐', py: 'urumqi wlmq' },
  { en: 'Lhasa', zh: '拉萨', py: 'lhasa ls' },
  { en: 'Hohhot', zh: '呼和浩特', py: 'hohhot hhht' },
  { en: 'Harbin', zh: '哈尔滨', py: 'harbin haerbin heb' },
  { en: 'Changchun', zh: '长春', py: 'changchun cc' },
  { en: 'Shenyang', zh: '沈阳', py: 'shenyang sy' },
  { en: 'Dalian', zh: '大连', py: 'dalian dl' },
  { en: 'Shijiazhuang', zh: '石家庄', py: 'shijiazhuang sjz' },
  { en: 'Taiyuan', zh: '太原', py: 'taiyuan ty' },
  { en: 'Hefei', zh: '合肥', py: 'hefei hf' },
  { en: 'Nanchang', zh: '南昌', py: 'nanchang nc' },
  { en: 'Jinan', zh: '济南', py: 'jinan jn' },
  { en: 'Hong Kong', zh: '香港', py: 'xianggang hongkong xg' },
  { en: 'Macau', zh: '澳门', py: 'aomen macau am' },
  { en: 'Taipei', zh: '台北', py: 'taibei taibei tb' },
]

/** 把 wttr.in 返回的 areaName 转成中文显示名；没收录就原样返回 */
export function cityLabel(name: string | undefined): string {
  const n = (name ?? '').trim()
  if (!n) return ''
  const hit = CITIES.find((c) => c.en.toLowerCase() === n.toLowerCase() || c.zh === n)
  return hit?.zh ?? n
}

/* ---------------- 缓存 ---------------- */

const CACHE_KEY = 'cgx-memorial-weather-v2'
const CITY_KEY = 'cgx-memorial-city-v1'
const CACHE_TTL = 10 * 60 * 1000

interface CacheBox {
  key: string
  data: WeatherData
}

/** 读某个城市的缓存；过期或城市不匹配返回 null */
export function readCache(key: string): WeatherData | null {
  try {
    const text = localStorage.getItem(CACHE_KEY)
    if (!text) return null
    const box = JSON.parse(text) as CacheBox
    if (!box?.data?.now) return null
    if (box.key !== key) return null
    if (Date.now() - (box.data.fetchedAt ?? 0) > CACHE_TTL) return null
    return box.data
  } catch {
    return null
  }
}

function writeCache(key: string, data: WeatherData) {
  try {
    const box: CacheBox = { key, data }
    localStorage.setItem(CACHE_KEY, JSON.stringify(box))
  } catch {
    /* 隐私模式 / 配额满，忽略 */
  }
}

/** 记住用户手动选的城市 */
export function readSavedCity(): string | null {
  try {
    return localStorage.getItem(CITY_KEY)
  } catch {
    return null
  }
}

export function saveCity(city: string) {
  try {
    localStorage.setItem(CITY_KEY, city)
  } catch {
    /* 同上 */
  }
}

/* ---------------- 拉数据 ---------------- */

/**
 * 拉天气。
 * @param city 城市名；传空字符串表示让 wttr.in 按请求方 IP 自动定位
 * 失败抛错，由调用方决定怎么降级。
 */
export async function fetchWeather(city?: string, timeoutMs = 8000): Promise<WeatherData> {
  const query = (city ?? '').trim()
  const url = query
    ? `https://wttr.in/${encodeURIComponent(query)}?format=j1`
    : 'https://wttr.in/?format=j1'

  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), timeoutMs)
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    // 服务端 Content-Type 是 text/plain，直接 res.json() 在某些浏览器会挑类型，先取文本
    const text = await res.text()
    const parsed = parseWttr(JSON.parse(text) as WttrRaw)
    if (!parsed) throw new Error('返回数据里没有当前天气')
    writeCache(query || parsed.area || DEFAULT_CITY, parsed)
    return parsed
  } finally {
    clearTimeout(timer)
  }
}

/**
 * 按 IP 定位。wttr.in 收到不带城市的请求时会自己做 IP 归属地查询。
 * 拿不到有效地区名就返回 null，由调用方降级到 DEFAULT_CITY。
 */
export async function resolveByIp(
  timeoutMs = 5000,
): Promise<{ city: string; data: WeatherData } | null> {
  try {
    const data = await fetchWeather('', timeoutMs)
    const name = (data.area ?? '').trim()
    if (!name) return null
    return { city: name, data }
  } catch {
    return null
  }
}

/* ---------------- 时间 ---------------- */

const SHICHEN = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']
const SHICHEN_RANGE = [
  '二十三点到一点',
  '一点到三点',
  '三点到五点',
  '五点到七点',
  '七点到九点',
  '九点到十一点',
  '十一点到十三点',
  '十三点到十五点',
  '十五点到十七点',
  '十七点到十九点',
  '十九点到二十一点',
  '二十一点到二十三点',
]
const WEEK = ['日', '一', '二', '三', '四', '五', '六']
const MONTH_CN = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二']

const pad = (n: number) => String(n).padStart(2, '0')

/** 时辰：子时 23~1，丑时 1~3 …… */
export function shichenOf(date: Date): { name: string; range: string } {
  const h = date.getHours()
  const idx = Math.floor(((h + 1) % 24) / 2)
  return { name: `${SHICHEN[idx]}时`, range: SHICHEN_RANGE[idx] }
}

/** 「十二月八日 星期一」 */
export function dateLabel(date: Date): string {
  return `${MONTH_CN[date.getMonth()]}月${date.getDate()}日 星期${WEEK[date.getDay()]}`
}

/** 解析 "06:43 AM" → 当天第几分钟 */
export function parseClock(text: string | undefined): number | null {
  if (!text) return null
  const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i.exec(text.trim())
  if (!m) return null
  let h = Number(m[1])
  const min = Number(m[2])
  const ap = (m[3] ?? '').toUpperCase()
  if (ap === 'PM' && h !== 12) h += 12
  if (ap === 'AM' && h === 12) h = 0
  if (h > 23 || min > 59) return null
  return h * 60 + min
}

/* ---------------- 天光 ---------------- */

export type SkyPhase = 'night' | 'dawn' | 'morning' | 'noon' | 'afternoon' | 'dusk'

export interface SkyState {
  phase: SkyPhase
  /** 「夜深」「天将亮」「清晨」「晌午」「午后」「黄昏」 */
  label: string
  /** 天色上沿 */
  skyTop: string
  /** 天色下沿 */
  skyBottom: string
  /** 光强 0~1，决定画面明暗与阴影浓度 */
  light: number
  /** 日照进度 0~1（日出→日落），夜间夹在 0 或 1 */
  sunProgress: number
  isDay: boolean
  /** 日出 / 日落，解析不出时给近似值 */
  sunUpMin: number
  sunDownMin: number
}

/** 天色关键帧：按一天进度取色，再按天气压暗 / 去饱和 */
const SKY_STOPS: { at: number; top: string; bottom: string }[] = [
  { at: 0, top: '#0d1120', bottom: '#1b2136' },
  { at: 0.2, top: '#1c2038', bottom: '#3d3550' },
  { at: 0.25, top: '#3b3455', bottom: '#8a5f68' },
  { at: 0.29, top: '#6b5570', bottom: '#d99a72' },
  { at: 0.34, top: '#8ea3b8', bottom: '#e9d3b2' },
  { at: 0.45, top: '#9dbcd4', bottom: '#f2e6cd' },
  { at: 0.55, top: '#9ab9d2', bottom: '#f4e8d0' },
  { at: 0.68, top: '#93a6bd', bottom: '#f0dcc0' },
  { at: 0.75, top: '#7d6f8a', bottom: '#e2a97a' },
  { at: 0.8, top: '#4b3f5e', bottom: '#a56d68' },
  { at: 0.86, top: '#282941', bottom: '#4d3a4c' },
  { at: 1, top: '#0d1120', bottom: '#1b2136' },
]

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  const n = Number.parseInt(full, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

const toHex = (n: number) => Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, '0')

function mixHex(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a)
  const [r2, g2, b2] = hexToRgb(b)
  const k = Math.min(1, Math.max(0, t))
  return `#${toHex(r1 + (r2 - r1) * k)}${toHex(g1 + (g2 - g1) * k)}${toHex(b1 + (b2 - b1) * k)}`
}

/** 把颜色往灰里拉，阴雨天用 */
function desaturate(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex)
  const gray = r * 0.299 + g * 0.587 + b * 0.114
  return `#${toHex(r + (gray - r) * amount)}${toHex(g + (gray - g) * amount)}${toHex(b + (gray - b) * amount)}`
}

/** 整体调亮 / 调暗，k > 1 提亮，< 1 压暗 */
function shade(hex: string, k: number): string {
  const [r, g, b] = hexToRgb(hex)
  return `#${toHex(r * k)}${toHex(g * k)}${toHex(b * k)}`
}

/** 按一天进度插值出天色 */
function skyAt(progress: number): { top: string; bottom: string } {
  const p = Math.min(1, Math.max(0, progress))
  for (let i = 0; i < SKY_STOPS.length - 1; i++) {
    const a = SKY_STOPS[i]
    const b = SKY_STOPS[i + 1]
    if (p >= a.at && p <= b.at) {
      const t = (p - a.at) / (b.at - a.at || 1)
      return { top: mixHex(a.top, b.top, t), bottom: mixHex(a.bottom, b.bottom, t) }
    }
  }
  const last = SKY_STOPS[SKY_STOPS.length - 1]
  return { top: last.top, bottom: last.bottom }
}

/** 天气对天色的影响：阴雨压暗去饱和，雾提亮低对比，雪偏冷 */
function weatherTint(sky: { top: string; bottom: string }, kind: WeatherKind) {
  switch (kind) {
    case 'clear':
      return sky
    case 'partly':
      return { top: shade(sky.top, 0.94), bottom: shade(sky.bottom, 0.97) }
    case 'cloudy':
      return { top: desaturate(shade(sky.top, 0.86), 0.25), bottom: desaturate(shade(sky.bottom, 0.9), 0.25) }
    case 'overcast':
      return { top: desaturate(shade(sky.top, 0.72), 0.45), bottom: desaturate(shade(sky.bottom, 0.78), 0.45) }
    case 'rain':
    case 'shower':
      return { top: desaturate(shade(sky.top, 0.66), 0.5), bottom: desaturate(shade(sky.bottom, 0.74), 0.5) }
    case 'thunder':
      return { top: desaturate(shade(sky.top, 0.52), 0.55), bottom: desaturate(shade(sky.bottom, 0.62), 0.55) }
    case 'snow':
      return { top: desaturate(shade(sky.top, 1.06), 0.3), bottom: shade(sky.bottom, 1.08) }
    case 'fog':
      return { top: desaturate(shade(sky.top, 1.1), 0.62), bottom: desaturate(shade(sky.bottom, 1.12), 0.62) }
    default:
      return sky
  }
}

/**
 * 算当前天光。
 * @param date  本地时间
 * @param kind  当前天气
 * @param sunUp / sunDown  wttr.in 给的 "06:43 AM" 形式，拿不到就按 6:00 / 18:00 估
 */
export function skyState(
  date: Date,
  kind: WeatherKind = 'clear',
  sunUp?: string,
  sunDown?: string,
): SkyState {
  const nowMin = date.getHours() * 60 + date.getMinutes()
  const sunUpMin = parseClock(sunUp) ?? 6 * 60
  const sunDownMin = parseClock(sunDown) ?? 18 * 60
  const dayProgress = nowMin / 1440

  const isDay = nowMin >= sunUpMin && nowMin <= sunDownMin
  const sunProgress = isDay
    ? Math.min(1, Math.max(0, (nowMin - sunUpMin) / Math.max(1, sunDownMin - sunUpMin)))
    : nowMin > sunDownMin
      ? 1
      : 0

  // 黎明 / 黄昏各取日出日落前后 50 分钟
  const DAWN = 50
  let phase: SkyPhase
  if (nowMin >= sunUpMin - DAWN && nowMin < sunUpMin + 25) phase = 'dawn'
  else if (nowMin > sunDownMin - 25 && nowMin <= sunDownMin + DAWN) phase = 'dusk'
  else if (nowMin < sunUpMin - DAWN || nowMin > sunDownMin + DAWN) phase = 'night'
  else if (nowMin < 11 * 60) phase = 'morning'
  else if (nowMin < 14 * 60) phase = 'noon'
  else phase = 'afternoon'

  const label = {
    night: '夜深',
    dawn: '天将亮',
    morning: '清晨',
    noon: '晌午',
    afternoon: '午后',
    dusk: '黄昏',
  }[phase]

  // 光强：白天按太阳高度，早晚低、正午高
  let light: number
  if (phase === 'night') light = 0.08
  else if (phase === 'dawn') light = 0.32
  else if (phase === 'dusk') light = 0.36
  else {
    const t = Math.sin(Math.PI * sunProgress)
    light = 0.55 + 0.45 * t
  }
  // 阴雨天光弱
  if (kind === 'overcast' || kind === 'rain' || kind === 'shower') light *= 0.82
  if (kind === 'thunder') light *= 0.7
  if (kind === 'fog') light *= 0.9

  const sky = weatherTint(skyAt(dayProgress), kind)

  return {
    phase,
    label,
    skyTop: sky.top,
    skyBottom: sky.bottom,
    light: Math.min(1, Math.max(0, light)),
    sunProgress,
    isDay,
    sunUpMin,
    sunDownMin,
  }
}

/** 分钟数 → "06:43" */
export function formatMin(min: number): string {
  const m = Math.round(min) % 1440
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`
}

/** 生成粒子参数：数量按天气给，位置用确定性伪随机（每次渲染一致，不闪） */
export interface Particle {
  id: number
  left: number
  delay: number
  duration: number
  scale: number
  opacity: number
}

export function particlesFor(kind: WeatherKind, count = 28): Particle[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: (i * 37 + 13) % 100,
    delay: -((i * 0.83) % 6),
    duration: 0.8 + ((i * 7) % 11) / 10,
    scale: 0.6 + ((i * 13) % 7) / 10,
    opacity: 0.25 + ((i * 17) % 6) / 10,
  }))
}

/** 这个天气要不要画粒子，以及画哪一种 */
export type Precipitation = 'none' | 'rain' | 'snow' | 'fog' | 'sparkle' | 'star'

export function precipitationOf(kind: WeatherKind, isDay: boolean): Precipitation {
  switch (kind) {
    case 'rain':
    case 'shower':
    case 'thunder':
      return 'rain'
    case 'snow':
      return 'snow'
    case 'fog':
      return 'fog'
    case 'clear':
      return isDay ? 'sparkle' : 'star'
    default:
      return 'none'
  }
}
