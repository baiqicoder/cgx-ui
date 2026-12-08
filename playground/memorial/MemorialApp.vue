<script setup lang="ts">
/* 「枇杷坳 · 半岭村」——用 cgx-ui 组件拼出来的纪念页
 * 内容全部来自 ./data.ts，照片是 SVG 现画的，不依赖任何外部图片。
 */
import { computed, ref } from 'vue'
import {
  CgxAvatar,
  CgxBacktop,
  CgxButton,
  CgxCalendar,
  CgxCard,
  CgxCarousel,
  CgxCarouselItem,
  CgxCountTo,
  CgxDescriptions,
  CgxDescriptionsItem,
  CgxEmpty,
  CgxIcon,
  CgxInput,
  CgxRate,
  CgxSegmented,
  CgxStep,
  CgxSteps,
  CgxTabPane,
  CgxTabs,
  CgxTag,
  CgxTimeline,
  CgxTimelineItem,
} from '../../src/index'
import {
  family,
  initialMessages,
  lifetime,
  meals,
  memoryDays,
  messageFilters,
  pathSteps,
  photos,
  recipes,
  relicKinds,
  relics,
  themeChoices,
  villageFacts,
  words,
  type MessageItem,
} from './data'

/* ---------------- 外观 ---------------- */

const mood = ref('album')

/* ---------------- 导航 ---------------- */

const scrollRef = ref<HTMLElement | null>(null)

const navs = [
  { id: 'village', label: '村子' },
  { id: 'life', label: '一生' },
  { id: 'path', label: '上山的路' },
  { id: 'kitchen', label: '灶台' },
  { id: 'family', label: '我们仨' },
  { id: 'relics', label: '旧物' },
  { id: 'words', label: '她说过的话' },
  { id: 'days', label: '日子' },
  { id: 'messages', label: '留言' },
]

