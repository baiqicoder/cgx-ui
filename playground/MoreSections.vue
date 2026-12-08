<script setup lang="ts">
import { computed, ref } from 'vue'
import type { BarcodeFormat } from '../src'
import {
  CgxAnchor,
  CgxAutocomplete,
  CgxButton,
  CgxCalendar,
  CgxCard,
  CgxCarousel,
  CgxCarouselItem,
  CgxCountdown,
  CgxDatePicker,
  CgxImage,
  CgxMenu,
  CgxMenuItem,
  CgxQRCode,
  CgxBarcode,
  CgxPinInput,
  CgxJsonViewer,
  CgxSignature,
  CgxImageCropper,
  CgxSpace,
  CgxSpin,
  CgxSubMenu,
  CgxTree,
  CgxUpload,
  CgxVirtualList,
  loading,
  message,
  type AnchorItem,
  type AutocompleteItem,
  type TreeNode,
  type UploadFile,
} from '../src/index'

/* ---------------- Spin ---------------- */
const spinning = ref(true)
const spinVariants = ['ring', 'dots', 'pulse', 'bars'] as const

const startLoading = () => {
  const l = loading('正在冲洗底片…')
  setTimeout(() => l.close(), 1600)
}

/* ---------------- VirtualList ---------------- */
const virtualItems = Array.from({ length: 10000 }, (_, i) => ({
  id: i + 1,
  title: `第 ${i + 1} 张底片`,
  date: `19${String(70 + (i % 30)).padStart(2, '0')}-0${(i % 9) + 1}-1${i % 9}`,
}))

/* ---------------- Countdown ---------------- */
const countdownTarget = ref<number>(Date.now() + 1000 * 60 * 60 * 26 + 1000 * 37)

/* ---------------- Carousel ---------------- */
const carouselSlides = [
  { title: '老屋的天井', color: 'linear-gradient(135deg, #8c4a3f, #c9a227)' },
  { title: '雨后的站台', color: 'linear-gradient(135deg, #55658c, #8e7bb5)' },
  { title: '台灯下的信', color: 'linear-gradient(135deg, #d19a6a, #d9c07a)' },
]

