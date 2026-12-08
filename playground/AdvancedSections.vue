<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import {
  CgxButton,
  CgxCascader,
  CgxColorPicker,
  CgxCommandPalette,
  CgxCountTo,
  CgxScrollbar,
  CgxScrollView,
  CgxSplitter,
  CgxSplitterPanel,
  CgxTimePicker,
  CgxTour,
  CgxTransfer,
  type CascaderOption,
  type CommandItem,
  type TransferItem,
  type TourStep,
} from '../src/index'

/* ---- 级联 ---- */
const cascade = ref<(string | number)[]>(['1990', 'summer'])
const cascadeOptions: CascaderOption[] = [
  {
    value: '1990',
    label: '1990 年代',
    children: [
      { value: 'summer', label: '夏天 · 蝉声' },
      { value: 'winter', label: '冬天 · 蜂窝煤' },
      { value: 'autumn', label: '秋天 · 晒被子' },
    ],
  },
  {
    value: '2000',
    label: '2000 年代',
    children: [
      { value: 'rain', label: '雨季' },
      { value: 'cd', label: '随身听与 CD' },
    ],
  },
  {
    value: 'now',
    label: '现在',
    children: [{ value: 'nothing', label: '只有屏幕' }],
  },
]

/* ---- 穿梭框 ---- */
const transferValue = ref<(string | number)[]>(['tape', 'letter'])
const transferData: TransferItem[] = [
  { key: 'photo', label: '泛黄的合影', description: '1993' },
  { key: 'tape', label: '一盘磁带', description: 'Side A' },
  { key: 'letter', label: '没寄出的信' },
  { key: 'ticket', label: '绿皮车票', description: '硬座' },
  { key: 'key', label: '铜钥匙' },
  { key: 'coin', label: '两枚硬币', description: '1997' },
]

/* ---- 时间 / 颜色 ---- */
const time = ref('17:42:00')
const color = ref('#8c4a3f')
const alphaColor = ref('#8c4a3fcc')

/* ---- 分栏 ---- */
const sizes = ref<number[]>([28, 44, 28])

/* ---- 引导 ---- */
const tourOpen = ref(false)
const tourSteps: TourStep[] = [
  {
    title: '这里是级联选择',
    description: '点开可以一层层往下走，也支持关键字过滤。',
    target: '#pg-anchor-cascader',
    placement: 'bottom',
  },
  {
    title: '这里是分栏',
    description: '拖动中间的细条就能调整比例，最小不会小于 10%。',
    target: '#pg-anchor-splitter',
    placement: 'bottom',
  },
  {
    title: '结束了',
    description: '没有目标元素的步骤会居中显示。',
  },
]

/* ---- 命令面板 ---- */
const paletteOpen = ref(false)
const commands: CommandItem[] = [
  { id: 'photo', label: '打开老照片', description: '1993 年的夏天', group: '文件', icon: 'photo', shortcut: '⌘P' },
  { id: 'tape', label: '播放磁带', description: 'Side A · 4 分 12 秒', group: '文件', icon: 'play' },
  { id: 'letter', label: '写一封信', description: '给十年前的自己', group: '动作', icon: 'edit' },
  { id: 'theme', label: '切换主题', description: '暖旧 / 夜航 / 褪色', group: '外观', icon: 'sun', keywords: ['dark', 'light'] },
  { id: 'rain', label: '打开雨声', description: '白噪音 40 分钟', group: '外观', icon: 'bell' },
  { id: 'about', label: '关于 cgx-ui', group: '其他', icon: 'info' },
]

const onCommand = (item: CommandItem) => {
  lastCommand.value = item.label
}
const lastCommand = ref('')

/* ⌘K / Ctrl+K 唤起 */
const onKeydown = (event: KeyboardEvent) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    paletteOpen.value = !paletteOpen.value
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))

/* 滚动条演示 */
const lines = Array.from({ length: 60 }, (_, i) => i + 1)
/* 可滚动视图演示 */
const scrollViewRef = ref<InstanceType<typeof CgxScrollView> | null>(null)
const scrollProgress = ref(0)
let feedSeed = 20
const feedRows = ref(Array.from({ length: 20 }, (_, i) => `第 ${i + 1} 条 · 往下滚会自动加载`))
const onScrollViewScroll = (state: { progress: number }) => {
  scrollProgress.value = state.progress
}
const loadMore = () => {
  feedRows.value = [
    ...feedRows.value,
    ...Array.from({ length: 10 }, (_, i) => `第 ${feedSeed + i + 1} 条 · 往下滚会自动加载`),
  ]
  feedSeed += 10
}