function jump(id: string) {
  scrollRef.value?.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

/* ---------------- 封面 ---------------- */

const incense = ref(0)

function lightIncense() {
  incense.value += 1
}

const album = [
  { src: photos.village, caption: '村口的老枇杷树，比她大四十岁' },
  { src: photos.field, caption: '后山的田，秋收之后就是这样' },
  { src: photos.winter, caption: '冬天的屋顶，瓦上压着一层霜' },
  { src: photos.kitchen, caption: '灶房。灯泡挂在灶台上方' },
  { src: photos.trail, caption: '上山的路，走到半山亭要歇一次' },
]

const stats = computed(() => [
  { label: '在世', value: 83, suffix: ' 年' },
  { label: '到镇上', value: 11, suffix: ' 里' },
  { label: '旧物', value: relics.length, suffix: ' 件' },
  { label: '留言', value: messages.value.length, suffix: ' 条' },
])

/* ---------------- 上山的路 ---------------- */

const pathActive = ref(pathSteps.length - 1)

/* ---------------- 灶台 ---------------- */

const mealKey = ref(meals[0].key)

/* ---------------- 旧物 ---------------- */

const relicKind = ref('全部')
const relicOptions = [...relicKinds]
const filteredRelics = computed(() =>
  relicKind.value === '全部' ? relics : relics.filter((r) => r.kind === relicKind.value),
)

/* ---------------- 她说过的话 ---------------- */

const wordIndex = ref(0)
const currentWord = computed(() => words[wordIndex.value])

function nextWord() {
  if (words.length < 2) return
  let next = wordIndex.value
  while (next === wordIndex.value) next = Math.floor(Math.random() * words.length)
  wordIndex.value = next
}

/* ---------------- 日历上的日子 ---------------- */

const pad2 = (n: number) => String(n).padStart(2, '0')
const dayKey = (d: Date) => `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`

const selectedDay = ref<Date | null>(null)

const cellRender = (d: Date) => memoryDays[dayKey(d)]?.mark ?? ''

const selectedMemory = computed(() =>
  selectedDay.value ? memoryDays[dayKey(selectedDay.value)] ?? null : null,
)

const dayEntries = Object.entries(memoryDays)

/* ---------------- 留言 ---------------- */

const messages = ref<MessageItem[]>(initialMessages.map((m) => ({ ...m })))
const messageFilter = ref('全部')
const liked = ref(new Set<number>())
const draft = ref('')

const filteredMessages = computed(() =>
  messageFilter.value === '全部'
    ? messages.value
    : messages.value.filter((m) => m.role === messageFilter.value),
)

function toggleLike(m: MessageItem) {
  if (liked.value.has(m.id)) {
    liked.value.delete(m.id)
    m.likes -= 1
  } else {
    liked.value.add(m.id)
    m.likes += 1
  }
}

function publish() {
  const text = draft.value.trim()
  if (!text) return
  messages.value.unshift({
    id: Date.now(),
    author: '陈满',
    role: '我',
    avatar: '满',
    datetime: '刚刚',
    content: text,
    tags: ['新写的'],
    likes: 0,
  })
  draft.value = ''
}
</script>

<template>
  <div class="mem" :class="`mem--${mood}`">
    <div ref="scrollRef" class="mem-scroll">
      <!-- ---------------- 封面 ---------------- -->
      <header class="mem-hero">
        <img class="mem-hero-photo" :src="photos.yard" alt="外婆家的院子" />
        <div class="mem-hero-veil" />
        <div class="mem-hero-inner">
          <p class="mem-kicker">半岭村 · 枇杷坳 · 海拔 780 米</p>
          <h1>周素云</h1>
          <p class="mem-years">1936 — 2019</p>
          <p class="mem-hero-line">
            她把饭做熟，把人养大，然后坐在灶房里歇了一会儿，就没有再起来。
          </p>
          <div class="mem-hero-actions">
            <CgxButton round size="sm" @click="lightIncense">
              <CgxIcon name="heart" :size="14" />
              <span>点一支香</span>
            </CgxButton>
            <span v-if="incense" class="mem-incense">
              已经点了 {{ incense }} 支，香灰落在青砖上，风一吹就散了。
            </span>
          </div>

          <div class="mem-stats">
            <div v-for="s in stats" :key="s.label" class="mem-stat">
              <CgxCountTo
                class="mem-stat-value"
                :value="s.value"
                :duration="1400"
                :suffix="s.suffix"
              />
              <span class="mem-stat-label">{{ s.label }}</span>
            </div>
          </div>
        </div>
      </header>

      <!-- ---------------- 导航 ---------------- -->
      <nav class="mem-nav">
        <button
          v-for="n in navs"
          :key="n.id"
          type="button"
          class="mem-nav-btn"
          @click="jump(n.id)"
        >
          {{ n.label }}
        </button>
        <span class="mem-nav-spacer" />
        <button
          v-for="t in themeChoices"
          :key="t.key"
          type="button"
          class="mem-mood"
          :class="{ 'is-active': mood === t.key }"
          @click="mood = t.key"
        >
          <CgxIcon :name="t.icon" :size="13" />
          <span>{{ t.label }}</span>
        </button>
      </nav>

      <!-- ---------------- 一 · 村子 ---------------- -->
      <section id="village" class="mem-section">
        <p class="mem-eyebrow">一 · 村子</p>
        <h2>三十二户人家，最远的两户隔一条沟</h2>

        <CgxDescriptions :column="2" bordered size="sm" :label-width="72">
          <CgxDescriptionsItem v-for="f in villageFacts" :key="f.label" :label="f.label">
            {{ f.value }}
          </CgxDescriptionsItem>
        </CgxDescriptions>

        <div class="mem-album">
          <CgxCarousel height="330" :interval="5200" indicator="outside" arrows="hover">
            <CgxCarouselItem v-for="p in album" :key="p.caption">
              <figure class="mem-photo">
                <img :src="p.src" :alt="p.caption" />
                <figcaption>{{ p.caption }}</figcaption>
              </figure>
            </CgxCarouselItem>
          </CgxCarousel>
        </div>
      </section>

      <!-- ---------------- 二 · 一生 ---------------- -->
      <section id="life" class="mem-section">
        <p class="mem-eyebrow">二 · 一生</p>
        <h2>八十三年的时间，都在这一条线上</h2>

        <CgxTimeline class="mem-timeline">
          <CgxTimelineItem
            v-for="e in lifetime"
            :key="`${e.time}-${e.title}`"
            :time="e.time"
            :color="e.color"
          >
            <div class="mem-life">
              <div class="mem-life-head">
                <strong>{{ e.title }}</strong>
                <CgxTag size="sm" plain :type="e.color">{{ e.tag }}</CgxTag>
              </div>
              <p>{{ e.desc }}</p>
            </div>
          </CgxTimelineItem>
        </CgxTimeline>
      </section>

      <!-- ---------------- 三 · 上山的路 ---------------- -->
      <section id="path" class="mem-section">
        <p class="mem-eyebrow">三 · 上山的路</p>
        <h2>从村口到坟前，四十分钟</h2>
        <p class="mem-intro">点一下任意一站，就当又走了一遍。</p>

        <CgxSteps
          direction="vertical"
          :active="pathActive"
          clickable
          @change="pathActive = $event"
        >
          <CgxStep
            v-for="(s, i) in pathSteps"
            :key="s.title"
            :index="i"
            :title="s.title"
            :description="s.description"
          />
        </CgxSteps>
      </section>

      <!-- ---------------- 四 · 灶台 ---------------- -->
      <section id="kitchen" class="mem-section">
        <p class="mem-eyebrow">四 · 灶台</p>
        <h2>她在灶房待的时间，比在别处都长</h2>

        <CgxTabs v-model="mealKey" type="segment" :padded="false">
          <CgxTabPane v-for="m in meals" :key="m.key" :name="m.key" :label="m.label">
            <p class="mem-intro">{{ m.intro }}</p>
            <div class="mem-grid">
              <CgxCard v-for="d in m.dishes" :key="d.name" shadow="never" :padding="16">
                <div class="mem-dish">
                  <div class="mem-dish-text">
                    <strong>{{ d.name }}</strong>
                    <p>{{ d.note }}</p>
                  </div>
                  <CgxRate :model-value="d.stars" readonly size="sm" />
                </div>
              </CgxCard>
            </div>
          </CgxTabPane>
        </CgxTabs>

        <h3 class="mem-sub">她留下的四样做法</h3>
        <div class="mem-grid">
          <CgxCard v-for="r in recipes" :key="r.name" shadow="never" :padding="16">
            <strong>{{ r.name }}</strong>
            <p class="mem-recipe">{{ r.body }}</p>
          </CgxCard>
        </div>
      </section>

      <!-- ---------------- 五 · 我们仨 ---------------- -->
      <section id="family" class="mem-section">
        <p class="mem-eyebrow">五 · 我们仨</p>
        <h2>姐姐、我、弟弟</h2>

        <div class="mem-grid">
          <CgxCard v-for="f in family" :key="f.name" shadow="hover" hoverable>
            <template #header>
              <div class="mem-person">
                <CgxAvatar :fallback="f.avatar" :size="44" />
                <div class="mem-person-text">
                  <strong>{{ f.name }}</strong>
                  <span>{{ f.relation }}</span>
                </div>
              </div>
            </template>

            <p class="mem-quote">「{{ f.quote }}」</p>
            <p class="mem-note">{{ f.note }}</p>

            <template #footer>
              <div class="mem-person-foot">
                <CgxTag size="sm" plain>{{ f.relation }}</CgxTag>
                <span class="mem-visits">
                  来过 <CgxCountTo :value="f.visits" :duration="1200" /> 次
                </span>
              </div>
            </template>
          </CgxCard>
        </div>
      </section>

      <!-- ---------------- 六 · 旧物 ---------------- -->
      <section id="relics" class="mem-section">
        <p class="mem-eyebrow">六 · 旧物</p>
        <h2>能留下来的，都不是值钱的东西</h2>

        <CgxSegmented v-model="relicKind" :options="relicOptions" size="sm" round />

        <div class="mem-grid mem-grid--relic">
          <CgxCard v-for="r in filteredRelics" :key="r.name" shadow="never" :padding="16">
            <div class="mem-relic-head">
              <strong>{{ r.name }}</strong>
              <CgxTag size="sm" plain type="info">{{ r.kind }}</CgxTag>
            </div>
            <p class="mem-note">{{ r.note }}</p>
            <p class="mem-relic-meta">{{ r.year }} · 在{{ r.keeper }}</p>
          </CgxCard>
        </div>

        <CgxEmpty v-if="!filteredRelics.length" description="这一类旧物，一件也没留下。" size="sm" />
      </section>

      <!-- ---------------- 七 · 她说过的话 ---------------- -->
      <section id="words" class="mem-section">
        <p class="mem-eyebrow">七 · 她说过的话</p>
        <h2>不识字，但每句话都记得住</h2>

        <div class="mem-words">
          <blockquote>{{ currentWord }}</blockquote>
          <div class="mem-words-foot">
            <CgxButton round size="sm" @click="nextWord">换一句</CgxButton>
            <span class="mem-words-count">{{ wordIndex + 1 }} / {{ words.length }}</span>
          </div>
        </div>
      </section>

      <!-- ---------------- 八 · 日子 ---------------- -->
      <section id="days" class="mem-section">
        <p class="mem-eyebrow">八 · 日子</p>
        <h2>日历上有几格，是不一样的</h2>

        <div class="mem-calendar">
          <CgxCalendar v-model="selectedDay" :panel-date="selectedDay" :date-cell-render="cellRender" />

          <div class="mem-calendar-side">
            <template v-if="selectedMemory">
              <CgxTag size="sm" type="warning" plain>{{ selectedMemory.mark }}</CgxTag>
              <p class="mem-calendar-text">{{ selectedMemory.text }}</p>
            </template>
            <CgxEmpty v-else description="这一天，什么也没记下来。" size="sm" />

            <div class="mem-day-list">
              <button
                v-for="[key, item] in dayEntries"
                :key="key"
                type="button"
                class="mem-day-chip"
                @click="selectedDay = new Date(2019, Number(key.slice(0, 2)) - 1, Number(key.slice(3)))"
              >
                <span class="mem-day-mark">{{ item.mark }}</span>
                <span class="mem-day-key">{{ key.replace('-', ' / ') }}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- ---------------- 九 · 留言 ---------------- -->
      <section id="messages" class="mem-section">
        <p class="mem-eyebrow">九 · 留言</p>
        <h2>想说的话，写在这里她也听得见</h2>

        <div class="mem-msg-form">
          <CgxInput
            v-model="draft"
            type="textarea"
            :rows="3"
            :maxlength="200"
            show-count
            placeholder="写一句想对她说的…"
          />
          <div class="mem-msg-actions">
            <CgxSegmented v-model="messageFilter" :options="messageFilters" size="sm" round />
            <CgxButton type="primary" size="sm" round :disabled="!draft.trim()" @click="publish">
              写下
            </CgxButton>
          </div>
        </div>

        <div class="mem-msgs">
          <CgxCard v-for="m in filteredMessages" :key="m.id" shadow="never" :padding="16">
            <div class="mem-msg">
              <CgxAvatar :fallback="m.avatar" :size="38" />

              <div class="mem-msg-body">
                <div class="mem-msg-head">
                  <strong>{{ m.author }}</strong>
                  <CgxTag size="sm" plain>{{ m.role }}</CgxTag>
                  <span class="mem-msg-time">{{ m.datetime }}</span>
                </div>

                <p class="mem-msg-content">{{ m.content }}</p>

                <div v-if="m.reply" class="mem-msg-reply">
                  <strong>{{ m.reply.author }}</strong>
                  <span>{{ m.reply.datetime }}</span>
                  <p>{{ m.reply.content }}</p>
                </div>

                <div class="mem-msg-foot">
                  <CgxTag v-for="t in m.tags" :key="t" size="sm" plain type="info">{{ t }}</CgxTag>
                  <button
                    type="button"
                    class="mem-like"
                    :class="{ 'is-liked': liked.has(m.id) }"
                    @click="toggleLike(m)"
                  >
                    <CgxIcon name="heart" :size="13" />
                    <span>{{ m.likes }}</span>
                  </button>
                </div>
              </div>
            </div>
          </CgxCard>

          <CgxEmpty v-if="!filteredMessages.length" description="这一类，还没有人说话。" size="sm" />
        </div>
      </section>

      <!-- ---------------- 页脚 ---------------- -->
      <footer class="mem-foot">
        <p class="mem-foot-main">枇杷坳 · 半岭村</p>
        <p class="mem-foot-sub">
          故事与人物均为虚构。页面里的照片都是用 SVG 现画的，不依赖任何外部图片。
        </p>
        <p class="mem-foot-sub">用 cgx-ui 拼的：日历、时间线、步骤条、分段控件、留言卡片…</p>
        <button type="button" class="mem-foot-top" @click="jump('village')">回到开头</button>
      </footer>
    </div>

    <CgxBacktop target=".mem-scroll" :visibility-height="320" :right="26" :bottom="30" />
  </div>
</template>

<style scoped>
.mem {
  --mem-bg: #f5ede2;
  --mem-bg-2: #efe2d0;
  --mem-ink: #3a2f26;
  --mem-ink-2: #6f5d4b;
  --mem-line: rgba(58, 47, 38, 0.14);
  --mem-accent: #b06a4a;

  position: fixed;
  inset: 0;
  z-index: 20;
  background: var(--mem-bg);
  color: var(--mem-ink);
  font-family: 'Songti SC', 'Noto Serif SC', 'Source Han Serif SC', 'SimSun', serif;

  --cgx-color-surface: #fffaf3;
  --cgx-color-surface-2: #f7efe4;
  --cgx-color-bg: #f5ede2;
  --cgx-color-text: #3a2f26;
  --cgx-color-text-2: #6f5d4b;
  --cgx-color-text-3: #9a8874;
  --cgx-color-border: rgba(58, 47, 38, 0.14);
  --cgx-color-primary: #b06a4a;
}

.mem--dusk {
  --mem-bg: #2a2521;
  --mem-bg-2: #332c26;
  --mem-ink: #ece2d3;
  --mem-ink-2: #b9a894;
  --mem-line: rgba(236, 226, 211, 0.16);
  --mem-accent: #d99a6c;

  --cgx-color-surface: #322b25;
  --cgx-color-surface-2: #3b332b;
  --cgx-color-bg: #2a2521;
  --cgx-color-text: #ece2d3;
  --cgx-color-text-2: #b9a894;
  --cgx-color-text-3: #8e8071;
  --cgx-color-border: rgba(236, 226, 211, 0.16);
  --cgx-color-primary: #d99a6c;
}

.mem--lamp {
  --mem-bg: #17191b;
  --mem-bg-2: #1e2224;
  --mem-ink: #e7e1d5;
  --mem-ink-2: #a9a294;
  --mem-line: rgba(231, 225, 213, 0.14);
  --mem-accent: #e0b070;

  --cgx-color-surface: #1f2325;
  --cgx-color-surface-2: #262b2d;
  --cgx-color-bg: #17191b;
  --cgx-color-text: #e7e1d5;
  --cgx-color-text-2: #a9a294;
  --cgx-color-text-3: #7d776c;
  --cgx-color-border: rgba(231, 225, 213, 0.14);
  --cgx-color-primary: #e0b070;
}

.mem-scroll {
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  scroll-behavior: smooth;
}

/* ---------------- 封面 ---------------- */

.mem-hero {
  position: relative;
  min-height: 88vh;
  display: flex;
  align-items: flex-end;
  overflow: hidden;
}

.mem-hero-photo {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: sepia(0.24) saturate(0.86) contrast(0.98);
  transform: scale(1.02);
}

.mem-hero-veil {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(28, 20, 14, 0.16) 0%,
    rgba(28, 20, 14, 0.34) 46%,
    rgba(28, 20, 14, 0.86) 100%
  );
}

