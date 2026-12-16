<script setup lang="ts">
import { ref } from 'vue'
import {
  CgxAffix,
  CgxAlert,
  CgxAnalogClock,
  CgxAnchor,
  CgxAutocomplete,
  CgxAvatar,
  CgxBreadcrumb,
  CgxBreadcrumbItem,
  CgxButton,
  CgxCalendar,
  CgxCard,
  CgxCarousel,
  CgxCarouselItem,
  CgxCascader,
  CgxColorPicker,
  CgxCommandPalette,
  CgxCountTo,
  CgxCountdown,
  CgxDatePicker,
  CgxDescriptions,
  CgxDescriptionsItem,
  CgxDigitalClock,
  CgxForm,
  CgxFlipClock,
  CgxFormItem,
  CgxImage,
  CgxInput,
  CgxInputNumber,
  CgxMenu,
  CgxMenuItem,
  CgxPopconfirm,
  CgxPopover,
  CgxRate,
  CgxResult,
  CgxRingClock,
  CgxScrollbar,
  CgxScrollView,
  CgxSegmented,
  CgxSelect,
  CgxSlider,
  CgxSpin,
  CgxSplitter,
  CgxSplitterPanel,
  CgxStatistic,
  CgxStep,
  CgxSteps,
  CgxSubMenu,
  CgxTable,
  CgxTimePicker,
  CgxTour,
  CgxTransfer,
  CgxTree,
  CgxUpload,
  CgxVirtualList,
  CgxWatermark,
  CgxWordClock,
  /* 本轮新增 */
  CgxRow,
  CgxCol,
  CgxFlex,
  CgxLayout,
  CgxHeader,
  CgxSider,
  CgxContent,
  CgxFooter,
  CgxPageHeader,
  CgxTitle,
  CgxText,
  CgxParagraph,
  CgxLink,
  CgxList,
  CgxTreeSelect,
  CgxDateRangePicker,
  CgxMentions,
  CgxAvatarGroup,
  CgxFloatButton,
  CgxTagInput,
  CgxComment,
  CgxHighlight,
  CgxCopyText,
  CgxEllipsis,
  CgxMarquee,
  CgxTimeRangePicker,
  CgxQRCode,
  CgxBarcode,
  CgxPinInput,
  CgxJsonViewer,
  CgxSignature,
  CgxImageCropper,
  CgxKbd,
  CgxCodeBlock,
  type CascaderOption,
  type SliderValue,
  type TransferItem,
  type TreeNode,
} from '../src/index'

const seg = ref('a')
const num = ref<number | null>(3)
const single = ref<SliderValue>(40)
const range = ref<SliderValue>([20, 80])
const rate = ref(3.5)
const step = ref(1)
const form = ref({ name: '', city: '' })

/* JSON 查看器 / 裁剪用到的数据 */
const smokeJson = '{"name":"cgx-ui","tags":["summer","1994"],"meta":{"ok":true,"score":9.5,"none":null}}'
const smokeData = {
  name: '逝去的美好',
  summer: 1994,
  list: [
    { id: 1, title: '旧电视' },
    { id: 2, title: '磁带' },
  ],
  nested: { deep: { deeper: ['a', 'b'] } },
}
/** 1x1 透明 PNG，避免冒烟测试依赖网络 */
const smokeImage =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

const cascadeValue = ref<(string | number)[]>(['1990', 'summer'])
const cascadeOptions: CascaderOption[] = [
  {
    value: '1990',
    label: '1990 年代',
    children: [
      { value: 'summer', label: '夏天' },
      { value: 'winter', label: '冬天' },
    ],
  },
  {
    value: '2000',
    label: '2000 年代',
    children: [{ value: 'rain', label: '雨季' }],
  },
]

const transferValue = ref<(string | number)[]>(['b'])
const transferData: TransferItem[] = [
  { key: 'a', label: '旧照片' },
  { key: 'b', label: '磁带' },
  { key: 'c', label: '信纸' },
]

const timeValue = ref('09:30:00')
const colorValue = ref('#8c4a3f')
const splitSizes = ref<number[]>([50, 50])
const tourOpen = ref(false)
const paletteOpen = ref(false)

const columns = [
  { key: 'name', title: '名字', sortable: true },
  { key: 'year', title: '年份', width: 100 },
]
const data = Array.from({ length: 200 }, (_, i) => ({ name: `照片 ${i}`, year: 1990 + (i % 30) }))

/* 固定列 + 可拖拽列宽 */
const fixedColumns = [
  { key: 'name', title: '名字', width: 160, fixed: 'left' as const },
  { key: 'year', title: '年份', width: 120, sortable: true },
  { key: 'note', title: '备注' },
  { key: 'op', title: '操作', width: 100, fixed: 'right' as const },
]