/* 数字滚动演示 */
const metrics = ref({ users: 3123, revenue: 128456.78, rate: 96.4 })
const reroll = () => {
  metrics.value = {
    users: 1000 + Math.round(Math.random() * 9000),
    revenue: Math.round(Math.random() * 90000000) / 100,
    rate: Math.round(Math.random() * 4000) / 100 + 60,
  }
}
</script>

<template>
  <div class="adv">
    <h2 class="adv-title">新增：高级交互</h2>
    <p class="adv-hint">
      这一组更偏「交互密度高」的场景：级联、穿梭、时间、取色、分栏、自绘滚动条、引导和命令面板。
    </p>

    <div class="adv-grid">
      <section class="adv-card" id="pg-anchor-cascader">
        <h3 class="adv-card-title">Cascader 级联选择</h3>
        <CgxCascader
          v-model="cascade"
          :options="cascadeOptions"
          filterable
          placeholder="选择一段年代"
        />
        <p class="adv-value">当前值：{{ cascade.join(' / ') || '（空）' }}</p>
      </section>

      <section class="adv-card">
        <h3 class="adv-card-title">TimePicker 时间选择</h3>
        <CgxTimePicker v-model="time" format="HH:mm:ss" />
        <p class="adv-value">当前值：{{ time || '（空）' }}</p>

        <h3 class="adv-card-title" style="margin-top: 16px">ColorPicker 取色器</h3>
        <CgxColorPicker v-model="color" />
        <p class="adv-value">当前值：{{ color || '（空）' }}</p>

        <h3 class="adv-card-title" style="margin-top: 16px">ColorPicker（带透明度）</h3>
        <CgxColorPicker v-model="alphaColor" show-alpha eyedropper />
        <p class="adv-value">当前值：{{ alphaColor || '（空）' }}（吸管需要 Chromium 95+）</p>
      </section>
    </div>

    <section class="adv-card">
      <h3 class="adv-card-title">Transfer 穿梭框</h3>
      <CgxTransfer
        v-model="transferValue"
        :data="transferData"
        :titles="['还没带走', '已经带走']"
        filterable
        :height="220"
      />
      <p class="adv-value">已选 {{ transferValue.length }} 项：{{ transferValue.join(', ') }}</p>
    </section>

    <section class="adv-card" id="pg-anchor-splitter">
      <h3 class="adv-card-title">Splitter 分栏 + Scrollbar 自绘滚动条</h3>
      <CgxSplitter v-model="sizes" :height="200" :min-size="12">
        <CgxSplitterPanel>
          <CgxScrollbar :height="200">
            <div v-for="n in lines" :key="n" class="adv-line">第 {{ n }} 行 · 拖动右侧滑块</div>
          </CgxScrollbar>
        </CgxSplitterPanel>
        <CgxSplitterPanel>
          <div class="adv-pane">中间栏 · {{ sizes[1]?.toFixed(1) }}%</div>
        </CgxSplitterPanel>
        <CgxSplitterPanel>
          <div class="adv-pane">右栏 · {{ sizes[2]?.toFixed(1) }}%</div>
        </CgxSplitterPanel>
      </CgxSplitter>
      <p class="adv-value">比例：{{ sizes.map((n) => n.toFixed(1) + '%').join(' / ') }}</p>
    </section>

    <section class="adv-card" id="pg-anchor-scroll-view">
      <h3 class="adv-card-title">ScrollView 可滚动视图 · 边缘渐隐 / 滚动进度 / 到底加载</h3>
      <div style="display: flex; gap: 8px; margin-bottom: 8px">
        <CgxButton type="primary" @click="scrollViewRef?.scrollToTop()">回到顶部</CgxButton>
        <CgxButton @click="scrollViewRef?.scrollToBottom()">滚到底部</CgxButton>
      </div>
      <CgxScrollView
        ref="scrollViewRef"
        :height="200"
        :fade-size="32"
        @scroll="onScrollViewScroll"
        @reach-bottom="loadMore"
      >
        <div v-for="row in feedRows" :key="row" class="adv-line">{{ row }}</div>
      </CgxScrollView>
      <p class="adv-value">
        滚动进度 {{ Math.round(scrollProgress * 100) }}% · 共 {{ feedRows.length }} 条（滚到底自动 +10）
      </p>
    </section>

    <section class="adv-card" id="pg-anchor-count-to">
      <h3 class="adv-card-title">CountTo 数字滚动 · roll / count / flip</h3>
      <p class="adv-hint" style="margin-bottom: 12px">
        逐位滚动用 transform 驱动，停下来才四舍五入，浮点误差不会漏到屏幕上。
      </p>
      <div class="adv-metrics">
        <div class="adv-metric">
          <span class="adv-metric-label">roll · 累计用户</span>
          <CgxCountTo :value="metrics.users" effect="roll" :duration="1600" suffix=" 人" />
        </div>
        <div class="adv-metric">
          <span class="adv-metric-label">count · 营收</span>
          <CgxCountTo
            :value="metrics.revenue"
            effect="count"
            :decimals="2"
            prefix="¥"
            easing="easeOutExpo"
          />
        </div>
        <div class="adv-metric">
          <span class="adv-metric-label">flip · 好评率</span>
          <CgxCountTo
            :value="metrics.rate"
            effect="flip"
            :decimals="1"
            suffix="%"
            easing="easeOutBack"
          />
        </div>
      </div>
      <div style="margin-top: 12px">
        <CgxButton size="sm" @click="reroll">换一批数字</CgxButton>
      </div>
    </section>

    <div class="adv-grid">
      <section class="adv-card">
        <h3 class="adv-card-title">Tour 引导</h3>
        <p class="adv-hint" style="margin-bottom: 10px">
          遮罩用超大 box-shadow 做聚光，只有目标区域是亮的。
        </p>
        <CgxButton variant="primary" @click="tourOpen = true">开始引导</CgxButton>
        <CgxTour v-model="tourOpen" :steps="tourSteps" />
      </section>

      <section class="adv-card">
        <h3 class="adv-card-title">CommandPalette 命令面板</h3>
        <p class="adv-hint" style="margin-bottom: 10px">
          按 <kbd class="adv-kbd">Ctrl</kbd> + <kbd class="adv-kbd">K</kbd> 或点下面的按钮。
        </p>
        <CgxButton @click="paletteOpen = true">打开命令面板</CgxButton>
        <p v-if="lastCommand" class="adv-value">上次执行：{{ lastCommand }}</p>
        <CgxCommandPalette v-model="paletteOpen" :items="commands" @select="onCommand" />
      </section>
    </div>
  </div>