.mem-hero-inner {
  position: relative;
  width: 100%;
  max-width: 1000px;
  margin: 0 auto;
  padding: 0 32px 56px;
  color: #f7efe2;
}

.mem-kicker {
  margin: 0 0 12px;
  font-size: 13px;
  letter-spacing: 0.24em;
  opacity: 0.82;
}

.mem-hero-inner h1 {
  margin: 0;
  font-size: clamp(44px, 8vw, 82px);
  font-weight: 500;
  letter-spacing: 0.16em;
  line-height: 1.1;
}

.mem-years {
  margin: 10px 0 18px;
  font-size: 15px;
  letter-spacing: 0.3em;
  opacity: 0.86;
}

.mem-hero-line {
  margin: 0;
  max-width: 30em;
  font-size: 15px;
  line-height: 2;
  opacity: 0.9;
}

.mem-hero-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 22px;
}

.mem-incense {
  font-size: 12.5px;
  opacity: 0.78;
}

.mem-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-top: 34px;
  padding-top: 22px;
  border-top: 1px solid rgba(247, 239, 226, 0.26);
}

.mem-stat {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.mem-stat-value {
  font-size: 24px;
  letter-spacing: 0.02em;
}

.mem-stat-label {
  font-size: 12px;
  letter-spacing: 0.18em;
  opacity: 0.72;
}

/* ---------------- 导航 ---------------- */

.mem-nav {
  position: sticky;
  top: 0;
  z-index: 6;
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
  padding: 10px 20px;
  background: color-mix(in srgb, var(--mem-bg) 88%, transparent);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--mem-line);
}