/* ---------------- Image ---------------- */
const svgImage = (label: string, c1: string, c2: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="640" height="400" fill="url(#g)"/><text x="50%" y="52%" font-family="serif" font-size="34" fill="rgba(255,255,255,.92)" text-anchor="middle">${label}</text></svg>`,
  )}`

const gallery = [
  svgImage('一九八七 · 夏', '#8c4a3f', '#c9a227'),
  svgImage('旧照片', '#55658c', '#8e7bb5'),
  svgImage('暮色', '#5c7d99', '#d19a6a'),
]

/* ---------------- Tree ---------------- */
const treeData: TreeNode[] = [
  {
    key: 'photos',
    label: '老照片',
    icon: 'photo',
    children: [
      { key: 'p1', label: '1987 年夏天.jpg' },
      { key: 'p2', label: '外婆家的院子.jpg' },
      {
        key: 'p3',
        label: '毕业那天',
        children: [
          { key: 'p3-1', label: '合影 01.jpg' },
          { key: 'p3-2', label: '合影 02.jpg' },
          { key: 'p3-3', label: '散场之后.jpg' },
        ],
      },
    ],
  },
  {
    key: 'letters',
    label: '信件',
    icon: 'mail',
    children: [
      { key: 'l1', label: '1993-04-12.eml' },
      { key: 'l2', label: '1993-09-30.eml' },
      { key: 'l3', label: '未寄出的那封.eml', disabled: true },
    ],
  },
  {
    key: 'songs',
    label: '磁带',
    icon: 'music',
    children: [
      { key: 's1', label: 'A 面' },
      { key: 's2', label: 'B 面' },
    ],
  },
]

const treeExpanded = ref<Array<string | number>>(['photos', 'letters'])
const treeChecked = ref<Array<string | number>>(['p1'])
const treeSelected = ref<string | number | null>('p1')

/* 大数据量树，验证虚拟滚动 */
const bigTree: TreeNode[] = Array.from({ length: 40 }, (_, i) => ({
  key: `g-${i}`,
  label: `第 ${i + 1} 卷胶卷`,
  children: Array.from({ length: 50 }, (_, j) => ({
    key: `g-${i}-${j}`,
    label: `底片 ${i + 1}-${String(j + 1).padStart(2, '0')}`,
  })),
}))
const bigTreeExpanded = ref<Array<string | number>>(bigTree.slice(0, 12).map((n) => n.key))

/* ---------------- Calendar / DatePicker ---------------- */
const pickedDate = ref<Date | null>(new Date())
const calendarDate = ref<Date | null>(new Date())

/* ---------------- Menu ---------------- */
const menuActive = ref('photos')
const menuOpen = ref<string[]>(['archive'])
const menuCollapsed = ref(false)

/* ---------------- Anchor ---------------- */
const anchorItems: AnchorItem[] = [
  { href: 'sec-spin', title: '加载' },
  { href: 'sec-virtual', title: '虚拟列表' },
  { href: 'sec-tree', title: '树' },
  { href: 'sec-form-more', title: '日期与联想' },
]

/* ---------------- Upload ---------------- */
const uploadFiles = ref<UploadFile[]>([])
const onUploadChange = (files: UploadFile[]) => {
  uploadFiles.value = files
  message.info(`已选 ${files.length} 个文件`)
}

/* ---------------- Autocomplete ---------------- */
const acValue = ref('')
const acOptions: AutocompleteItem[] = [
  { value: '老照片', description: '1,204 张' },
  { value: '老式收音机', description: '3 件' },
  { value: '老街', description: '地点' },
  { value: '老唱片', description: '56 张' },
  { value: '老屋', description: '地点' },
  { value: '外婆', description: '人物' },
]

const remoteFetch = async (kw: string): Promise<AutocompleteItem[]> => {
  await new Promise((r) => setTimeout(r, 400))
  const pool = ['春天', '夏天', '秋天', '冬天', '站台', '巷口', '信纸', '台灯']
  return pool
    .filter((p) => !kw || p.includes(kw))
    .map((p) => ({ value: p, description: '远程' }))
}

const countdownText = computed(() => new Date(countdownTarget.value).toLocaleString('zh-CN'))

/* ---------------- QRCode ---------------- */
const qrValue = ref('https://cgx-ui.dev/components/qrcode')
const qrLogo =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Crect width='16' height='16' fill='%23f7efe0'/%3E%3Ccircle cx='8' cy='8' r='5' fill='%23a83f34'/%3E%3C/svg%3E"
const qrStatus = ref<'active' | 'loading' | 'expired'>('active')

function refreshQR() {
  qrStatus.value = 'loading'
  setTimeout(() => (qrStatus.value = 'active'), 800)
}

/* ---------------- Barcode ---------------- */
const barcodeFormats: Array<{ label: string; value: BarcodeFormat; sample: string }> = [
  { label: 'Code128', value: 'CODE128', sample: 'CGX-1994-0812' },
  { label: 'Code39', value: 'CODE39', sample: 'CGX-1994' },
  { label: 'EAN-13', value: 'EAN13', sample: '6901234567892' },
  { label: 'EAN-8', value: 'EAN8', sample: '96385074' },
  { label: 'UPC-A', value: 'UPCA', sample: '036000291452' },
  { label: 'ITF-14', value: 'ITF14', sample: '12345678901231' },
]
const barcodeValue = ref('CGX-1994-0812')
const barcodeFormat = ref<BarcodeFormat>('CODE128')

function setBarcodeFormat(format: BarcodeFormat) {
  barcodeFormat.value = format
  barcodeValue.value = barcodeFormats.find((item) => item.value === format)?.sample ?? ''
}

/* ---------------- PinInput ---------------- */
const pinValue = ref('')
const pinMasked = ref('')
const pinGrouped = ref('')
const pinTip = ref('')

function onPinComplete(value: string) {
  pinTip.value = `已填满：${value}`
}

/* ---------------- JSON 查看器 ---------------- */
const jsonKeyword = ref('summer')
const jsonSample = {
  name: 'cgx-ui',
  version: '0.1.0',
  summer: 1994,
  zeroDeps: true,
  tags: ['vue3', 'design-system', 'nostalgia'],
  author: { name: '逝去的美好', links: { site: 'https://cgx-ui.dev', repo: null } },
  components: [
    { name: 'Barcode', formats: 6 },
    { name: 'JsonViewer', formats: null },
  ],
}
const jsonBroken = '{ "name": "cgx-ui", "oops": }'

function onJsonCopy(path: string) {
  message.success(`已复制路径：${path}`)
}

/* jsonBroken 是故意写错的（"oops" 后面没有值），用来演示错误态。
 * 不接 @error 弹全局 toast：它会在刚进页面时就弹一条红字，看着像 bug；
 * 解析失败的信息组件自己会在框内显示。 */

/* ---------------- 手写签名 ---------------- */
const signValue = ref('')

/* ---------------- 图片裁剪 ---------------- */
const cropSrc =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#f7d9b8"/><stop offset="1" stop-color="#8a5a44"/>' +
      '</linearGradient></defs>' +
      '<rect width="640" height="400" fill="url(#g)"/>' +
      '<circle cx="470" cy="130" r="72" fill="#fff6e6" opacity="0.85"/>' +
      '<text x="44" y="330" font-size="44" font-family="serif" fill="#fff6e6">1994</text>' +
      '</svg>',
  )
