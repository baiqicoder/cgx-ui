<script setup lang="ts">
/**
 * 「酉水边 · 杉树坳」纪念页
 * 全部内容来自 ./data.ts（照片是 SVG 现画的，离线可用）
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { Directive } from 'vue'
import {
  CgxAnalogClock,
  CgxAvatar,
  CgxBacktop,
  CgxButton,
  CgxCalendar,
  CgxCard,
  CgxCarousel,
  CgxCarouselItem,
  CgxCollapse,
  CgxCollapseItem,
  CgxCountTo,
  CgxDescriptions,
  CgxDescriptionsItem,
  CgxDigitalClock,
  CgxDivider,
  CgxEmpty,
  CgxFlipClock,
  CgxIcon,
  CgxInput,
  CgxBarrage,
  CgxBarChart,
  CgxPieChart,
  CgxRate,
  CgxRingClock,
  CgxScrollView,
  CgxSegmented,
  CgxStatistic,
  CgxStep,
  CgxSteps,
  CgxTabPane,
  CgxTabs,
  CgxTag,
  CgxTimeline,
  CgxTimelineItem,
  CgxWordClock,
} from '../../src/index'
import type { Frame, MessageItem, PhotoKey, TrailKey } from './data'
import MemorialWeather from './MemorialWeather.vue'
import MemorialWeatherLayer from './MemorialWeatherLayer.vue'
import HeroWeather from './HeroWeather.vue'
import {
  authorRoles,
  crops,
  family,
  familyTree,
  farmYear,
  initialMessages,
  journeys,
  lifetime,
  livestock,
  meals,
  memoryDays,
  messageFilters,
  pathSteps,
  persona,
  photos,
  trailPhotos,
  recipes,
  relicKinds,
  relics,
  siblings,
  villageFacts,
  visitedPlaces,
  words,
} from './data'

/* ---------------- 滚动进入动画（指令） ---------------- */

const vReveal: Directive<HTMLElement, number | undefined> = {
  mounted(el, binding) {
    const delay = Number(binding.value ?? 0)
    el.classList.add('reveal')
    if (delay) el.style.transitionDelay = `${delay}ms`
    if (typeof IntersectionObserver === 'undefined') {
      el.classList.add('is-in')
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.classList.add('is-in')
            io.disconnect()
            break
          }
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -6% 0px' },
    )
    io.observe(el)
    ;(el as HTMLElement & { __io?: IntersectionObserver }).__io = io
  },
  unmounted(el) {
    ;(el as HTMLElement & { __io?: IntersectionObserver }).__io?.disconnect()
  },
}

/* ---------------- 顶部阅读进度 + 首屏视差 ---------------- */

const rootRef = ref<HTMLElement | null>(null)
const progress = ref(0)
const heroShift = ref(0)
let scrollEl: HTMLElement | Window | null = null

function findScrollParent(el: HTMLElement | null): HTMLElement | Window {
  let node = el?.parentElement ?? null
  while (node) {
    const oy = getComputedStyle(node).overflowY
    if (oy === 'auto' || oy === 'scroll') return node
    node = node.parentElement
  }
  return window
}

function readScroll() {
  if (!scrollEl) return
  if (scrollEl === window) {
    const doc = document.documentElement
    const max = Math.max(doc.scrollHeight - window.innerHeight, 1)
    progress.value = Math.min(100, (window.scrollY / max) * 100)
    heroShift.value = Math.min(90, window.scrollY * 0.16)
    return
  }
  const el = scrollEl as HTMLElement
  const max = Math.max(el.scrollHeight - el.clientHeight, 1)
  progress.value = Math.min(100, (el.scrollTop / max) * 100)
  heroShift.value = Math.min(90, el.scrollTop * 0.16)
}

function scrollToId(id: string) {
  const el = rootRef.value?.querySelector(`#${id}`)
  el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

/* ---------------- 首屏 ---------------- */

const heroTitle = '杉树坳的一盏灯'.split('')

const motes = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  style: {
    left: `${(i * 37 + 11) % 100}%`,
    top: `${(i * 53 + 7) % 88}%`,
    animationDelay: `${(i % 9) * 0.8}s`,
    animationDuration: `${7 + (i % 6)}s`,
    '--mote-size': `${3 + (i % 4)}px`,
  } as Record<string, string>,
}))

const moods = [
  { key: 'album', label: '旧相册', icon: 'photo' },
  { key: 'dusk', label: '暮色', icon: 'moon' },
  { key: 'lamp', label: '夜灯', icon: 'sun' },
]
const mood = ref('album')

const album = [
  { key: 'yard', label: '院子', caption: '她坐在门槛上剥黄豆，一九九六年秋天' },
  { key: 'village', label: '坳口', caption: '坳口那棵老杉树，三个人才抱得过来' },
  { key: 'field', label: '后山', caption: '后山那两垄红薯，甜得不一样' },
  { key: 'kitchen', label: '灶房', caption: '灶膛里的火，一天只烧一次柴' },
  { key: 'trail', label: '上山的路', caption: '到镇上九里山路，走一个半小时' },
  { key: 'winter', label: '冬天的屋顶', caption: '下雪那年她把雨鞋里垫了草' },
] as const

const stats = computed(() => [
  { title: '一生', value: persona.age, suffix: ' 年', note: `${persona.birth} — ${persona.death}` },
  { title: '带大', value: persona.raised, suffix: ' 个', note: '小女儿家的姐弟俩，从六岁带到十八岁' },
  { title: '旧物', value: relics.length, suffix: ' 件', note: '还在我们手里' },
  { title: '老话', value: words.length, suffix: ' 句', note: '她常挂在嘴边' },
])

/* ---------------- 一年的活路（图表） ---------------- */

const farmXAxis = { data: farmYear.map((m) => m.month) }
const farmYAxis = { name: '忙闲', max: 100, splitNumber: 4 }

const farmSeries = [
  {
    name: '这个月有多忙',
    data: farmYear.map((m) => m.load),
  },
]

const cropSeries = [
  {
    name: '地里种的',
    data: crops.map((c) => ({ name: c.name, value: c.value })),
    label: { show: true, formatter: '{b} {c} 亩' },
  },
]

/** 「院子里养的」那一列的最大值，用来算条形长度 */
const maxLivestock = computed(() => Math.max(...livestock.map((it) => it.value), 1))

/* ---------------- 一生 / 上山的路 ---------------- */

/** 默认停在「坟前」——上山的路一共五站，最后那一站才是要看的 */
const trailIndex = ref(pathSteps.findIndex((s) => s.key === 'grave'))

/* ---------------- 屏宽 → 插图版本 ----------------
 * PC 用 wide（800 × 520 横版），移动端用 tall（620 × 900 竖版）。
 * 两版是分别画的，不是同一张图缩放。
 */

const frame = ref<Frame>('wide')
let frameMq: MediaQueryList | null = null

const syncFrame = (mq: MediaQueryList | MediaQueryListEvent) => {
  frame.value = mq.matches ? 'tall' : 'wide'
}

/** 旧相册里的一张 */
const photo = (key: PhotoKey) => photos[key][frame.value]
/** 上山的路：某一站那张图 */
const trailShot = (key: TrailKey) => trailPhotos[key][frame.value]

interface TreeLeaf {
  key: string
  label: string
}

interface TreeChild extends TreeLeaf {
  children?: TreeLeaf[]
}

interface TreeRoot extends TreeLeaf {
  children?: TreeChild[]
}

const treeData = familyTree as TreeRoot[]

/* ---------------- 灶台 ---------------- */

const mealKey = ref(meals[0].key)
const recipeOpen = ref<string[]>(['0'])

/* ---------------- 旧物 ---------------- */

const relicKind = ref<string | number>('全部')
const filteredRelics = computed(() =>
  relicKind.value === '全部' ? relics : relics.filter((it) => it.kind === relicKind.value),
)

/* ---------------- 她说过的话 ---------------- */

const wordIndex = ref(0)
const quoteKey = ref(0)
const wordLines = words.slice(0, 10)
const currentWord = computed(() => words[wordIndex.value] ?? '')
let wordTimer: number | undefined

function nextWord() {
  wordIndex.value = (wordIndex.value + 1) % words.length
  quoteKey.value += 1
}

/** 点弹幕里的某一句，滚到下面的卡片里看完整的那一句 */
function pickWord(index: number) {
  wordIndex.value = index % words.length
  quoteKey.value += 1
  scrollToId('words')
}

/* ---------------- 日历上的日子 ---------------- */