/* 懒加载树 */
const lazyTree: TreeNode[] = [
  { key: 'lz1', label: '懒加载 1' },
  { key: 'lz2', label: '懒加载 2' },
]
const loadLazy = async (node: TreeNode) => {
  node.children = [{ key: `${String(node.key)}-c`, label: '子节点' }]
}

const tree: TreeNode[] = [
  {
    key: 'a',
    label: '照片',
    children: [
      { key: 'a1', label: '夏天.jpg' },
      { key: 'a2', label: '冬天.jpg' },
    ],
  },
]
const treeExpanded = ref<Array<string | number>>(['a'])
/** 时钟组件用固定时间，SSR 输出才稳定、断言才有确定值 */
const clockAt = new Date(2026, 11, 9, 15, 42, 18)

const treeChecked = ref<Array<string | number>>(['a1'])
const menuActive = ref('m1')
const virtualItems = Array.from({ length: 500 }, (_, i) => `第 ${i + 1} 行`)
const anchorItems = [{ href: 'sec-a', title: '区块 A' }]

/* 本轮新增组件的状态 */
const listData = [{ name: '1993 · 夏' }, { name: '1994 · 秋' }, { name: '1996 · 冬' }]
const treeSelectValue = ref<string | number | null>('a1')
const rangeValue = ref<[Date, Date] | null>(null)
const mentionValue = ref('')

/* 细节增强组件 */
const pinValue = ref('12')
const tagInputValue = ref<string[]>(['旧照片', '磁带'])
const timeRangeValue = ref<[string, string] | null>(['09:30:00', '17:45:00'])
</script>