.mem-nav-btn,
.mem-mood,
.mem-day-chip,
.mem-foot-top {
  font: inherit;
  cursor: pointer;
}

.mem-nav-btn {
  padding: 5px 10px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--mem-ink-2);
  font-size: 13px;
  letter-spacing: 0.08em;
}

.mem-nav-btn:hover {
  background: var(--mem-bg-2);
  color: var(--mem-ink);
}

.mem-nav-spacer {
  flex: 1;
}

.mem-mood {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 9px;
  border: 1px solid transparent;
  border-radius: 999px;
  background: transparent;
  color: var(--mem-ink-2);
  font-size: 12px;
}

.mem-mood.is-active {
  border-color: var(--mem-line);
  background: var(--mem-bg-2);
  color: var(--mem-ink);
}

/* ---------------- 版式 ---------------- */

.mem-section {
  max-width: 1000px;
  margin: 0 auto;
  padding: 72px 32px 8px;
  scroll-margin-top: 56px;
}

.mem-eyebrow {
  margin: 0 0 8px;
  font-size: 12px;
  letter-spacing: 0.3em;
  color: var(--mem-accent);
}

.mem-section h2 {
  margin: 0 0 26px;
  font-size: clamp(21px, 2.6vw, 27px);
  font-weight: 500;
  line-height: 1.5;
  letter-spacing: 0.03em;
}