const pad = (n: number) => String(n).padStart(2, '0')
const dateKey = (d: Date) => `${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const picked = ref<Date | null>(null)
const panelDate = ref<Date>(new Date())

const cellRender = (d: Date) => memoryDays[dateKey(d)]?.mark ?? ''

const memoryEntries = Object.entries(memoryDays).map(([key, val]) => ({ key, ...val }))

const pickedMemory = computed(() => {
  const d = picked.value ?? new Date()
  const hit = memoryDays[dateKey(d)]
  return hit ?? { text: '这一天没有特别的事。日子大多是这样过的。', mark: '·' }
})

function jumpDay(key: string) {
  const [m, d] = key.split('-').map((n) => Number(n))
  const target = new Date(new Date().getFullYear(), m - 1, d)
  panelDate.value = target
  picked.value = target
}

/* ---------------- 留言 ---------------- */

const messages = ref<MessageItem[]>(initialMessages.map((it) => ({ ...it, tags: [...it.tags] })))
const messageFilter = ref<string | number>(messageFilters[0])
const filteredMessages = computed(() =>
  messageFilter.value === '全部'
    ? messages.value
    : messages.value.filter((it) => it.role === messageFilter.value),
)
const liked = ref<number[]>([])
const draft = ref('')
const draftRole = ref<string>(authorRoles[0])

function toggleLike(id: number) {
  const i = liked.value.indexOf(id)
  if (i >= 0) {
    liked.value.splice(i, 1)
    const target = messages.value.find((it) => it.id === id)
    if (target) target.likes = Math.max(0, target.likes - 1)
    return
  }
  liked.value.push(id)
  const target = messages.value.find((it) => it.id === id)
  if (target) target.likes += 1
}

function submitMessage() {
  const text = draft.value.trim()
  if (!text) return
  messages.value.unshift({
    id: Date.now(),
    author: '陈满',
    role: draftRole.value,
    avatar: draftRole.value.slice(0, 1),
    datetime: '刚刚',
    content: text,
    tags: ['新留言'],
    likes: 0,
  })
  draft.value = ''
  messageFilter.value = '全部'
}

/* ---------------- 生命周期 ---------------- */

onMounted(() => {
  scrollEl = findScrollParent(rootRef.value)
  const target = scrollEl === window ? window : (scrollEl as HTMLElement)
  target.addEventListener('scroll', readScroll, { passive: true })
  readScroll()
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    frameMq = window.matchMedia('(max-width: 860px)')
    syncFrame(frameMq)
    frameMq.addEventListener('change', syncFrame)
  }
  wordTimer = window.setInterval(nextWord, 5600)
  ;(rootRef.value as HTMLElement & { __scrollTarget?: HTMLElement | Window }).__scrollTarget = target
})

onBeforeUnmount(() => {
  frameMq?.removeEventListener('change', syncFrame)
  if (wordTimer) window.clearInterval(wordTimer)
  const target = (rootRef.value as HTMLElement & { __scrollTarget?: HTMLElement | Window })
    ?.__scrollTarget
  target?.removeEventListener('scroll', readScroll)
})
</script>

<template>
  <!-- 整页滚动交给 CgxScrollView：自绘滚动条，不用原生那条 -->
  <CgxScrollView class="memorial-scroll" height="100dvh" scrollbar="hover" :fade="false">
  <div ref="rootRef" class="memorial" :data-mood="mood">
    <!-- 全页天气遮罩：铺满视口，pointer-events: none，鼠标完全穿透到页面 -->
    <Teleport to="body">
      <MemorialWeatherLayer />
    </Teleport>

    <!-- 阅读进度 -->
    <div class="read-bar" aria-hidden="true"><span :style="{ width: `${progress}%` }" /></div>

    <!-- 首屏 -->
    <header class="hero">
      <div
        class="hero-photo"
        :style="{ transform: `translate3d(0, ${heroShift}px, 0) scale(1.08)` }"
        v-html="photo('yard')"
      />
      <div class="hero-veil" />
      <div class="hero-glow" />
      <div class="hero-motes" aria-hidden="true">
        <span v-for="mote in motes" :key="mote.id" class="mote" :style="mote.style" />
      </div>

      <!-- 此刻的天气：大屏上一眼可见，点城市可切换 -->
      <HeroWeather />

      <div class="hero-inner">
        <p class="hero-eyebrow">{{ persona.region }}</p>
        <h1 class="hero-title">
          <span
            v-for="(ch, i) in heroTitle"
            :key="i"
            class="char"
            :style="{ animationDelay: `${180 + i * 85}ms` }"
            >{{ ch }}</span
          >
        </h1>
        <p class="hero-sub">{{ persona.name }} · {{ persona.birth }} — {{ persona.death }} · 我们四个的外婆</p>
        <div class="hero-tags">
          <CgxTag type="primary" plain round size="sm">大姐</CgxTag>
          <CgxTag type="success" plain round size="sm">苞谷</CgxTag>
          <CgxTag type="warning" plain round size="sm">灶台</CgxTag>
          <CgxTag type="info" plain round size="sm">背篓</CgxTag>
        </div>
        <div class="hero-actions">
          <CgxButton type="primary" round @click="scrollToId('life')">看看这一生</CgxButton>
          <CgxButton type="text" @click="scrollToId('board')">给她留句话</CgxButton>
        </div>

        <div class="mood-switch">
          <span class="mood-label">光</span>
          <button
            v-for="it in moods"
            :key="it.key"
            type="button"
            class="mood-btn"
            :class="{ 'is-active': mood === it.key }"
            @click="mood = it.key"
          >
            <CgxIcon :name="it.icon" :size="13" />
            {{ it.label }}
          </button>
        </div>
      </div>

      <div class="hero-altar" aria-hidden="true">
        <div class="altar-count">
          <CgxCountTo
            :value="persona.age"
            :duration="2000"
            suffix=" 年"
            :font-size="34"
            color="#fdf6e8"
          />
          <span class="altar-label">她在这坳子里，住了八十六年</span>
        </div>
        <div class="incense">
          <span class="smoke" />
          <span class="smoke" />
          <span class="smoke" />
          <span class="ember" />
          <span class="stick" />
        </div>
      </div>

      <button type="button" class="hero-scroll" @click="scrollToId('album')">
        <CgxIcon name="chevron-down" :size="18" />
      </button>
    </header>

    <!-- 此刻的山上：天气 + 时间，跟着真实时刻走 -->
    <section id="sky" class="sec sec-sky">
      <div class="sec-head" v-reveal>
        <span class="sec-line" />
        <h2>此刻的山上</h2>
        <span class="sec-desc">山外的天，山里的钟</span>
      </div>
      <div v-reveal="80" class="sky-wrap">
        <MemorialWeather />
      </div>
    </section>

    <!-- 钟：她不识表，看天 -->
    <section id="clocks" class="sec sec-clocks">
      <div class="sec-head" v-reveal>
        <span class="sec-line" />
        <h2>钟</h2>
        <span class="sec-desc">她不识表，看天。后来我们给她买了一块电子表，她一直戴着</span>
      </div>

      <div class="clock-grid">
        <div v-reveal="40" class="clock-card">
          <CgxAnalogClock :size="164" variant="classic" />
          <p class="clock-note">
            <strong>墙上那口</strong>
            上了发条才走，忘了上就停。停了也不修，她说看天一样。
          </p>
        </div>

        <div v-reveal="80" class="clock-card">
          <CgxWordClock size="md" :show-second="false" />
          <p class="clock-note">
            <strong>念出来</strong>
            不识表，但问她几点，她抬头看看天，能说个差不多。
          </p>
        </div>

      </div>

      <div class="clock-row">
        <div v-reveal="120" class="clock-card">
          <CgxFlipClock :size="22" :show-date="false" />
          <p class="clock-note">
            <strong>镇上车站的翻牌</strong>
            她第一次见，站在下面看了很久，说「这个会自己翻」。最右边那两位一直在翻，她数不过来。
          </p>
        </div>

        <div v-reveal="150" class="clock-card">
          <CgxRingClock :size="132" :show-date="false" />
          <p class="clock-note">
            <strong>后来那块电子表</strong>
            戴了六年，表带断了用线缠上，一直没换。
          </p>
        </div>

        <div v-reveal="180" class="clock-card">
          <CgxDigitalClock size="sm" variant="led" :show-date="false" :show-week="false" />
          <p class="clock-note">
            <strong>手机上的时间</strong>
            她总看不清，说字太细，要戴上老花镜凑近才认得出。
          </p>
        </div>
      </div>

      <p class="clock-foot" v-reveal="200">
        她这一辈子，天亮就起，天黑就睡。钟是后来的事，天是打小的事。
      </p>
    </section>

    <!-- 她说过的话，一直在飘 -->
    <section id="whispers" class="sec sec-whispers">
      <div class="sec-head" v-reveal>
        <span class="sec-line" />
        <h2>念叨</h2>
        <span class="sec-desc">一句一句，还是那个调子</span>
      </div>
      <CgxBarrage
        class="memorial-barrage"
        :items="wordLines"
        :lanes="3"
        :height="150"
        :rounds="1"
        :speed="62"
        colorful
        @item-click="(_item, index) => pickWord(index)"
      />
    </section>

    <!-- 数字 -->
    <section class="sec sec-stats">
      <div v-for="(it, i) in stats" :key="it.title" v-reveal="i * 90" class="stat-card">
        <CgxStatistic :title="it.title" :value="it.value" :suffix="it.suffix" count-up size="lg" />
        <p class="stat-note">{{ it.note }}</p>
      </div>
    </section>

    <!-- 相册 -->
    <section id="album" class="sec">
      <div class="sec-head" v-reveal>
        <span class="sec-line" />
        <h2>旧相册</h2>
        <span class="sec-desc">六张，都是别人替我们留住的</span>
      </div>

      <CgxCarousel
        v-reveal="80"
        class="album"
        effect="fade"
        :interval="4200"
        indicator="outside"
        height="clamp(360px, 30vw, 620px)"
      >
        <CgxCarouselItem v-for="it in album" :key="it.key">
          <div class="album-slide">
            <div class="album-photo" v-html="photo(it.key)" />
            <div class="album-caption">
              <span class="album-label">{{ it.label }}</span>
              <span class="album-text">{{ it.caption }}</span>
            </div>
          </div>
        </CgxCarouselItem>
      </CgxCarousel>

      <div v-reveal="120" class="village-card">
        <CgxCard title="村子" subtitle="海拔七百八十米，三十二户人家" :padding="16" grain>
          <CgxDescriptions :column="2" size="sm" bordered :column-min-width="180">
            <CgxDescriptionsItem v-for="fact in villageFacts" :key="fact.label" :label="fact.label">
              {{ fact.value }}
            </CgxDescriptionsItem>
          </CgxDescriptions>
        </CgxCard>
      </div>
    </section>

    <!-- 一生 -->
    <section id="life" class="sec">
      <div class="sec-head" v-reveal>
        <span class="sec-line" />
        <h2>一生</h2>
        <span class="sec-desc">从 1940 年三月十九，到 2026 年二月廿五</span>
      </div>

      <div class="life">
        <CgxTimeline>
          <CgxTimelineItem
            v-for="(ev, i) in lifetime"
            :key="ev.time"
            :time="ev.time"
            :color="ev.color"
            :hollow="i % 3 === 2"
          >
            <div v-reveal="i * 60" class="life-item">
              <div class="life-title">
                {{ ev.title }}
                <CgxTag :type="ev.color" plain size="sm">{{ ev.tag }}</CgxTag>
              </div>
              <p class="life-desc">{{ ev.desc }}</p>
            </div>
          </CgxTimelineItem>
        </CgxTimeline>
      </div>

      <!-- 孙辈带她走过的路：一辈子没出过远门，老了反倒跑了不少地方 -->
      <div class="journeys" v-reveal="80">
        <div class="journeys-head">
          <h3>她坐过的</h3>
          <span>从前九里山路走一个半小时，后来孙辈带她坐了这些</span>
        </div>

        <ul class="journey-list">
          <li v-for="it in journeys" :key="it.mode + it.year" class="journey">
            <span class="journey-mode">{{ it.mode }}</span>
            <span class="journey-year">{{ it.year }}</span>
            <span class="journey-where">{{ it.where }}</span>
            <span class="journey-note">{{ it.note }}</span>
          </li>
        </ul>

        <div class="journey-places">
          <span class="jp-label">踩过的地方</span>
          <CgxTag v-for="p in visitedPlaces" :key="p" size="sm" plain type="info" round>{{ p }}</CgxTag>
        </div>
      </div>
    </section>

    <!-- 一年的活路：图表 -->
    <section id="farm" class="sec">
      <div class="sec-head" v-reveal>
        <span class="sec-line" />
        <h2>一年的活路</h2>
        <span class="sec-desc">十亩地、五样庄稼、一院子活物，都是她一个人弄</span>
      </div>

      <div class="farm">
        <div v-reveal="40" class="farm-card">
          <h3 class="farm-title">十二个月</h3>
          <p class="farm-note">八月最忙，打谷子；一月最闲，修农具。柱越高越忙。</p>
          <CgxBarChart
            class="farm-chart"
            :series="farmSeries"
            :x-axis="farmXAxis"
            :y-axis="farmYAxis"
            :height="240"
            :border-radius="4"
          />
          <ul class="farm-legend">
            <li v-for="m in farmYear" :key="m.month">
              <span class="fl-month">{{ m.month }}</span>
              <span class="fl-work">{{ m.work }}</span>
            </li>
          </ul>
        </div>

        <div v-reveal="100" class="farm-card">
          <h3 class="farm-title">地里种的</h3>
          <p class="farm-note">十亩地，五样庄稼。红薯和洋芋是喂猪的，也是她的口粮。</p>
          <CgxPieChart
            class="farm-chart"
            :series="cropSeries"
            :height="240"
            inner-radius="52%"
            :show-label="true"
          />
        </div>

        <div v-reveal="160" class="farm-card">
          <h3 class="farm-title">院子里养的</h3>
          <p class="farm-note">她说鸡要留着，不然早上没声音。</p>
          <ul class="livestock">
            <li v-for="it in livestock" :key="it.name">
              <span class="lv-name">{{ it.name }}</span>
              <span class="lv-bar">
                <span :style="{ width: `${(it.value / maxLivestock) * 100}%` }" />
              </span>
              <span class="lv-num">{{ it.value }}</span>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <!-- 上山的路 -->
    <section id="trail" class="sec">
      <div class="sec-head" v-reveal>
        <span class="sec-line" />
        <h2>上山的路</h2>
        <span class="sec-desc">点一下某一站，看看那地方是什么样子</span>
      </div>

      <div class="trail">
        <CgxSteps
          :active="trailIndex"
          direction="vertical"
          clickable
          class="trail-steps"
          @change="trailIndex = $event"
        >
          <CgxStep
            v-for="step in pathSteps"
            :key="step.title"
            :title="step.title"
            :description="step.description"
          />
        </CgxSteps>

        <div class="trail-panel" :key="trailIndex">
          <div class="trail-photo" v-html="trailShot(pathSteps[trailIndex]?.key ?? 'gate')" />
          <div class="trail-body">
            <strong>{{ pathSteps[trailIndex]?.title }}</strong>
            <p>{{ pathSteps[trailIndex]?.description }}</p>
            <CgxTag size="sm" type="info" plain>第 {{ trailIndex + 1 }} / {{ pathSteps.length }} 站</CgxTag>
          </div>
        </div>
      </div>
    </section>

    <!-- 灶台 -->
    <section id="kitchen" class="sec">
      <div class="sec-head" v-reveal>
        <span class="sec-line" />
        <h2>灶台</h2>
        <span class="sec-desc">她这辈子做的菜，我们只学得会一半</span>
      </div>

      <CgxTabs v-model="mealKey" type="segment" v-reveal="60">
        <CgxTabPane v-for="meal in meals" :key="meal.key" :name="meal.key" :label="meal.label">
          <p class="meal-intro">{{ meal.intro }}</p>
          <div class="dish-grid">
            <div v-for="(dish, i) in meal.dishes" :key="dish.name" v-reveal="i * 70" class="dish">
              <div class="dish-head">
                <strong>{{ dish.name }}</strong>
                <CgxRate :model-value="dish.stars" readonly size="sm" />
              </div>
              <p class="dish-note">{{ dish.note }}</p>
            </div>
          </div>
        </CgxTabPane>
      </CgxTabs>

      <CgxDivider v-reveal variant="dotted">她的做法</CgxDivider>

      <CgxCollapse v-model="recipeOpen" class="recipes" v-reveal="40">
        <CgxCollapseItem
          v-for="(rc, i) in recipes"
          :key="rc.name"
          :name="String(i)"
          :title="rc.name"
        >
          <p class="recipe-body">{{ rc.body }}</p>
        </CgxCollapseItem>
      </CgxCollapse>
    </section>

    <!-- 旧物 -->
    <section id="relics" class="sec">
      <div class="sec-head" v-reveal>
        <span class="sec-line" />
        <h2>旧物</h2>
        <span class="sec-desc">一共 {{ relics.length }} 件，谁拿着都算留着</span>
      </div>

      <div class="relic-bar" v-reveal="40">
        <CgxSegmented v-model="relicKind" :options="[...relicKinds]" round size="sm" />
        <span class="relic-count">{{ filteredRelics.length }} 件</span>
      </div>

      <div class="relic-grid">
        <article
          v-for="(it, i) in filteredRelics"
          :key="`${relicKind}-${it.name}`"
          v-reveal="i * 45"
          class="relic-card"
        >
          <div class="relic-top">
            <strong>{{ it.name }}</strong>
            <CgxTag size="sm" plain type="info">{{ it.kind }}</CgxTag>
          </div>
          <p class="relic-note">{{ it.note }}</p>
          <div class="relic-foot">
            <span>{{ it.year }}</span>
            <span class="dot">·</span>
            <span>{{ it.keeper }}</span>
          </div>
        </article>
      </div>

      <CgxEmpty v-if="!filteredRelics.length" size="sm" description="这一类还没有登记，等你想起来" />
    </section>

    <!-- 她说过的话 -->
    <section id="words" class="sec sec-words">
      <div class="word-card">
        <CgxIcon class="word-quote" name="feather" :size="26" />
        <p :key="quoteKey" class="word-text">{{ currentWord }}</p>
        <div class="word-foot">
          <span>—— 她说过的话，第 {{ wordIndex + 1 }} / {{ words.length }} 句</span>
          <CgxButton size="sm" round type="primary" plain @click="nextWord">换一句</CgxButton>
        </div>
      </div>
    </section>

    <!-- 日历 -->
    <section id="days" class="sec">
      <div class="sec-head" v-reveal>
        <span class="sec-line" />
        <h2>日子</h2>
        <span class="sec-desc">有些日子我们记得比生日还清</span>
      </div>

      <div class="days">
        <CgxCalendar
          v-reveal
          v-model="picked"
          v-model:panel-date="panelDate"
          :date-cell-render="cellRender"
          class="days-calendar"
        />
        <div class="days-side">
          <div class="day-card" :key="dateKey(picked ?? new Date())">
            <span class="day-mark">{{ pickedMemory.mark }}</span>
            <p>{{ pickedMemory.text }}</p>
          </div>
          <div class="day-list">
            <button
              v-for="it in memoryEntries"
              :key="it.key"
              type="button"
              class="day-item"
              :class="{ 'is-active': dateKey(picked ?? new Date()) === it.key }"
              @click="jumpDay(it.key)"
            >
              <span class="day-item-key">{{ it.key.replace('-', ' / ') }}</span>
              <span class="day-item-text">{{ it.text }}</span>
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- 我们仨 -->
    <section id="family" class="sec">
      <div class="sec-head" v-reveal>
        <span class="sec-line" />
        <h2>我们仨</h2>
        <span class="sec-desc">她走之后，每个人都在替她记着点什么</span>
      </div>

      <div class="family-grid">
        <article
          v-for="(p, i) in family"
          :key="p.name"
          v-reveal="i * 90"
          class="family-card"
          :class="{ 'is-active': p.active }"
        >
          <div class="family-head">
            <CgxAvatar size="lg" shape="square">
              <template #fallback>{{ p.avatar }}</template>
            </CgxAvatar>
            <div>
              <strong>{{ p.name }}</strong>
              <span class="family-relation">{{ p.relation }}</span>
            </div>
            <CgxTag v-if="p.active" type="success" plain size="sm">常回来</CgxTag>
          </div>
          <p class="family-quote">「{{ p.quote }}」</p>
          <p class="family-note">{{ p.note }}</p>
          <div class="family-foot">
            <CgxIcon name="heart" :size="13" />
            <span>{{ p.visits }} 次回望</span>
          </div>
        </article>
      </div>

      <div class="tree" v-reveal="60">
        <div v-for="root in treeData" :key="root.key" class="tree-root">
          <div class="tree-node is-root">{{ root.label }}</div>
          <div v-for="child in root.children" :key="child.key" class="tree-child">
            <div class="tree-node">{{ child.label }}</div>
            <div v-if="child.children?.length" class="tree-leaf-row">
              <span v-for="leaf in child.children" :key="leaf.key" class="tree-leaf">{{
                leaf.label
              }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 她自己那一辈：她是大姐 -->
      <div class="siblings" v-reveal="100">
        <div class="siblings-head">
          <h3>她是大姐</h3>
          <span>爹娘下地，弟弟妹妹就归她看</span>
        </div>
        <div class="sibling-row">
          <div v-for="s in siblings" :key="s.name" class="sibling" :class="{ 'is-self': s.self }">
            <strong>{{ s.name }}</strong>
            <span>{{ s.note }}</span>
          </div>
        </div>
        <p class="siblings-note">
          背着三妹去上学，二妹跟在后面。老师让她把妹妹放在门口，她说「放在门口会跑」。
          课本上一直有奶渍，她说是妹妹吐的。
        </p>
      </div>
    </section>

    <!-- 留言 -->
    <section id="board" class="sec">
      <div class="sec-head" v-reveal>
        <span class="sec-line" />
        <h2>给她留句话</h2>
        <span class="sec-desc">写下来就算说过了</span>
      </div>

      <div class="composer" v-reveal="40">
        <CgxInput
          v-model="draft"
          type="textarea"
          :rows="3"
          :maxlength="200"
          show-count
          placeholder="外婆，我今天……"
          @keyup.ctrl.enter="submitMessage"
        />
        <div class="composer-foot">
          <div class="composer-roles">
            <span class="composer-label">署名</span>
            <button
              v-for="role in authorRoles"
              :key="role"
              type="button"
              class="role-btn"
              :class="{ 'is-active': draftRole === role }"
              @click="draftRole = role"
            >
              {{ role }}
            </button>
          </div>
          <CgxButton type="primary" round :disabled="!draft.trim()" @click="submitMessage">
            留下
          </CgxButton>
        </div>
      </div>

      <div class="msg-bar" v-reveal="60">
        <CgxSegmented v-model="messageFilter" :options="[...messageFilters]" round size="sm" />
        <span class="msg-count">{{ filteredMessages.length }} 条</span>
      </div>

      <div class="msg-list">
        <article
          v-for="(msg, i) in filteredMessages"
          :key="msg.id"
          v-reveal="i * 55"
          class="msg-card"
        >
          <div class="msg-head">
            <CgxAvatar size="md">
              <template #fallback>{{ msg.avatar }}</template>
            </CgxAvatar>
            <div class="msg-meta">
              <strong>{{ msg.author }}</strong>
              <span>{{ msg.role }} · {{ msg.datetime }}</span>
            </div>
            <div class="msg-tags">
              <CgxTag v-for="tag in msg.tags" :key="tag" size="sm" plain type="primary">{{
                tag
              }}</CgxTag>
            </div>
          </div>
          <p class="msg-content">{{ msg.content }}</p>
          <div v-if="msg.reply" class="msg-reply">
            <strong>{{ msg.reply.author }}</strong>
            <span>{{ msg.reply.content }}</span>
            <em>{{ msg.reply.datetime }}</em>
          </div>
          <div class="msg-foot">
            <button
              type="button"
              class="like-btn"
              :class="{ 'is-liked': liked.includes(msg.id) }"
              @click="toggleLike(msg.id)"
            >
              <CgxIcon name="heart" :size="14" />
              <span>{{ msg.likes }}</span>
            </button>
            <span class="msg-hint">点一下，就像说了一声「我记得」</span>
          </div>
        </article>

        <CgxEmpty v-if="!filteredMessages.length" description="这里还没有话，你可以先说一句" />
      </div>
    </section>

    <footer class="memorial-foot">
      <CgxDivider />
      <p>酉水边 · 杉树坳 · 名字与地名都做过处理</p>
      <p class="foot-small">页面里的照片都是用 SVG 现画的，不联网也能看</p>
    </footer>

    <CgxBacktop target=".memorial-scroll .cgx-scrollbar__view" :visibility-height="300" />
  </div>
  </CgxScrollView>
</template>

<style scoped>
/* ---------------- 基础 ---------------- */

/* 滚动容器撑满视口；原生滚动条由 CgxScrollbar 接管 */
.memorial-scroll {
  height: 100dvh;
  overflow: hidden;
}

.memorial {
  --m-tint: 24, 20, 14;
  position: relative;
  width: 100%;
  max-width: none;
  margin: 0;
  padding: 0 clamp(16px, 2.4vw, 44px) 40px;
  /* 弹幕 / 视差层横向溢出时只裁切，既不出横向滚动条，也不影响 sticky */
  overflow-x: clip;
  color: var(--cgx-color-text);
}

.memorial[data-mood='dusk'] {
  --m-tint: 22, 18, 42;
}

.memorial[data-mood='lamp'] {
  --m-tint: 52, 32, 12;
}

/* 阅读进度 */
.read-bar {
  position: sticky;
  top: 0;
  z-index: 30;
  height: 3px;
  background: transparent;
  pointer-events: none;
}

.read-bar span {
  display: block;
  height: 100%;
  border-radius: 0 3px 3px 0;
  background: linear-gradient(90deg, var(--cgx-color-primary), var(--cgx-color-warning));
  box-shadow: 0 0 10px var(--cgx-color-primary);
  transition: width 0.12s linear;
}

/* 滚动进入动画 */
.reveal {
  opacity: 0;
  transform: translateY(20px) scale(0.99);
  transition:
    opacity 0.7s var(--cgx-ease-out),
    transform 0.7s var(--cgx-ease-out);
  /* 这里故意不写 will-change：
     它会让元素长期独占一个合成层，而 .reveal 在动画结束后不会移除，
     于是层一直挂着。层边缘在「1px 边框 + 线性渐变 + 圆角」的卡片上会出现
     一条 1px 的暗缝（看起来像卡片边上多了一条竖线）。
     opacity / transform 的过渡本身就会触发合成层提升，不需要这个提示。 */
}

.reveal.is-in {
  opacity: 1;
  transform: none;
}

/* ---------------- 首屏 ---------------- */

.hero {
  position: relative;
  /* 首屏 SVG 背景要够高，宽屏下才不会被压成一条 */
  min-height: clamp(520px, 62vh, 760px);
  margin-top: -3px;
  padding: clamp(56px, 6vw, 96px) clamp(24px, 4vw, 72px) clamp(64px, 7vw, 104px);
  border-radius: 0 0 var(--cgx-radius-lg) var(--cgx-radius-lg);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: center;
  isolation: isolate;
}

.hero-photo {
  position: absolute;
  inset: -6% -2% -6% -2%;
  z-index: -3;
  transition: transform 0.15s linear;
}

.hero-photo :deep(svg) {
  width: 100%;
  height: 100%;
  display: block;
}

.hero-veil {
  position: absolute;
  inset: 0;
  z-index: -2;
  background:
    radial-gradient(120% 90% at 20% 10%, rgba(var(--m-tint), 0.12), transparent 60%),
    linear-gradient(180deg, rgba(28, 22, 14, 0.28), rgba(28, 22, 14, 0.72));
  transition: background 0.6s var(--cgx-ease);
}

.hero-glow {
  position: absolute;
  right: -60px;
  top: -40px;
  width: 320px;
  height: 320px;
  z-index: -1;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 226, 168, 0.55), transparent 66%);
  filter: blur(6px);
  animation: breathe 7s ease-in-out infinite;
}

.hero-motes {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
}

.mote {
  position: absolute;
  width: var(--mote-size, 4px);
  height: var(--mote-size, 4px);
  border-radius: 50%;
  background: rgba(255, 240, 205, 0.85);
  box-shadow: 0 0 8px rgba(255, 236, 190, 0.7);
  animation-name: drift;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
}

.hero-inner {
  position: relative;
  max-width: 660px;
  color: #fdf6e8;
}

.hero-eyebrow {
  margin: 0 0 14px;
  font-size: var(--cgx-font-size-sm);
  letter-spacing: 0.22em;
  text-transform: uppercase;
  opacity: 0.82;
  animation: fadeUp 0.9s var(--cgx-ease-out) both;
}

.hero-title {
  margin: 0 0 12px;
  font-family: var(--cgx-font-display);
  font-size: clamp(32px, 5.2vw, 52px);
  font-weight: 600;
  line-height: 1.18;
  letter-spacing: 0.06em;
  text-shadow: 0 2px 22px rgba(30, 20, 8, 0.45);
}

.hero-title .char {
  display: inline-block;
  animation: charIn 0.9s var(--cgx-ease-out) both;
}

.hero-sub {
  margin: 0 0 18px;
  font-size: var(--cgx-font-size-md);
  opacity: 0.9;
  animation: fadeUp 0.9s var(--cgx-ease-out) 0.85s both;
}

.hero-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 22px;
  animation: fadeUp 0.9s var(--cgx-ease-out) 1s both;
}

/* 首屏压着照片，照片本身亮度不可控：
 * 组件默认是浅色主题配色（深棕 / 深绿 / 深金），在这儿和背景融成一片。
 * 所以不靠照片变暗，而是给标签自己垫一层深色底 + 浅色字，对比度就稳了。 */
.hero-tags :deep(.cgx-tag.cgx-is-plain) {
  --cgx-tag-color: #f8f1e2;
  --cgx-tag-bg: rgba(20, 16, 11, 0.52);
  --cgx-tag-border: rgba(255, 246, 232, 0.3);
  backdrop-filter: blur(6px);
  font-weight: 500;
}

/* 四个标签保留一点各自的色相，但都压到能看清的亮度 */
.hero-tags :deep(.cgx-tag.cgx-is-plain.cgx-tag--primary) {
  --cgx-tag-color: #f7cdb8;
  --cgx-tag-border: rgba(247, 205, 184, 0.42);
}

.hero-tags :deep(.cgx-tag.cgx-is-plain.cgx-tag--success) {
  --cgx-tag-color: #d2e3c6;
  --cgx-tag-border: rgba(210, 227, 198, 0.42);
}

.hero-tags :deep(.cgx-tag.cgx-is-plain.cgx-tag--warning) {
  --cgx-tag-color: #f2dba4;
  --cgx-tag-border: rgba(242, 219, 164, 0.42);
}

.hero-tags :deep(.cgx-tag.cgx-is-plain.cgx-tag--info) {
  --cgx-tag-color: #cfdded;
  --cgx-tag-border: rgba(207, 221, 237, 0.42);
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 26px;
  animation: fadeUp 0.9s var(--cgx-ease-out) 1.15s both;
}

/* 文字按钮默认用主色（深棕），在照片上等于没有。
 * 同样是「自己垫深底」：浅字 + 半透明深底 + 一圈细描边，仍是次要按钮的分量。 */
.hero-actions :deep(.cgx-button--text) {
  --cgx-button-color: #f8f1e2;
  --cgx-button-color-hover: #fffdf6;
  --cgx-button-bg: rgba(20, 16, 11, 0.46);
  --cgx-button-bg-hover: rgba(20, 16, 11, 0.64);
  --cgx-button-border: rgba(255, 246, 232, 0.28);
  --cgx-button-border-hover: rgba(255, 246, 232, 0.52);
  backdrop-filter: blur(6px);
}

.mood-switch {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 8px 5px 12px;
  border-radius: var(--cgx-radius-full);
  background: rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(8px);
  animation: fadeUp 0.9s var(--cgx-ease-out) 1.3s both;
}

.mood-label {
  font-size: var(--cgx-font-size-xs);
  letter-spacing: 0.18em;
  opacity: 0.7;
  margin-right: 2px;
}

.mood-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border: 0;
  border-radius: var(--cgx-radius-full);
  background: transparent;
  color: inherit;
  font-size: var(--cgx-font-size-xs);
  cursor: pointer;
  transition:
    background 0.25s var(--cgx-ease),
    transform 0.25s var(--cgx-ease);
}

.mood-btn:hover {
  background: rgba(255, 255, 255, 0.18);
  transform: translateY(-1px);
}

.mood-btn.is-active {
  background: rgba(255, 255, 255, 0.9);
  color: #4a3a20;
  font-weight: 600;
}

.hero-scroll {
  position: absolute;
  left: 50%;
  bottom: 18px;
  translate: -50% 0;
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.5);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
  color: #fdf6e8;
  cursor: pointer;
  animation: bounce 2.2s ease-in-out infinite;
}

/* 念叨：弹幕 */
.sec-whispers {
  padding-top: 24px;
}

.memorial-barrage {
  margin: 0 -4px;
  /* 弹幕轨道是绝对定位的 max-content，容器再兜一层裁切，避免撑出页面宽度 */
  max-width: calc(100% + 8px);
  overflow: hidden;
}

.memorial-barrage :deep(.cgx-barrage__item) {
  border-color: transparent;
  background: var(--cgx-color-surface);
  box-shadow: none;
  font-style: italic;
  letter-spacing: 0.02em;
  opacity: 0.7;
  transition:
    opacity 0.3s var(--cgx-ease-out),
    border-color 0.3s var(--cgx-ease-out);
}

.memorial-barrage :deep(.cgx-barrage__item:hover) {
  opacity: 1;
  border-color: var(--cgx-color-primary);
}

/* ---------------- 通用区块 ---------------- */

.sec {
  padding: 34px 0 10px;
  scroll-margin-top: 24px;
}

.sec-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.sec-line {
  width: 26px;
  height: 2px;
  border-radius: 2px;
  background: linear-gradient(90deg, var(--cgx-color-primary), transparent);
}

.sec-head h2 {
  margin: 0;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-xl);
  letter-spacing: 0.08em;
}

.sec-desc {
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text);
  opacity: 0.55;
}

/* ---------------- 此刻的山上 ---------------- */

.sec-sky {
  padding-top: 26px;
}

.sky-wrap {
  width: 100%;
}

/* 数字 */
.sec-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(148px, 1fr));
  gap: 12px;
}

.stat-card {
  padding: 16px 18px;
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-lg);
  background:
    linear-gradient(180deg, var(--cgx-color-surface), var(--cgx-color-bg-soft));
  box-shadow: var(--cgx-shadow-xs);
  transition:
    transform 0.35s var(--cgx-ease-out),
    box-shadow 0.35s var(--cgx-ease-out);
}

/* .stat-card 自己的 transition 会盖掉 .reveal 的（同为单类、定义在后），
   结果是卡片没有淡入、transform 也被缩短到 0.35s。
   这里用两个类提高特异性，把 reveal 的节奏抢回来。 */
.stat-card.reveal {
  transition:
    opacity 0.7s var(--cgx-ease-out),
    transform 0.7s var(--cgx-ease-out),
    box-shadow 0.35s var(--cgx-ease-out);
}

/* 进入之后 hover 要灵敏，transform 回到 0.35s */
.stat-card.reveal.is-in {
  transition:
    opacity 0.7s var(--cgx-ease-out),
    transform 0.35s var(--cgx-ease-out),
    box-shadow 0.35s var(--cgx-ease-out);
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--cgx-shadow-md);
}

.stat-note {
  margin: 6px 0 0;
  font-size: var(--cgx-font-size-xs);
  opacity: 0.55;
}

/* ---------------- 相册 ---------------- */

.album {
  border-radius: var(--cgx-radius-lg);
}

/* 圆角与阴影只给照片本身：指示器在照片下方单独一行，不该套进卡片里 */
.album :deep(.cgx-carousel__viewport) {
  border-radius: var(--cgx-radius-lg);
  overflow: hidden;
  box-shadow: var(--cgx-shadow-md);
}

.album-slide {
  position: relative;
  width: 100%;
  height: 100%;
}

.album-photo {
  width: 100%;
  height: 100%;
}

.album-photo :deep(svg) {
  width: 100%;
  height: 100%;
  display: block;
  animation: slowZoom 12s ease-in-out infinite alternate;
}

.album-caption {
  position: absolute;
  left: 18px;
  bottom: 16px;
  /* 宽屏下别横贯整张照片，按文字长度收住 */
  max-width: min(560px, calc(100% - 36px));
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 14px;
  border-radius: var(--cgx-radius-md);
  background: rgba(24, 18, 10, 0.52);
  color: #fdf6e8;
  backdrop-filter: blur(6px);
}

.album-label {
  font-size: var(--cgx-font-size-xs);
  letter-spacing: 0.2em;
  opacity: 0.75;
}

.album-text {
  font-size: var(--cgx-font-size-sm);
  line-height: 1.5;
}

.village-card {
  margin-top: 16px;
}

/* 香与烟 */
.hero-altar {
  position: absolute;
  right: 34px;
  bottom: 54px;
  display: flex;
  align-items: flex-end;
  gap: 18px;
  color: #fdf6e8;
  animation: fadeUp 1s var(--cgx-ease-out) 1.4s both;
}

.altar-count {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  text-align: right;
}

.altar-label {
  font-size: var(--cgx-font-size-xs);
  opacity: 0.72;
  letter-spacing: 0.08em;
}

.incense {
  position: relative;
  width: 26px;
  height: 96px;
  display: flex;
  justify-content: center;
  align-items: flex-end;
}

.stick {
  width: 2px;
  height: 78px;
  border-radius: 2px;
  background: linear-gradient(180deg, #c9a227, #8a6a4a);
}

.ember {
  position: absolute;
  bottom: 76px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #ff8a4c;
  box-shadow: 0 0 12px #ff9a5c;
  animation: ember 2.6s ease-in-out infinite;
}

.smoke {
  position: absolute;
  bottom: 80px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.4);
  filter: blur(6px);
  animation: smoke 6.4s ease-in infinite;
}

.smoke:nth-child(2) {
  animation-delay: 2.1s;
}

.smoke:nth-child(3) {
  animation-delay: 4.2s;
}

/* ---------------- 一生 ---------------- */

.life {
  max-width: 1040px;
  padding: 4px 0 0;
}

.life-item {
  padding: 2px 0 14px;
}

.life-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  margin-bottom: 4px;
}

.life-desc {
  margin: 0;
  font-size: var(--cgx-font-size-sm);
  line-height: 1.8;
  opacity: 0.72;
  max-width: 62ch;
}

/* ---------------- 上山的路 ---------------- */

.trail {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}

.trail-steps {
  padding: 4px 0;
}

.trail-panel {
  position: sticky;
  top: 16px;
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-lg);
  overflow: hidden;
  background: var(--cgx-color-surface);
  box-shadow: var(--cgx-shadow-sm);
  animation: fadeUp 0.5s var(--cgx-ease-out) both;
}

.trail-photo {
  aspect-ratio: 800 / 520;
}

.trail-photo :deep(svg) {
  width: 100%;
  height: 100%;
  display: block;
}

.trail-body {
  padding: 14px 16px 16px;
}

.trail-body strong {
  display: block;
  margin-bottom: 6px;
  font-family: var(--cgx-font-display);
  letter-spacing: 0.06em;
}

.trail-body p {
  margin: 0 0 10px;
  font-size: var(--cgx-font-size-sm);
  line-height: 1.8;
  opacity: 0.75;
}

/* ---------------- 灶台 ---------------- */

.meal-intro {
  margin: 0 0 14px;
  font-size: var(--cgx-font-size-sm);
  opacity: 0.65;
}

.dish-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 10px;
}

.dish {
  padding: 12px 14px;
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  background: var(--cgx-color-bg-soft);
  transition:
    transform 0.3s var(--cgx-ease-out),
    border-color 0.3s var(--cgx-ease);
}

.dish:hover {
  transform: translateY(-3px);
  border-color: var(--cgx-color-primary-border);
}

.dish-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}

.dish-note {
  margin: 0;
  font-size: var(--cgx-font-size-xs);
  line-height: 1.7;
  opacity: 0.7;
}

.recipes {
  margin-top: 6px;
}

.recipe-body {
  margin: 0;
  font-size: var(--cgx-font-size-sm);
  line-height: 1.9;
  opacity: 0.78;
}

/* ---------------- 旧物 ---------------- */

.relic-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
  flex-wrap: wrap;
}

.relic-count {
  font-size: var(--cgx-font-size-xs);
  opacity: 0.5;
}

.relic-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(196px, 1fr));
  gap: 10px;
}

.relic-card {
  position: relative;
  padding: 14px 16px 12px;
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  background: var(--cgx-color-surface);
  overflow: hidden;
  transition:
    transform 0.35s var(--cgx-ease-out),
    box-shadow 0.35s var(--cgx-ease-out),
    border-color 0.35s var(--cgx-ease);
}

.relic-card::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(120deg, transparent 30%, rgba(255, 255, 255, 0.5), transparent 70%);
  transform: translateX(-120%);
  transition: transform 0.8s var(--cgx-ease-out);
  pointer-events: none;
}

.relic-card:hover {
  transform: translateY(-5px);
  border-color: var(--cgx-color-primary-border);
  box-shadow: var(--cgx-shadow-md);
}

.relic-card:hover::after {
  transform: translateX(120%);
}

.relic-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.relic-note {
  margin: 0 0 12px;
  font-size: var(--cgx-font-size-xs);
  line-height: 1.75;
  opacity: 0.72;
}

.relic-foot {
  display: flex;
  gap: 6px;
  font-size: var(--cgx-font-size-xs);
  opacity: 0.5;
}

/* ---------------- 她说过的话 ---------------- */

.sec-words {
  padding-top: 30px;
}

.word-card {
  position: relative;
  padding: 34px 30px 24px;
  border-radius: var(--cgx-radius-lg);
  background:
    radial-gradient(120% 120% at 10% 0%, var(--cgx-color-primary-soft), transparent 62%),
    var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  box-shadow: var(--cgx-shadow-sm);
  overflow: hidden;
}

.word-card::before {
  content: '';
  position: absolute;
  right: -50px;
  bottom: -60px;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  border: 1px solid var(--cgx-color-primary-border);
  opacity: 0.5;
  animation: spinSlow 26s linear infinite;
}

.word-quote {
  color: var(--cgx-color-primary);
  opacity: 0.6;
}

.word-text {
  margin: 10px 0 22px;
  font-family: var(--cgx-font-display);
  font-size: clamp(20px, 2.6vw, 28px);
  line-height: 1.6;
  letter-spacing: 0.04em;
  animation: quoteIn 0.7s var(--cgx-ease-out) both;
}

.word-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: var(--cgx-font-size-xs);
  opacity: 0.6;
  flex-wrap: wrap;
}

/* ---------------- 钟 ---------------- */

.clock-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 14px;
}

/* 后三个是「别处的钟」，比上面两个小一号 */
.clock-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(214px, 1fr));
  gap: 14px;
  margin-top: 14px;
}

.clock-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 24px 18px 18px;
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-lg);
  background: linear-gradient(180deg, var(--cgx-color-surface), var(--cgx-color-bg-soft));
  box-shadow: var(--cgx-shadow-xs);
  text-align: center;
}

/* 四个钟高度不一样，让说明文字都贴着卡片底部 */
.clock-card > :first-child {
  flex: 1;
  display: grid;
  place-items: center;
}

/* 文字钟默认左对齐，卡片里要居中 */
.clock-card :deep(.cgx-word-clock) {
  align-items: center;
}

.clock-card :deep(.cgx-word-clock__time),
.clock-card :deep(.cgx-word-clock__date) {
  justify-content: center;
}

.clock-note {
  margin: 0;
  font-size: 12px;
  line-height: 1.75;
  color: var(--cgx-color-text-2);
  opacity: 0.9;
}

.clock-note strong {
  display: block;
  margin-bottom: 3px;
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--cgx-color-text);
}

.clock-foot {
  margin: 18px 0 0;
  padding-top: 14px;
  border-top: 1px dashed var(--cgx-color-border);
  font-size: var(--cgx-font-size-xs);
  line-height: 1.9;
  letter-spacing: 0.04em;
  text-align: center;
  color: var(--cgx-color-text-3);
}

/* ---------------- 孙辈带她走过的路 ---------------- */

.journeys {
  margin-top: 26px;
  padding: 18px 20px 16px;
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-lg);
  background: linear-gradient(180deg, var(--cgx-color-surface), var(--cgx-color-bg-soft));
}

.journeys-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 14px;
}

.journeys-head h3 {
  margin: 0;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-md);
  letter-spacing: 0.06em;
}

.journeys-head span {
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
}

.journey-list {
  display: flex;
  flex-direction: column;
  gap: 1px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.journey {
  display: grid;
  grid-template-columns: 88px 52px minmax(0, 1.1fr) minmax(0, 1fr);
  gap: 10px;
  align-items: baseline;
  padding: 9px 2px;
  border-bottom: 1px dashed var(--cgx-color-border);
}

.journey:last-child {
  border-bottom: 0;
}

.journey-mode {
  font-weight: 600;
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-primary);
}

.journey-year {
  font-family: var(--cgx-font-mono);
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
}

.journey-where {
  font-size: var(--cgx-font-size-sm);
}

.journey-note {
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-2);
  opacity: 0.82;
}

.journey-places {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--cgx-color-border);
}

.jp-label {
  font-size: var(--cgx-font-size-xs);
  letter-spacing: 0.16em;
  color: var(--cgx-color-text-3);
}

/* ---------------- 一年的活路 ---------------- */

.farm {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 14px;
}

.farm-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px 16px 14px;
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-lg);
  background: linear-gradient(180deg, var(--cgx-color-surface), var(--cgx-color-bg-soft));
  box-shadow: var(--cgx-shadow-xs);
}

.farm-title {
  margin: 0;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-md);
  letter-spacing: 0.06em;
}

.farm-note {
  margin: 0 0 4px;
  font-size: var(--cgx-font-size-xs);
  line-height: 1.6;
  color: var(--cgx-color-text-2);
  opacity: 0.86;
}

.farm-chart {
  width: 100%;
}

.farm-legend {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 3px 14px;
  margin: 8px 0 0;
  padding: 10px 0 0;
  border-top: 1px dashed var(--cgx-color-border);
  list-style: none;
}

.farm-legend li {
  display: flex;
  gap: 6px;
  align-items: baseline;
  min-width: 0;
  font-size: 11px;
}

.fl-month {
  flex: none;
  font-family: var(--cgx-font-mono);
  color: var(--cgx-color-text-3);
}

.fl-work {
  overflow: hidden;
  color: var(--cgx-color-text-2);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.livestock {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 6px 0 0;
  padding: 0;
  list-style: none;
}

.livestock li {
  display: grid;
  grid-template-columns: 34px minmax(0, 1fr) 32px;
  gap: 10px;
  align-items: center;
}

.lv-name {
  font-size: var(--cgx-font-size-sm);
}

.lv-bar {
  position: relative;
  display: block;
  height: 8px;
  border-radius: var(--cgx-radius-full);
  background: var(--cgx-color-surface-active);
  overflow: hidden;
}

.lv-bar span {
  display: block;
  height: 100%;
  border-radius: var(--cgx-radius-full);
  background: linear-gradient(90deg, var(--cgx-color-primary), var(--cgx-color-warning));
  transition: width 0.6s var(--cgx-ease-out);
}

.lv-num {
  font-family: var(--cgx-font-mono);
  font-size: var(--cgx-font-size-sm);
  text-align: right;
  color: var(--cgx-color-text-2);
}

/* ---------------- 她自己那一辈 ---------------- */

.siblings {
  margin-top: 18px;
  padding: 16px 18px 14px;
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-lg);
  background: var(--cgx-color-surface);
}

.siblings-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 12px;
}

.siblings-head h3 {
  margin: 0;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-md);
  letter-spacing: 0.06em;
}

.siblings-head span {
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
}

.sibling-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 8px;
}

.sibling {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 12px;
  border: 1px dashed var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  background: var(--cgx-color-surface-2);
}

.sibling.is-self {
  border-style: solid;
  border-color: var(--cgx-color-primary-border);
  background: var(--cgx-color-primary-soft);
}

.sibling strong {
  font-size: var(--cgx-font-size-sm);
  font-weight: 600;
}

.sibling.is-self strong {
  color: var(--cgx-color-primary);
}

.sibling span {
  font-size: 11px;
  color: var(--cgx-color-text-3);
}

.siblings-note {
  margin: 12px 0 0;
  font-size: var(--cgx-font-size-xs);
  line-height: 1.75;
  color: var(--cgx-color-text-2);
}

/* ---------------- 日历 ---------------- */

.days {
  display: grid;
  /* 左列按日历本身的宽度收住，剩下的都给右边，避免日历缩在一角、中间空一大块 */
  grid-template-columns: minmax(0, 320px) minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}

.days-calendar {
  /* 组件默认 max-width: 320px，这里要跟着列宽走，否则窄屏右边会空一条 */
  width: 100%;
  max-width: none;
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-lg);
  overflow: hidden;
}

/* 只给未选中的格子染主色；选中格交给组件自己反色 */
.days-calendar :deep(.cgx-calendar__cell:not(.cgx-is-selected) .cgx-calendar__day-extra) {
  color: var(--cgx-color-primary);
  font-size: 10px;
  line-height: 1;
}

.days-calendar :deep(.cgx-calendar__day-extra) {
  font-size: 10px;
  line-height: 1;
}

.days-side {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.day-card {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 16px 18px;
  border-radius: var(--cgx-radius-lg);
  background: var(--cgx-color-primary-soft);
  border: 1px solid var(--cgx-color-primary-border);
  animation: fadeUp 0.5s var(--cgx-ease-out) both;
}

.day-mark {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  flex: none;
  border-radius: 50%;
  background: var(--cgx-color-primary);
  color: var(--cgx-color-text-inverse);
  font-family: var(--cgx-font-display);
}

.day-card p {
  margin: 0;
  font-size: var(--cgx-font-size-sm);
  line-height: 1.8;
}

.day-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.day-item {
  display: flex;
  gap: 10px;
  padding: 9px 12px;
  border: 1px solid transparent;
  border-radius: var(--cgx-radius-md);
  background: var(--cgx-color-bg-soft);
  color: inherit;
  text-align: left;
  font-size: var(--cgx-font-size-sm);
  cursor: pointer;
  transition:
    background 0.25s var(--cgx-ease),
    transform 0.25s var(--cgx-ease),
    border-color 0.25s var(--cgx-ease);
}

.day-item:hover {
  transform: translateX(3px);
  border-color: var(--cgx-color-border-strong);
}

.day-item.is-active {
  background: var(--cgx-color-primary-soft);
  border-color: var(--cgx-color-primary-border);
}

.day-item-key {
  flex: none;
  font-family: var(--cgx-font-mono);
  font-size: var(--cgx-font-size-xs);
  opacity: 0.6;
  padding-top: 2px;
}

.day-item-text {
  opacity: 0.78;
  line-height: 1.7;
}

/* ---------------- 我们仨 ---------------- */

.family-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 12px;
}

.family-card {
  padding: 16px 18px;
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-lg);
  background: var(--cgx-color-surface);
  transition:
    transform 0.35s var(--cgx-ease-out),
    box-shadow 0.35s var(--cgx-ease-out);
}

.family-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--cgx-shadow-md);
}

.family-card.is-active {
  border-color: var(--cgx-color-success);
}

.family-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.family-head strong {
  display: block;
  font-size: var(--cgx-font-size-md);
}

.family-relation {
  font-size: var(--cgx-font-size-xs);
  opacity: 0.55;
}

.family-quote {
  margin: 0 0 8px;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-md);
  line-height: 1.7;
  color: var(--cgx-color-primary);
}

.family-note {
  margin: 0 0 12px;
  font-size: var(--cgx-font-size-xs);
  line-height: 1.85;
  opacity: 0.7;
}

.family-foot {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: var(--cgx-font-size-xs);
  opacity: 0.55;
}

.tree {
  margin-top: 16px;
  padding: 16px 18px;
  border-radius: var(--cgx-radius-lg);
  background: var(--cgx-color-bg-soft);
  border: 1px dashed var(--cgx-color-border-strong);
}

.tree-root {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.tree-node {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: var(--cgx-font-size-sm);
}

.tree-node.is-root {
  font-weight: 600;
  color: var(--cgx-color-primary);
}

.tree-child {
  position: relative;
  margin-left: 18px;
  padding-left: 16px;
  border-left: 1px solid var(--cgx-color-border-strong);
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 2px;
  padding-bottom: 2px;
}

.tree-child::before {
  content: '';
  position: absolute;
  left: 0;
  top: 14px;
  width: 12px;
  height: 1px;
  background: var(--cgx-color-border-strong);
}

.tree-leaf-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tree-leaf {
  padding: 3px 10px;
  border-radius: var(--cgx-radius-full);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  font-size: var(--cgx-font-size-xs);
  opacity: 0.8;
  transition:
    transform 0.25s var(--cgx-ease),
    border-color 0.25s var(--cgx-ease);
}

.tree-leaf:hover {
  transform: translateY(-2px);
  border-color: var(--cgx-color-primary-border);
}

/* ---------------- 留言 ---------------- */

.composer {
  padding: 16px 18px;
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-lg);
  background: var(--cgx-color-surface);
  box-shadow: var(--cgx-shadow-xs);
  margin-bottom: 16px;
}

.composer-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 12px;
  flex-wrap: wrap;
}

.composer-roles {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.composer-label {
  font-size: var(--cgx-font-size-xs);
  opacity: 0.5;
  margin-right: 2px;
}

.role-btn {
  padding: 4px 12px;
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-full);
  background: transparent;
  color: inherit;
  font-size: var(--cgx-font-size-xs);
  cursor: pointer;
  transition:
    background 0.25s var(--cgx-ease),
    border-color 0.25s var(--cgx-ease),
    transform 0.25s var(--cgx-ease);
}

.role-btn:hover {
  transform: translateY(-1px);
  border-color: var(--cgx-color-primary-border);
}

.role-btn.is-active {
  background: var(--cgx-color-primary-soft);
  border-color: var(--cgx-color-primary);
  color: var(--cgx-color-primary);
  font-weight: 600;
}

.msg-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.msg-count {
  font-size: var(--cgx-font-size-xs);
  opacity: 0.5;
}

.msg-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.msg-card {
  padding: 16px 18px;
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-lg);
  background: var(--cgx-color-surface);
  transition:
    transform 0.3s var(--cgx-ease-out),
    box-shadow 0.3s var(--cgx-ease-out);
}

.msg-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--cgx-shadow-sm);
}

.msg-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
  flex-wrap: wrap;
}

.msg-meta {
  display: flex;
  flex-direction: column;
  line-height: 1.4;
}

.msg-meta span {
  font-size: var(--cgx-font-size-xs);
  opacity: 0.55;
}

.msg-tags {
  display: flex;
  gap: 6px;
  margin-left: auto;
  flex-wrap: wrap;
}

.msg-content {
  margin: 0 0 12px;
  font-size: var(--cgx-font-size-sm);
  line-height: 1.9;
}

.msg-reply {
  margin: 0 0 12px;
  padding: 10px 12px;
  border-left: 2px solid var(--cgx-color-primary-border);
  border-radius: var(--cgx-radius-sm);
  background: var(--cgx-color-bg-soft);
  font-size: var(--cgx-font-size-sm);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.msg-reply strong {
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-primary);
}

.msg-reply em {
  font-size: var(--cgx-font-size-xs);
  font-style: normal;
  opacity: 0.5;
}

.msg-foot {
  display: flex;
  align-items: center;
  gap: 10px;
}

.like-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 12px;
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-full);
  background: transparent;
  color: inherit;
  font-size: var(--cgx-font-size-xs);
  cursor: pointer;
  transition:
    color 0.25s var(--cgx-ease),
    border-color 0.25s var(--cgx-ease),
    background 0.25s var(--cgx-ease);
}

.like-btn:hover {
  color: var(--cgx-color-danger);
  border-color: var(--cgx-color-danger);
}

.like-btn.is-liked {
  color: var(--cgx-color-danger);
  border-color: var(--cgx-color-danger);
  background: var(--cgx-color-danger-soft);
  animation: heartPop 0.45s var(--cgx-ease-out);
}

.like-btn.is-liked :deep(svg) {
  fill: currentColor;
}

.msg-hint {
  font-size: var(--cgx-font-size-xs);
  opacity: 0.4;
}

.memorial-foot {
  margin-top: 34px;
  text-align: center;
  font-size: var(--cgx-font-size-xs);
  opacity: 0.55;
  line-height: 1.9;
}

.memorial-foot p {
  margin: 6px 0;
}

.foot-small {
  opacity: 0.7;
}

/* ---------------- 动效 ---------------- */

@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes charIn {
  from {
    opacity: 0;
    transform: translateY(26px) rotate(-5deg);
    filter: blur(6px);
  }
  to {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes drift {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
    opacity: 0.15;
  }
  40% {
    opacity: 0.9;
  }
  50% {
    transform: translate3d(14px, -26px, 0) scale(1.15);
  }
  100% {
    transform: translate3d(-10px, -56px, 0) scale(0.8);
    opacity: 0;
  }
}

@keyframes breathe {
  0%,
  100% {
    opacity: 0.55;
    transform: scale(1);
  }
  50% {
    opacity: 0.9;
    transform: scale(1.08);
  }
}

@keyframes bounce {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(6px);
  }
}

@keyframes slowZoom {
  from {
    transform: scale(1);
  }
  to {
    transform: scale(1.06);
  }
}

@keyframes spinSlow {
  to {
    transform: rotate(360deg);
  }
}

@keyframes quoteIn {
  from {
    opacity: 0;
    transform: translateY(10px);
    filter: blur(4px);
  }
  to {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@keyframes heartPop {
  0% {
    transform: scale(1);
  }
  45% {
    transform: scale(1.16);
  }
  100% {
    transform: scale(1);
  }
}

@keyframes ember {
  0%,
  100% {
    opacity: 0.65;
    transform: scale(0.9);
  }
  50% {
    opacity: 1;
    transform: scale(1.15);
  }
}

@keyframes smoke {
  0% {
    opacity: 0;
    transform: translate3d(0, 0, 0) scale(0.6);
  }
  18% {
    opacity: 0.55;
  }
  60% {
    transform: translate3d(10px, -70px, 0) scale(1.2);
    opacity: 0.28;
  }
  100% {
    transform: translate3d(22px, -140px, 0) scale(1.9);
    opacity: 0;
  }
}

/* ---------------- 响应式 ---------------- */

@media (max-width: 860px) {
  .trail-photo {
    aspect-ratio: 620 / 900;
  }

  .trail,
  .days {
    grid-template-columns: minmax(0, 1fr);
  }

  /* 手机上日历要占满整行 */
  .days-calendar {
    max-width: none;
  }

  .trail-panel {
    position: static;
  }

  .hero {
    min-height: 400px;
    padding: 42px 20px 56px;
  }

  .hero-altar {
    display: none;
  }

  /* 钟：窄屏两列挤不下，单列排 */
  .clock-grid,
  .clock-row {
    grid-template-columns: minmax(0, 1fr);
  }

  .clock-card {
    padding: 20px 16px 16px;
  }

  /* 走过的路：窄屏改成两行，模式 + 年份一行，地点 + 备注一行 */
  .journey {
    grid-template-columns: 80px 1fr;
    gap: 4px 10px;
    padding: 10px 2px;
  }

  .journey-where,
  .journey-note {
    grid-column: 1 / -1;
  }

  .journey-note {
    padding-left: 2px;
  }

  .farm-legend {
    grid-template-columns: minmax(0, 1fr);
  }

  /* 相册：窄屏把说明条贴边收紧，别压住画面主体 */
  .album-caption {
    left: 12px;
    bottom: 12px;
    max-width: calc(100% - 24px);
    padding: 8px 11px;
  }

  .album-text {
    font-size: 12.5px;
  }
}

/* =========================================================================
 * 卡片配色
 * 同一组卡片按顺序轮换主题色，整页不再只有一个色：
 *   --card-accent 主色，用在顶部细线、数字、小标题上
 *   --card-tint   同色的低透明度版本，铺一层右上角的色晕
 * 颜色全部取自主题变量，切「旧相册 / 暮色 / 夜灯」时自动跟着变。
 * ========================================================================= */

.stat-card,
.clock-card,
.farm-card,
.relic-card,
.msg-card,
.family-card {
  position: relative;
  --card-accent: var(--cgx-color-primary);
  --card-tint: var(--cgx-color-primary-soft);
}

/* 轮换：赤 / 绿 / 黄 / 蓝 / 赭，一轮五个 */
.stat-card:nth-child(5n + 2),
.clock-card:nth-child(5n + 2),
.farm-card:nth-child(5n + 2),
.relic-card:nth-child(5n + 2),
.msg-card:nth-child(5n + 2) {
  --card-accent: var(--cgx-color-success);
  --card-tint: var(--cgx-color-success-soft);
}

.stat-card:nth-child(5n + 3),
.clock-card:nth-child(5n + 3),
.farm-card:nth-child(5n + 3),
.relic-card:nth-child(5n + 3),
.msg-card:nth-child(5n + 3) {
  --card-accent: var(--cgx-color-warning);
  --card-tint: var(--cgx-color-warning-soft);
}

.stat-card:nth-child(5n + 4),
.clock-card:nth-child(5n + 4),
.farm-card:nth-child(5n + 4),
.relic-card:nth-child(5n + 4),
.msg-card:nth-child(5n + 4) {
  --card-accent: var(--cgx-color-info);
  --card-tint: var(--cgx-color-info-soft);
}

.stat-card:nth-child(5n + 5),
.clock-card:nth-child(5n + 5),
.farm-card:nth-child(5n + 5),
.relic-card:nth-child(5n + 5),
.msg-card:nth-child(5n + 5) {
  --card-accent: var(--cgx-color-danger);
  --card-tint: var(--cgx-color-danger-soft);
}

/* 单独成块的卡片：各自定一个调子 */
.trail-panel {
  --card-accent: var(--cgx-color-info);
  --card-tint: var(--cgx-color-info-soft);
}

.journeys {
  --card-accent: var(--cgx-color-warning);
  --card-tint: var(--cgx-color-warning-soft);
}

.village-card {
  --card-accent: var(--cgx-color-success);
  --card-tint: var(--cgx-color-success-soft);
}

/* 底色：右上角一层色晕，往左下淡出到原来的纸色渐变 */
.stat-card,
.clock-card,
.farm-card,
.msg-card,
.family-card,
.relic-card,
.journeys,
.trail-panel {
  background:
    radial-gradient(140% 130% at 100% 0%, var(--card-tint), transparent 62%),
    linear-gradient(180deg, var(--cgx-color-surface), var(--cgx-color-bg-soft));
}

.village-card :deep(.cgx-card) {
  background:
    radial-gradient(140% 130% at 100% 0%, var(--card-tint), transparent 62%),
    var(--cgx-color-surface);
}

/* 卡片顶上那道 2px 主色细线，hover 时点亮 */
.stat-card::before,
.clock-card::before,
.farm-card::before,
.relic-card::before,
.msg-card::before,
.family-card::before {
  content: '';
  position: absolute;
  inset: 0 0 auto 0;
  height: 2px;
  border-top-left-radius: inherit;
  border-top-right-radius: inherit;
  background: linear-gradient(90deg, var(--card-accent), transparent 76%);
  opacity: 0.45;
  transition: opacity 0.35s var(--cgx-ease-out);
  pointer-events: none;
}

.stat-card:hover::before,
.clock-card:hover::before,
.farm-card:hover::before,
.relic-card:hover::before,
.msg-card:hover::before,
.family-card:hover::before {
  opacity: 1;
}

/* 卡片里的关键文字跟着主色走，一眼能分出这是哪一张 */
.stat-card :deep(.cgx-statistic__number) {
  color: var(--card-accent);
}

.clock-card .clock-note strong {
  color: var(--card-accent);
}

.farm-card .farm-title {
  color: var(--card-accent);
}

@media (prefers-reduced-motion: reduce) {
  .reveal,
  .hero-title .char,
  .hero-eyebrow,
  .hero-sub,
  .hero-tags,
  .hero-actions,
  .mood-switch,
  .word-text,
  .day-card,
  .trail-panel {
    opacity: 1 !important;
    transform: none !important;
    animation: none !important;
    transition: none !important;
    filter: none !important;
  }

  .mote,
  .hero-glow,
  .hero-scroll,
  .album-photo :deep(svg),
  .hero-altar,
  .ember,
  .smoke,
  .word-card::before {
    animation: none !important;
  }
}
</style>