const cropResult = ref('')

function onCropChange(dataURL: string) {
  cropResult.value = dataURL
}
</script>

<template>
  <section class="pg-section">
    <h2>锚点</h2>
    <p class="pg-desc">监听滚动计算当前区块，点击平滑滚动；affix 时自动吸顶。</p>
    <div class="pg-anchor-wrap">
      <CgxAnchor :items="anchorItems" :offset="90" />
    </div>
  </section>

  <!-- 加载 -->
  <section id="sec-spin" class="pg-section">
    <h2>加载</h2>
    <p class="pg-desc">
      Spin 支持 4 种指示器与包裹遮罩；loading() 是命令式全屏加载，不需要在模板里占位。
    </p>

    <CgxSpace :size="14" wrap align="center">
      <div v-for="v in spinVariants" :key="v" class="pg-spin-box">
        <CgxSpin :variant="v" tip="" :size="'lg'" />
        <span class="pg-hint">{{ v }}</span>
      </div>

      <CgxButton @click="spinning = !spinning">
        {{ spinning ? '停止包裹加载' : '开始包裹加载' }}
      </CgxButton>
      <CgxButton type="primary" @click="startLoading">loading() 全屏</CgxButton>
    </CgxSpace>

    <div class="pg-gap">
      <CgxSpin :spinning="spinning" tip="正在读取…">
        <CgxCard title="被包裹的内容" subtitle="spinning 时自动加遮罩与降饱和">
          <p style="margin: 0">
            这一段内容在加载时会被压暗并禁止交互，加载完成后恢复。组件不改变布局，不会造成跳动。
          </p>
        </CgxCard>
      </CgxSpin>
    </div>
  </section>

  <!-- 虚拟列表 -->
  <section id="sec-virtual" class="pg-section">
    <h2>虚拟列表</h2>
    <p class="pg-desc">
      10000 条数据，固定行高 + rAF 合帧，实际只渲染视口内十几行。支持滚动到底自动 load-more。
    </p>

    <CgxCard padding="0">
      <CgxVirtualList
        :items="virtualItems"
        :item-height="56"
        :height="320"
        :has-more="false"
      >
        <template #default="{ item }">
          <div class="pg-vrow">
            <span class="pg-vrow-index">#{{ item.id }}</span>
            <span class="pg-vrow-title">{{ item.title }}</span>
            <span class="pg-vrow-date">{{ item.date }}</span>
          </div>
        </template>
      </CgxVirtualList>
    </CgxCard>
  </section>

  <!-- 倒计时 -->
  <section class="pg-section">
    <h2>倒计时</h2>
    <p class="pg-desc">目标时间：{{ countdownText }}。卡片样式适合做活动倒计时，极简样式适合内联。</p>
    <CgxSpace :size="20" wrap align="center">
      <CgxCountdown :value="countdownTarget" format="DD:HH:mm:ss" variant="card" />
      <CgxCountdown :value="countdownTarget" :units="['HH', 'mm', 'ss']" variant="simple" size="lg" />
      <CgxCountdown :duration="6000" format="HH:mm:ss" variant="default" />
    </CgxSpace>
  </section>

  <!-- 轮播 -->
  <section class="pg-section">
    <h2>轮播</h2>
    <p class="pg-desc">自动播放、循环、悬停暂停；effect="fade" 可切成淡入淡出。</p>
    <div class="pg-grid2">
      <CgxCarousel :height="220" :interval="3200">
        <CgxCarouselItem v-for="s in carouselSlides" :key="s.title">
          <div class="pg-slide" :style="{ background: s.color }">
            <span>{{ s.title }}</span>
          </div>
        </CgxCarouselItem>
      </CgxCarousel>

      <CgxCarousel :height="220" effect="fade" :interval="2800" arrows="always" show-counter>
        <CgxCarouselItem v-for="s in carouselSlides" :key="s.title">
          <div class="pg-slide" :style="{ background: s.color }">
            <span>{{ s.title }}</span>
          </div>
        </CgxCarouselItem>
      </CgxCarousel>
    </div>
  </section>

  <!-- 图片 -->
  <section class="pg-section">
    <h2>图片</h2>
    <p class="pg-desc">点击预览，支持缩放 / 旋转 / 多图切换，键盘 ← → + - 0 Esc 全部可用。</p>
    <CgxSpace :size="12" wrap>
      <CgxImage
        v-for="(src, i) in gallery"
        :key="i"
        :src="src"
        :width="180"
        :height="120"
        :preview-list="gallery"
        :alt="`老照片 ${i + 1}`"
        preview
      />
    </CgxSpace>
  </section>

  <!-- 树 -->
  <section id="sec-tree" class="pg-section">
    <h2>树</h2>
    <p class="pg-desc">
      勾选严格父子联动（可关）、半选态、键盘可达；给 height 后自动虚拟滚动。
    </p>
    <div class="pg-grid2">
      <CgxCard title="可勾选" subtitle="父子联动 + 半选">
        <CgxTree
          :data="treeData"
          checkable
          v-model:expanded-keys="treeExpanded"
          v-model:checked-keys="treeChecked"
          v-model:selected-key="treeSelected"
          default-expand-all
        />
        <template #footer>
          勾选 {{ treeChecked.length }} 项
        </template>
      </CgxCard>

      <CgxCard title="2000 节点 · 虚拟滚动" subtitle="height=240，只渲染可见行">
        <CgxTree
          :data="bigTree"
          :height="240"
          :item-height="30"
          checkable
          v-model:expanded-keys="bigTreeExpanded"
        />
      </CgxCard>
    </div>
  </section>

  <!-- 日期 -->
  <section id="sec-form-more" class="pg-section">
    <h2>日期与联想</h2>
    <p class="pg-desc">Calendar 是纯月历；DatePicker 复用它的逻辑并套上输入框与浮层。</p>
    <div class="pg-grid2">
      <CgxCard title="Calendar" subtitle="周一开头 / 可禁用日期">
        <CgxCalendar
          v-model="calendarDate"
          :first-day-of-week="1"
          :disabled-date="(d: Date) => d.getDay() === 0"
        />
      </CgxCard>

      <CgxCard title="DatePicker" subtitle="可输入、可清空、可限制范围">
        <CgxSpace direction="vertical" :size="14" style="width: 100%">
          <CgxDatePicker v-model="pickedDate" placeholder="选择一天" />
          <CgxDatePicker
            :model-value="new Date()"
            format="YYYY 年 MM 月 DD 日"
            :max-date="new Date()"
            placeholder="不能选未来"
          />
          <CgxAutocomplete
            v-model="acValue"
            :options="acOptions"
            placeholder="本地联想：试试输入「老」"
          />
          <CgxAutocomplete
            :fetch="remoteFetch"
            placeholder="远程联想：输入「天」"
          />
        </CgxSpace>
      </CgxCard>
    </div>
  </section>

  <!-- 菜单 -->
  <section class="pg-section">
    <h2>菜单</h2>
    <p class="pg-desc">支持纵向 / 横向、子菜单、折叠（只留图标，子级自动变浮层）。</p>
    <div class="pg-grid2">
      <CgxCard title="纵向 · 可折叠">
        <CgxMenu
          v-model="menuActive"
          v-model:open-keys="menuOpen"
          :collapsed="menuCollapsed"
          style="max-width: 240px"
        >
          <CgxMenuItem name="photos" icon="photo">老照片</CgxMenuItem>
          <CgxSubMenu name="archive" title="归档" icon="folder">
            <CgxMenuItem name="1993">1993 年</CgxMenuItem>
            <CgxMenuItem name="1997">1997 年</CgxMenuItem>
          </CgxSubMenu>
          <CgxMenuItem name="letters" icon="mail" :badge="3">信件</CgxMenuItem>
          <CgxMenuItem name="songs" icon="music">磁带</CgxMenuItem>
        </CgxMenu>
        <template #footer>
          <CgxButton size="sm" @click="menuCollapsed = !menuCollapsed">
            {{ menuCollapsed ? '展开' : '折叠' }}
          </CgxButton>
        </template>
      </CgxCard>

      <CgxCard title="横向">
        <CgxMenu v-model="menuActive" mode="horizontal">
          <CgxMenuItem name="photos" icon="photo">照片</CgxMenuItem>
          <CgxMenuItem name="letters" icon="mail">信件</CgxMenuItem>
          <CgxSubMenu name="more" title="更多" icon="more">
            <CgxMenuItem name="songs">磁带</CgxMenuItem>
            <CgxMenuItem name="film">胶卷</CgxMenuItem>
          </CgxSubMenu>
        </CgxMenu>
      </CgxCard>
    </div>
  </section>

  <!-- 上传 -->
  <section class="pg-section">
    <h2>上传</h2>
    <p class="pg-desc">
      拖拽 / 点击选择、大小与数量限制、XHR 真实进度、失败重试；不传 action 时只收集文件，交给外部处理。
    </p>
    <CgxUpload
      drag
      multiple
      :limit="5"
      :max-size="10"
      tip="单个文件不超过 10 MB，最多 5 个"
      accept="image/*,.pdf"
      @change="onUploadChange"
    />
  </section>

  <section class="pg-section">
    <h2>二维码</h2>
    <p class="pg-desc">
      内置编码器，不依赖第三方包；SVG 渲染、中心 logo、失效遮罩、导出 PNG。
    </p>
    <CgxSpace wrap :size="24" align="start">
      <CgxQRCode :value="qrValue" :size="132">普通码</CgxQRCode>
      <CgxQRCode value="https://cgx-ui.dev" :size="132" level="H" :icon="qrLogo">
        带 logo（H 级纠错）
      </CgxQRCode>
      <CgxQRCode value="https://cgx-ui.dev" :size="132" color="#7a2f28" bg-color="#f7efe0">
        自定义配色
      </CgxQRCode>
      <CgxQRCode
        :value="qrValue"
        :size="132"
        :status="qrStatus"
        @refresh="refreshQR"
      >
        失效后点一下刷新
      </CgxQRCode>
      <CgxQRCode :value="qrValue" :size="132" status="loading">生成中</CgxQRCode>
    </CgxSpace>
  </section>

  <section class="pg-section">
    <h2>条形码</h2>
    <p class="pg-desc">
      内置 Code128 / Code39 / EAN-13 / EAN-8 / UPC-A / ITF-14 编码器，零依赖；SVG 渲染不会糊。
      商品码少一位会自动补校验位，保护条会自动加长。
    </p>
    <CgxSpace direction="vertical" :size="16" align="start">
      <CgxSpace wrap :size="8" align="center">
        <CgxButton
          v-for="fmt in barcodeFormats"
          :key="fmt.value"
          size="sm"
          :type="barcodeFormat === fmt.value ? 'primary' : 'default'"
          @click="setBarcodeFormat(fmt.value)"
        >
          {{ fmt.label }}
        </CgxButton>
        <CgxInput v-model="barcodeValue" size="sm" style="width: 220px" placeholder="输入条码内容" />
      </CgxSpace>
      <CgxSpace wrap :size="20" align="end">
        <CgxBarcode :value="barcodeValue" :format="barcodeFormat" :height="64" bordered />
        <CgxBarcode value="6901234567892" format="EAN13" :height="64" :width="2.4" bordered />
        <CgxBarcode value="96385074" format="EAN8" :height="64" :width="2.4" bordered />
        <CgxBarcode value="036000291452" format="UPCA" :height="64" :width="2.4" bordered />
        <CgxBarcode value="12345678901231" format="ITF14" :height="64" :width="2" bordered />
        <CgxBarcode
          value="CGX-1994"
          format="CODE39"
          :height="64"
          color="#7a2f28"
          bg-color="#f7efe0"
          bordered
        />
      </CgxSpace>
    </CgxSpace>
  </section>

  <section class="pg-section">
    <h2>验证码输入</h2>
    <p class="pg-desc">
      逐格输入、自动跳格、粘贴整段自动分发、退格回退；支持数字过滤、密码遮罩、分组分隔符与状态色。
    </p>
    <CgxSpace wrap :size="24" align="center">
      <CgxSpace direction="vertical" :size="6" align="start">
        <CgxPinInput v-model="pinValue" :length="4" @complete="onPinComplete" />
        <span class="pg-tip">{{ pinTip || '输入满 4 位会触发 complete' }}</span>
      </CgxSpace>
      <CgxPinInput v-model="pinGrouped" :length="6" :group-size="3" size="lg" />
      <CgxPinInput v-model="pinMasked" :length="6" type="number" mask size="lg" status="error" />
      <CgxPinInput model-value="1234" :length="4" size="sm" disabled />
    </CgxSpace>
  </section>

  <section class="pg-section">
    <h2>JSON 查看器</h2>
    <p class="pg-desc">
      零依赖的 JSON 树：可折叠、可搜索高亮、点键名复制路径，节点数 / 层数 / 体积一眼看清。
    </p>
    <CgxSpace direction="vertical" :size="14" align="start" style="width: 100%">
      <CgxJsonViewer
        :data="jsonSample"
        :deep="2"
        :highlight="jsonKeyword"
        :max-height="320"
        @copy="onJsonCopy"
      />
      <CgxSpace wrap :size="8" align="center">
        <CgxInput v-model="jsonKeyword" size="sm" style="width: 200px" placeholder="高亮关键字，如 summer" />
        <CgxButton size="sm" @click="jsonKeyword = ''">清空关键字</CgxButton>
      </CgxSpace>
      <div class="pg-json-broken">
        <span class="pg-tip">
          下面这段是故意写错的 JSON（<code>"oops"</code> 后面没有值），用来看错误态：框内会直接提示解析失败。
        </span>
        <CgxJsonViewer :json="jsonBroken" :max-height="120" />
      </div>
    </CgxSpace>
  </section>

  <section class="pg-section">
    <h2>手写签名</h2>
    <p class="pg-desc">
      Canvas 手写，支持撤销 / 清空，导出时自动裁掉四周空白；v-model 直接拿到 dataURL，可直接提交。
    </p>
    <CgxSpace wrap :size="24" align="start">
      <CgxSignature v-model="signValue" :width="420" :height="180" bg-color="#fffdf8" />
      <CgxSpace direction="vertical" :size="6" align="start">
        <span class="pg-tip">{{ signValue ? '已生成签名图' : '在上面签个字试试' }}</span>
        <img v-if="signValue" :src="signValue" class="pg-sign-preview" alt="签名预览" />
      </CgxSpace>
    </CgxSpace>
  </section>

  <section class="pg-section">
    <h2>图片裁剪</h2>
    <p class="pg-desc">
      拖动裁剪框、拖四角改大小、滚轮或滑杆缩放图片；支持固定比例、圆形裁剪和自定义导出尺寸。
    </p>
    <CgxSpace wrap :size="24" align="start">
      <div style="width: 360px">
        <CgxImageCropper
          :src="cropSrc"
          :aspect-ratio="1"
          :height="260"
          :output-width="320"
          crossorigin=""
          @change="onCropChange"
        />
      </div>
      <CgxSpace direction="vertical" :size="6" align="start">
        <span class="pg-tip">裁剪结果</span>
        <img v-if="cropResult" :src="cropResult" class="pg-crop-preview" alt="裁剪结果" />
      </CgxSpace>
    </CgxSpace>
  </section>
