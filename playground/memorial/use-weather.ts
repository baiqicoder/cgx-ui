/**
 * 天气的共享状态
 *
 * 天气卡片、首屏大字、全页遮罩都要用同一份数据。各自 fetch 会打好几次 wttr.in，
 * 还可能几处显示不一致。这里做成模块级单例：
 *   - 谁先挂载谁触发首次加载
 *   - 引用计数归零才停掉定时刷新
 *   - 换城市时用请求序号丢弃过期响应，避免「点了北京回来重庆」
 *
 * 城市的确定顺序：
 *   1. 用户上次手动选的（localStorage）
 *   2. 按 IP 定位（wttr.in 自己做归属地查询）
 *   3. 兜底到 DEFAULT_CITY（重庆）
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import {
  DEFAULT_CITY,
  cityLabel,
  fetchWeather,
  readCache,
  readSavedCity,
  resolveByIp,
  saveCity,
  type WeatherData,
  type WeatherStatus,
} from './weather'

/** 城市是怎么定下来的，界面上可以据此说明 */
export type CitySource = 'saved' | 'ip' | 'picked' | 'fallback'

const city = ref(DEFAULT_CITY)
const data = ref<WeatherData | null>(null)
const status = ref<WeatherStatus>('idle')
const errorText = ref('')
const refreshing = ref(false)
const source = ref<CitySource>('fallback')

/**
 * 界面上显示的城市名。
 *
 * 手动选过就优先显示所选城市：换城市后网络回来之前，
 * data 里还是上一个城市的 area，直接读它会显示旧名字。
 */
const displayCity = computed(() => {
  const manual = source.value === 'picked' || source.value === 'saved'
  const name = manual ? city.value : (data.value?.area ?? city.value)
  return cityLabel(name) || cityLabel(DEFAULT_CITY)
})

/** 显示的城市和手上数据不是同一个城市（刚切换，还没刷回来） */
const cityStale = computed(
  () => !!data.value && !!data.value.area && cityLabel(data.value.area) !== displayCity.value,
)

let timer: ReturnType<typeof setInterval> | null = null
let consumers = 0
let booted = false
/** 请求序号：换城市后旧响应直接丢弃 */
let seq = 0

/** 拉一次。force = 忽略缓存 */
async function load(force = false): Promise<void> {
  const my = ++seq
  const target = city.value

  if (!force) {
    const cached = readCache(target)
    if (cached) {
      data.value = cached
      status.value = 'ready'
    }
  }

  if (!data.value) status.value = 'loading'
  refreshing.value = true

  try {
    const next = await fetchWeather(target)
    if (my !== seq) return
    data.value = next
    status.value = 'ready'
    errorText.value = ''
  } catch (err) {
    if (my !== seq) return
    errorText.value = err instanceof Error ? err.message : String(err)
    // 有旧数据就继续显示，只是标记这次没刷上
    status.value = data.value ? 'ready' : 'error'
  } finally {
    if (my === seq) refreshing.value = false
  }
}

/** 首次进入：先看有没有手动选过的，再试 IP 定位，最后重庆兜底 */
async function bootstrap(): Promise<void> {
  if (booted) return
  booted = true

  const saved = readSavedCity()
  if (saved) {
    city.value = saved
    source.value = 'saved'
    await load()
    return
  }

  status.value = 'loading'
  const hit = await resolveByIp(5000)
  if (hit) {
    city.value = hit.city
    source.value = 'ip'
    data.value = hit.data
    status.value = 'ready'
    errorText.value = ''
    return
  }

  // IP 找不到天气 → 重庆
  city.value = DEFAULT_CITY
  source.value = 'fallback'
  await load()
}

/** 手动换城市：立刻刷新并记住 */
function setCity(name: string): void {
  const next = (name ?? '').trim() || DEFAULT_CITY
  if (next === city.value && data.value) {
    // 同一个城市就当是「刷新」
    void load(true)
    return
  }
  city.value = next
  source.value = 'picked'
  saveCity(next)
  void load(true)
}

/** 回到自动定位（清掉手动选择） */
async function resetToAuto(): Promise<void> {
  try {
    localStorage.removeItem('cgx-memorial-city-v1')
  } catch {
    /* 忽略 */
  }
  await bootstrap()
}

function startAutoRefresh() {
  if (timer) return
  // 服务端 Cache-Control: max-age=600，这边跟着刷
  timer = setInterval(() => void load(true), 10 * 60 * 1000)
}

function stopAutoRefresh() {
  if (!timer) return
  clearInterval(timer)
  timer = null
}

/**
 * 在组件里用天气。多个组件同时调用会共享同一份数据。
 */
export function useWeather() {
  onMounted(() => {
    consumers++
    if (consumers === 1) {
      startAutoRefresh()
      void bootstrap()
    }
  })

  onBeforeUnmount(() => {
    consumers = Math.max(0, consumers - 1)
    if (consumers === 0) stopAutoRefresh()
  })

  return {
    city,
    displayCity,
    cityStale,
    data,
    status,
    errorText,
    refreshing,
    source,
    setCity,
    resetToAuto,
    /** 强制刷新当前城市 */
    reload: () => load(true),
  }
}