</template>

<style scoped>
.adv {
  margin-top: 40px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.adv-title {
  margin: 0;
  font-family: var(--cgx-font-display);
  font-size: 20px;
  letter-spacing: 0.06em;
  color: var(--cgx-color-text);
}

.adv-hint {
  margin: 0;
  font-size: 12px;
  color: var(--cgx-color-text-3);
}

.adv-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 16px;
}

.adv-card {
  padding: 16px;
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-lg);
}

.adv-card-title {
  margin: 0 0 10px;
  font-family: var(--cgx-font-display);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--cgx-color-text);
}

.adv-value {
  margin: 8px 0 0;
  font-family: var(--cgx-font-mono);
  font-size: 11px;
  color: var(--cgx-color-text-3);
}

.adv-line {
  padding: 6px 12px;
  font-size: 12px;
  color: var(--cgx-color-text-2);
  border-bottom: 1px dashed var(--cgx-color-border);
}

.adv-pane {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  min-height: 180px;
  font-size: 12px;
  color: var(--cgx-color-text-3);
}

.adv-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.adv-metric {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 12px;
  background: var(--cgx-color-surface-2);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
}

.adv-metric-label {
  font-size: 11px;
  letter-spacing: 0.06em;
  color: var(--cgx-color-text-3);
}

.adv-kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 18px;
  padding: 0 5px;
  font-family: var(--cgx-font-mono);
  font-size: 10px;
  color: var(--cgx-color-text-3);
  background: var(--cgx-color-surface-2);
  border: 1px solid var(--cgx-color-border);
  border-radius: 4px;
}
</style>