<template>
  <div class="smoke">
    <CgxAlert type="success" title="标题" description="描述" closable />
    <CgxAlert type="danger" effect="soft" description="只有描述" />
    <CgxResult status="404" title="找不到" subtitle="副标题" />
    <CgxStatistic title="统计" :value="1234" separator suffix="张" />
    <CgxCountTo :value="3123" effect="roll" :decimals="1" prefix="¥" suffix="人" />
    <CgxCountTo :value="3123" effect="count" separator=" " :duration="0" />
    <CgxCountTo :value="96.4" effect="flip" :decimals="1" suffix="%" :autoplay="false" />
    <CgxSegmented
      v-model="seg"
      :options="[
        { label: '甲', value: 'a' },
        { label: '乙', value: 'b' },
      ]"
      block
    />
    <CgxSteps :active="step" clickable>
      <CgxStep title="第一步" description="描述一" />
      <CgxStep title="第二步" description="描述二" />
      <CgxStep title="第三步" />
    </CgxSteps>
    <CgxBreadcrumb>
      <CgxBreadcrumbItem href="#">一级</CgxBreadcrumbItem>
      <CgxBreadcrumbItem>二级</CgxBreadcrumbItem>
    </CgxBreadcrumb>
    <CgxDescriptions title="详情" :column="2" bordered>
      <CgxDescriptionsItem label="甲">一</CgxDescriptionsItem>
      <CgxDescriptionsItem label="乙" :span="2">二</CgxDescriptionsItem>
    </CgxDescriptions>
    <CgxInputNumber v-model="num" :min="1" :max="99" suffix="张" />
    <CgxSlider v-model="single" :marks="{ 0: '低', 50: '中', 100: '高' }" />
    <CgxSlider v-model="range" range show-stops />
    <CgxRate v-model="rate" allow-half show-text />
    <CgxPopover title="气泡标题" content="气泡内容" placement="bottom">
      <CgxButton>触发</CgxButton>
    </CgxPopover>
    <CgxPopconfirm title="确认？" description="说明" @confirm="() => {}">
      <template #reference>
        <CgxButton>删除</CgxButton>
      </template>
    </CgxPopconfirm>
    <CgxWatermark content="水印">
      <CgxCard title="卡片">内容</CgxCard>
    </CgxWatermark>
    <CgxAffix :offset-top="0">
      <CgxButton>固钉</CgxButton>
    </CgxAffix>
    <CgxForm :model="form">
      <CgxFormItem label="名字" prop="name">
        <CgxInput v-model="form.name" />
      </CgxFormItem>
      <CgxFormItem label="城市" prop="city">
        <CgxSelect
          v-model="form.city"
          :options="[
            { label: '杭州', value: 'hz' },
            { label: '成都', value: 'cd' },
          ]"
        />
      </CgxFormItem>
    </CgxForm>
    <CgxTable :columns="columns" :data="data" :height="300" row-key="name" stripe />

    <CgxTable
      :columns="fixedColumns"
      :data="data"
      :height="240"
      row-key="name"
      bordered
      resizable
    />

    <CgxSpin :spinning="true" tip="加载中" />
    <CgxSpin :spinning="false" wrapper>
      <CgxCard title="包裹">内容</CgxCard>
    </CgxSpin>

    <CgxVirtualList :items="virtualItems" :item-height="40" :height="200">
      <template #default="{ item }">{{ item }}</template>
    </CgxVirtualList>

    <CgxCountdown :duration="60000" format="HH:mm:ss" variant="card" />
    <CgxCountdown :duration="60000" :units="['HH', 'mm', 'ss']" variant="simple" />

    <!-- 时钟：五种都要能 SSR 出来 -->
    <CgxAnalogClock :size="120" :value="clockAt" />
    <CgxDigitalClock :value="clockAt" size="sm" />
    <CgxFlipClock :value="clockAt" :size="24" />
    <CgxWordClock :value="clockAt" size="sm" />
    <CgxRingClock :size="120" :value="clockAt" />

    <CgxCarousel :height="200">
      <CgxCarouselItem>一</CgxCarouselItem>
      <CgxCarouselItem>二</CgxCarouselItem>
    </CgxCarousel>

    <CgxImage src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" :width="80" :height="60" preview />

    <CgxTree
      :data="tree"
      checkable
      v-model:expanded-keys="treeExpanded"
      v-model:checked-keys="treeChecked"
    />

    <CgxTree :data="lazyTree" lazy :load-data="loadLazy" />

    <CgxCalendar :first-day-of-week="1" />
    <CgxDatePicker />
    <CgxAutocomplete :options="['老照片', '老街']" placeholder="搜索" />

    <CgxMenu v-model="menuActive" :default-open-keys="['sub']">
      <CgxMenuItem name="m1" icon="photo">照片</CgxMenuItem>
      <CgxSubMenu name="sub" title="归档">
        <CgxMenuItem name="m2">1993</CgxMenuItem>
      </CgxSubMenu>
    </CgxMenu>

    <CgxAnchor :items="anchorItems" />

    <CgxUpload drag multiple :limit="3" tip="提示" />

    <CgxCascader
      v-model="cascadeValue"
      :options="cascadeOptions"
      filterable
      placeholder="选择年代"
    />

    <CgxTransfer
      v-model="transferValue"
      :data="transferData"
      :titles="['待选', '已选']"
      filterable
      :height="180"
    />

    <CgxTimePicker v-model="timeValue" format="HH:mm:ss" />
    <CgxColorPicker v-model="colorValue" />

    <CgxSplitter v-model="splitSizes" :height="140">
      <CgxSplitterPanel>
        <div style="padding: 8px">左</div>
      </CgxSplitterPanel>
      <CgxSplitterPanel>
        <div style="padding: 8px">右</div>
      </CgxSplitterPanel>
    </CgxSplitter>

    <CgxScrollbar :height="120" always>
      <div v-for="i in 30" :key="i" style="padding: 4px 8px">第 {{ i }} 行</div>
    </CgxScrollbar>
    <CgxScrollView :height="120" :max-height="200" fade>
      <div v-for="i in 30" :key="i" style="padding: 4px 8px">第 {{ i }} 行</div>
    </CgxScrollView>

    <CgxTour
      v-model="tourOpen"
      :steps="[
        { title: '第一步', description: '居中展示的引导' },
        { title: '第二步', description: '没有目标元素也居中' },
      ]"
    />

    <CgxCommandPalette
      v-model="paletteOpen"
      :items="[
        { id: 'a', label: '打开老照片', group: '文件', icon: 'photo' },
        { id: 'b', label: '切换主题', group: '外观', icon: 'sun' },
      ]"
    />

    <!-- ========== 本轮新增 ========== -->
    <CgxLayout has-sider>
      <CgxSider :width="180" :collapsible="false">
        <CgxText size="sm">侧边</CgxText>
      </CgxSider>
      <CgxLayout>
        <CgxHeader :height="48">页眉</CgxHeader>
        <CgxContent :padding="12">
          <CgxRow :gutter="[12, 12]" justify="space-between">
            <CgxCol :span="12" :md="8" :lg="6">A</CgxCol>
            <CgxCol :span="12" :md="8" :lg="6">B</CgxCol>
            <CgxCol :span="24" :md="8" :lg="6">C</CgxCol>
          </CgxRow>
    <CgxFlex justify="between" align="center" :gap="[12, 8]" wrap>
      <CgxButton size="sm">A</CgxButton>
      <CgxButton size="sm">B</CgxButton>
      <CgxButton size="sm">C</CgxButton>
    </CgxFlex>

    <CgxFlex vertical gap="sm" block>
      <CgxButton size="sm" plain>vertical</CgxButton>
      <CgxButton size="sm" plain>gap-sm</CgxButton>
    </CgxFlex>
        </CgxContent>
        <CgxFooter :bordered="true">页脚</CgxFooter>
      </CgxLayout>
    </CgxLayout>

    <CgxPageHeader title="旧时光" subtitle="那些回不去的下午" back icon="photo">
      <template #extra>
        <CgxButton size="sm">收藏</CgxButton>
      </template>
    </CgxPageHeader>

    <CgxTitle :level="2" mark>一级标题</CgxTitle>
    <CgxText strong>加粗文字</CgxText>
    <CgxText code>const a = 1</CgxText>
    <CgxText :ellipsis="{ rows: 2 }">多行省略的多行省略的多行省略</CgxText>
    <CgxParagraph indent :ellipsis="2">
      那年的夏天很长，长到我们以为永远不会结束。
    </CgxParagraph>
    <CgxLink href="#top" external>外部链接</CgxLink>

    <CgxList :data="listData" row-key="name" bordered clickable :grid="{ xs: 1, sm: 2 }">
      <template #header>归档</template>
      <template #item="{ item }">{{ item.name }}</template>
    </CgxList>

    <CgxTreeSelect
      v-model="treeSelectValue"
      :data="tree"
      placeholder="选择节点"
      clearable
    />

    <CgxDateRangePicker v-model="rangeValue" />

    <CgxMentions
      v-model="mentionValue"
      :options="[
        { value: 'lin', label: '林', description: '1993 届' },
        { value: 'yu', label: '雨', description: '1994 届' },
      ]"
    />

    <CgxAvatarGroup :max="3" :total="5">
      <CgxAvatar alt="林" />
      <CgxAvatar alt="雨" />
    </CgxAvatarGroup>

    <CgxFloatButton icon="plus" description="记录" :fixed="false" />

    <!-- ========== 细节增强 ========== -->
    <CgxTagInput v-model="tagInputValue" placeholder="输入后回车" :max-count="5" />

    <CgxComment
      author="林"
      datetime="1994-08-12"
      content="那年夏天的雨下得很长。"
      highlighted
    >
      <template #actions>
        <CgxCopyText text="那年夏天的雨下得很长。" size="sm" />
      </template>
    </CgxComment>

    <CgxHighlight text="老街的旧书店还开着门" :keyword="['旧', '书店']" />

    <CgxEllipsis :content="'很长很长的一段回忆'" :rows="2" expandable />

    <CgxMarquee :items="['旧时光', '老照片']" icon="music" :duration="18" />

    <CgxTimeRangePicker v-model="timeRangeValue" />

    <CgxQRCode value="https://cgx-ui.dev" :size="120">扫码看看</CgxQRCode>

    <CgxQRCode
      value="https://cgx-ui.dev/components/qrcode"
      :size="120"
      level="H"
      icon="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8'%3E%3Crect width='8' height='8' fill='%23c0392b'/%3E%3C/svg%3E"
    />

    <CgxQRCode value="已失效的码" :size="120" status="expired" />

    <!-- ========== 条形码 / 验证码输入 ========== -->
    <CgxBarcode value="CGX-1994-0812" :height="56" />

    <CgxBarcode value="6901234567892" format="EAN13" :height="56" />

    <CgxBarcode value="96385074" format="EAN8" :height="56" />

    <CgxBarcode value="036000291452" format="UPCA" :height="56" />

    <CgxBarcode value="12345678901231" format="ITF14" :height="56" />

    <CgxBarcode value="CGX-1994" format="CODE39" :height="56" />

    <CgxPinInput v-model="pinValue" :length="4" />

    <CgxPinInput model-value="" :length="6" :group-size="3" />

    <!-- ========== JSON 查看器 / 签名 / 图片裁剪 ========== -->
    <CgxJsonViewer :json="smokeJson" :deep="1" />

    <CgxJsonViewer :data="smokeData" :deep="3" theme="dark" highlight="summer" />

    <CgxSignature :width="320" :height="140" />

    <CgxImageCropper :src="smokeImage" :aspect-ratio="1" :height="200" />

    <!-- ========== 键帽 / 代码块 ========== -->
    <CgxKbd :keys="['Ctrl', 'Shift', 'K']" />

    <CgxCodeBlock :code="smokeJson" language="json" filename="smoke.json" :highlight-lines="[1]" />
  </div>
</template>