</template>

<style>
.pg-anchor-wrap {
  display: inline-block;
  min-width: 160px;
  padding: 8px 14px 8px 4px;
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
}

.pg-spin-box {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  min-width: 64px;
  padding: 10px 8px;
  background: var(--cgx-color-surface-2);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
}

.pg-vrow {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  height: 100%;
  padding: 0 16px;
  border-bottom: 1px solid var(--cgx-color-border);
}

.pg-vrow-index {
  flex: none;
  width: 58px;
  font-family: var(--cgx-font-mono);
  font-size: 11px;
  color: var(--cgx-color-text-3);
}

.pg-vrow-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  color: var(--cgx-color-text);
}

.pg-vrow-date {
  flex: none;
  font-family: var(--cgx-font-mono);
  font-size: 11px;
  color: var(--cgx-color-text-3);
}

.pg-slide {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

.pg-slide span {
  font-family: var(--cgx-font-display);
  font-size: 22px;
  letter-spacing: 0.14em;
  color: rgba(255, 255, 255, 0.94);
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.35);
}

.pg-sign-preview {
  max-width: 260px;
  padding: 6px 10px;
  background: #fffdf8;
  border: 1px dashed var(--cgx-color-border-2);
  border-radius: var(--cgx-radius-sm);
}

.pg-json-broken {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
}

.pg-json-broken .pg-tip {
  font-size: 12px;
  line-height: 1.7;
  color: var(--cgx-color-text-3);
}

.pg-json-broken code {
  padding: 1px 5px;
  border-radius: var(--cgx-radius-sm);
  background: var(--cgx-color-surface-2);
  font-family: var(--cgx-font-mono);
  font-size: 11.5px;
}

.pg-crop-preview {
  width: 160px;
  height: 160px;
  object-fit: cover;
  background: #fffdf8;
  border: 1px solid var(--cgx-color-border-2);
  border-radius: var(--cgx-radius-sm);
}
</style>