.mem-sub {
  margin: 34px 0 14px;
  font-size: 15px;
  font-weight: 500;
  letter-spacing: 0.1em;
  color: var(--mem-ink-2);
}

.mem-intro {
  margin: 0 0 16px;
  font-size: 13.5px;
  line-height: 1.9;
  color: var(--mem-ink-2);
}

.mem-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 14px;
}

.mem-grid--relic {
  margin-top: 18px;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
}

/* ---------------- 相册 ---------------- */

.mem-album {
  margin-top: 28px;
}

.mem-photo {
  position: relative;
  margin: 0;
  height: 100%;
  background: #1d1712;
}

.mem-photo img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: sepia(0.2) saturate(0.9);
}

.mem-photo figcaption {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 22px 18px 12px;
  font-size: 12.5px;
  letter-spacing: 0.06em;
  color: #f6efe3;
  background: linear-gradient(180deg, transparent, rgba(24, 18, 12, 0.78));
}

/* ---------------- 一生 ---------------- */

.mem-timeline {
  margin-top: 8px;
}

.mem-life-head {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.mem-life-head strong {
  font-size: 15.5px;
  font-weight: 600;
}

.mem-life p {
  margin: 6px 0 0;
  font-size: 13.5px;
  line-height: 1.9;
  color: var(--mem-ink-2);
}

/* ---------------- 灶台 ---------------- */

.mem-dish {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.mem-dish-text strong {
  font-size: 15px;
}

.mem-dish-text p,
.mem-recipe {
  margin: 6px 0 0;
  font-size: 13px;
  line-height: 1.85;
  color: var(--mem-ink-2);
}

/* ---------------- 我们仨 ---------------- */

.mem-person {
  display: flex;
  align-items: center;
  gap: 10px;
}

.mem-person-text {
  display: flex;
  flex-direction: column;
  line-height: 1.4;
}

.mem-person-text strong {
  font-size: 15px;
}

.mem-person-text span {
  font-size: 12px;
  color: var(--mem-ink-2);
}

.mem-quote {
  margin: 0 0 10px;
  font-size: 14.5px;
  line-height: 1.85;
  color: var(--mem-accent);
}

.mem-note {
  margin: 0;
  font-size: 13px;
  line-height: 1.9;
  color: var(--mem-ink-2);
}

.mem-person-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.mem-visits {
  font-size: 12px;
  color: var(--mem-ink-2);
}

/* ---------------- 旧物 ---------------- */

.mem-relic-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.mem-relic-head strong {
  font-size: 15px;
}

.mem-relic-meta {
  margin: 10px 0 0;
  font-size: 12px;
  letter-spacing: 0.08em;
  color: var(--mem-ink-2);
}

/* ---------------- 她说过的话 ---------------- */

.mem-words {
  padding: 34px 30px 26px;
  border: 1px solid var(--mem-line);
  border-radius: 18px;
  background: var(--mem-bg-2);
}

.mem-words blockquote {
  margin: 0;
  font-size: clamp(19px, 2.6vw, 26px);
  line-height: 1.9;
  letter-spacing: 0.02em;
}

.mem-words blockquote::before {
  content: '「';
  color: var(--mem-accent);
}

.mem-words blockquote::after {
  content: '」';
  color: var(--mem-accent);
}

.mem-words-foot {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 20px;
}

.mem-words-count {
  font-size: 12px;
  letter-spacing: 0.12em;
  color: var(--mem-ink-2);
}

/* ---------------- 日子 ---------------- */

.mem-calendar {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(240px, 320px);
  gap: 20px;
  align-items: start;
}

.mem-calendar-side {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 18px;
  border: 1px solid var(--mem-line);
  border-radius: 16px;
  background: var(--mem-bg-2);
}

.mem-calendar-text {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.95;
  color: var(--mem-ink-2);
}

.mem-day-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 10px;
  border-top: 1px dashed var(--mem-line);
}

.mem-day-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 9px 4px 4px;
  border: 1px solid var(--mem-line);
  border-radius: 999px;
  background: transparent;
  color: var(--mem-ink-2);
  font-size: 12px;
}

.mem-day-chip:hover {
  border-color: var(--mem-accent);
  color: var(--mem-ink);
}

.mem-day-mark {
  display: inline-grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--mem-accent);
  color: var(--mem-bg);
  font-size: 11px;
}

/* ---------------- 留言 ---------------- */

.mem-msg-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 18px;
  border: 1px solid var(--mem-line);
  border-radius: 16px;
  background: var(--mem-bg-2);
}

.mem-msg-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.mem-msgs {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 16px;
}

.mem-msg {
  display: flex;
  gap: 12px;
}

.mem-msg-body {
  flex: 1;
  min-width: 0;
}

.mem-msg-head {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.mem-msg-head strong {
  font-size: 14.5px;
}

.mem-msg-time {
  font-size: 12px;
  color: var(--mem-ink-2);
}

.mem-msg-content {
  margin: 8px 0 0;
  font-size: 13.5px;
  line-height: 1.95;
}

.mem-msg-reply {
  margin-top: 12px;
  padding: 10px 12px;
  border-left: 2px solid var(--mem-line);
  border-radius: 0 10px 10px 0;
  background: var(--mem-bg-2);
}

.mem-msg-reply strong {
  font-size: 12.5px;
}

.mem-msg-reply span {
  margin-left: 8px;
  font-size: 12px;
  color: var(--mem-ink-2);
}

.mem-msg-reply p {
  margin: 6px 0 0;
  font-size: 13px;
  line-height: 1.85;
  color: var(--mem-ink-2);
}

.mem-msg-foot {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 12px;
}

.mem-like {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;
  padding: 3px 9px;
  border: 1px solid var(--mem-line);
  border-radius: 999px;
  background: transparent;
  color: var(--mem-ink-2);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.mem-like:hover {
  border-color: var(--mem-accent);
  color: var(--mem-accent);
}

.mem-like.is-liked {
  border-color: var(--mem-accent);
  background: color-mix(in srgb, var(--mem-accent) 16%, transparent);
  color: var(--mem-accent);
}

/* ---------------- 页脚 ---------------- */

.mem-foot {
  max-width: 1000px;
  margin: 56px auto 0;
  padding: 40px 32px 72px;
  border-top: 1px solid var(--mem-line);
  text-align: center;
}

.mem-foot-main {
  margin: 0 0 10px;
  font-size: 15px;
  letter-spacing: 0.28em;
  color: var(--mem-accent);
}

.mem-foot-sub {
  margin: 6px 0;
  font-size: 12.5px;
  line-height: 1.9;
  color: var(--mem-ink-2);
}

.mem-foot-top {
  margin-top: 18px;
  padding: 6px 16px;
  border: 1px solid var(--mem-line);
  border-radius: 999px;
  background: transparent;
  color: var(--mem-ink-2);
  font-size: 12.5px;
}

.mem-foot-top:hover {
  border-color: var(--mem-accent);
  color: var(--mem-ink);
}

/* ---------------- 组件微调 ---------------- */

.mem :deep(.cgx-card) {
  background: var(--cgx-color-surface);
}

.mem :deep(.cgx-descriptions) {
  background: var(--cgx-color-surface);
}

@media (max-width: 860px) {
  .mem-calendar {
    grid-template-columns: minmax(0, 1fr);
  }

  .mem-hero-inner,
  .mem-section,
  .mem-foot {
    padding-left: 20px;
    padding-right: 20px;
  }

  .mem-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .mem-nav {
    padding: 8px 12px;
    overflow-x: auto;
    flex-wrap: nowrap;
  }

  .mem-nav-btn,
  .mem-mood {
    white-space: nowrap;
  }
}
</style>
