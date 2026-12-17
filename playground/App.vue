<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import AdvancedSections from './AdvancedSections.vue'
import {
  CgxAvatar,
  CgxBadge,
  CgxButton,
  CgxCard,
  CgxCheckbox,
  CgxCheckboxGroup,
  CgxCollapse,
  CgxCollapseItem,
  CgxDivider,
  CgxDrawer,
  CgxDropdown,
  CgxEmpty,
  CgxFlex,
  CgxForm,
  CgxFormItem,
  CgxIcon,
  CgxInput,
  CgxModal,
  CgxPagination,
  CgxProgress,
  CgxRadio,
  CgxRadioGroup,
  CgxSelect,
  CgxSkeleton,
  CgxSpace,
  CgxSwitch,
  CgxTable,
  CgxTabPane,
  CgxTabs,
  CgxTag,
  CgxTimeline,
  CgxTimelineItem,
  CgxTooltip,
  message,
  useTheme,
  type FormRule,
  type SelectOption,
  type TableColumn,
  CgxAlert,
  CgxResult,
  CgxStatistic,
  CgxSegmented,
  CgxSteps,
  CgxStep,
  CgxBreadcrumb,
  CgxBreadcrumbItem,
  CgxDescriptions,
  CgxDescriptionsItem,
  CgxInputNumber,
  CgxSlider,
  CgxRate,
  CgxPopover,
  CgxPopconfirm,
  CgxWatermark,
  CgxBacktop,
  notification,
  dialog,
  type SegmentedValue,
  type SliderValue,
} from '../src/index'
import MoreSections from './MoreSections.vue'

const { theme, setTheme, themes } = useTheme()

/* ---------------- 新组件演示状态 ---------------- */
const seg = ref<SegmentedValue>('album')
const segOptions = [
  { label: '旧相册', value: 'album' },
  { label: '暮色', value: 'dusk' },
  { label: '夜灯', value: 'lamp' },
]
const stepActive = ref(1)
const num = ref<number | null>(6)
const sliderVal = ref<SliderValue>(42)
const sliderRange = ref<SliderValue>([20, 70])
const rateVal = ref(3.5)
/** Tag 可选中示例 */
const tagPicked = ref(true)

const onConfirmDrop = () => message.warning('算了，还是留着吧')

const openNotification = () =>
  notification.success({
    title: '收藏成功',
    description: '放进了「旧相册」这个文件夹。',
    position: 'topRight',
  })

const askConfirm = async () => {
  const ok = await dialog.confirm({
    title: '真的要清空吗？',
    content: '清空之后，这些记录就找不回来了。',
    confirmText: '清空',
  })
  if (ok) message.success('已经清空')
}

const askPrompt = async () => {
  const value = await dialog.prompt({
    title: '给这张照片起个名字',
    input: {
      placeholder: '比如：1998 年夏天',
      defaultValue: '外婆家门口',
      validator: (v) => (v.trim() ? true : '名字不能是空的'),
    },
  })
  if (value) message.info(`就叫「${value}」吧`)
}

const askAlert = async () => {
  await dialog.alert({ title: '提示', content: '这是一个只有确认按钮的提示框。' })
}

/* ---------------- 表单 ---------------- */
const formRef = ref<InstanceType<typeof CgxForm> | null>(null)
const form = reactive({
  name: '',
  mail: '',
  bio: '',
  city: '',
  tags: ['photo'] as string[],
  plan: 'free',
  notify: true,
})

const rules: Record<string, FormRule | FormRule[]> = {
  name: [
    { required: true, message: '总要有个称呼' },
    { min: 2, max: 16, message: '2 到 16 个字' },
  ],
  mail: [{ required: true, message: '留个邮箱吧' }, { type: 'email', message: '邮箱格式不太对' }],
  city: [{ required: true, message: '请选择一座城' }],
}

const cityOptions: SelectOption[] = [
  { label: '杭州', value: 'hz', description: '雨多' },
  { label: '成都', value: 'cd', description: '慢' },
  { label: '青岛', value: 'qd', description: '海' },
  { label: '西安', value: 'xa', description: '旧城墙' },
  { label: '厦门', value: 'xm', description: '潮' },
]

const demoTags = ref<string[]>(['hz', 'cd'])

const bigOptions: SelectOption[] = Array.from({ length: 3000 }, (_, i) => ({
  label: `第 ${i + 1} 号旧物`,
  value: i + 1,
  description: i % 7 === 0 ? '已归档' : undefined,
}))

const submit = async () => {
  const ok = await formRef.value?.validate()
  if (ok) message.success('都填好了，保存成功')
  else message.error('还有几处需要改一下')
}

const reset = () => {
  formRef.value?.resetFields()
  message.info('已还原到最初的样子')
}

/* ---------------- 表格 ---------------- */
const columns: TableColumn[] = [
  { key: 'id', title: '#', width: 80, align: 'center', fixed: 'left' },
  { key: 'name', title: '名字', width: 180, sortable: true, ellipsis: true, fixed: 'left' },
  { key: 'year', title: '年份', width: 100, align: 'right', sortable: true },
  { key: 'place', title: '地方', minWidth: 120, ellipsis: true },
  { key: 'note', title: '备注', minWidth: 200, ellipsis: true },
  { key: 'op', title: '操作', width: 90, align: 'center', fixed: 'right' },
]

const PLACES = ['杭州', '成都', '青岛', '西安', '厦门', '苏州', '大理', '洛阳']
const NOTES = ['那天有雾', '带了台旧相机', '雨停之后', '巷口的猫', '胶片只剩三张', '晚饭是面']

const rows = Array.from({ length: 2000 }, (_, i) => ({
  id: i + 1,
  name: `${PLACES[i % PLACES.length]}的${['清晨', '午后', '黄昏', '深夜'][i % 4]}`,
  year: 1998 + (i % 24),
  place: PLACES[i % PLACES.length],
  note: NOTES[i % NOTES.length],
}))

const clicked = ref('点一行试试')

/* ---------------- 其它状态 ---------------- */
const page = ref(1)
const pageSize = ref(10)
const tab = ref('one')
const collapse = ref<string[]>(['1'])
const modalOpen = ref(false)
const drawerOpen = ref(false)
const loading = ref(true)

const dropdownItems = [
  { key: 'edit', label: '编辑', icon: 'edit' },
  { key: 'dup', label: '复制一份', icon: 'photo', shortcut: '⌘D' },
  { key: 'd1', label: '', divider: true },
  { key: 'archive', label: '归档', icon: 'folder' },
  { key: 'del', label: '删除', icon: 'trash', danger: true },
]

const onDropdown = (key: string) => {
  if (key === 'del') message.warning('删除是不可逆的')
  else message.info(`选择了：${key}`)
}

const themeLabel = computed(() => themes.value.find((t) => t.name === theme.value)?.label ?? '')
</script>

<template>
  <div class="pg">
    <header class="pg-head">
      <div class="pg-brand">
        <span class="pg-logo"><CgxIcon name="camera" :size="22" /></span>
        <div>
          <h1>cgx-ui</h1>
          <p>一套为「逝去的美好」而作的 Vue 3 组件库</p>
        </div>
      </div>

      <div class="pg-themes">
        <button
          v-for="t in themes"
          :key="t.name"
          type="button"
          class="pg-theme"
          :class="{ 'is-active': theme === t.name }"
          :title="t.description"
          @click="setTheme(t.name)"
        >
          <span class="pg-theme-dot" :class="`pg-theme-dot--${t.name}`" />
          {{ t.label }}
        </button>
      </div>
    </header>

    <main class="pg-main">
      <!-- 主题色板 -->
      <section class="pg-section">
        <h2>当前主题 · {{ themeLabel }}</h2>
        <p class="pg-desc">切换主题只改 &lt;html data-cgx-theme&gt;，全部颜色与圆角都走 CSS 变量，不触发组件重渲染。</p>
        <div class="pg-swatches">
          <div class="pg-swatch" style="background: var(--cgx-color-primary)">primary</div>
          <div class="pg-swatch" style="background: var(--cgx-color-success)">success</div>
          <div class="pg-swatch" style="background: var(--cgx-color-warning)">warning</div>
          <div class="pg-swatch" style="background: var(--cgx-color-danger)">danger</div>
          <div class="pg-swatch" style="background: var(--cgx-color-info)">info</div>
          <div class="pg-swatch" style="background: var(--cgx-color-accent)">accent</div>
        </div>
      </section>

      <!-- 按钮 -->
      <section class="pg-section">
        <h2>按钮</h2>
        <CgxSpace wrap :size="[10, 10]">
          <CgxButton>默认</CgxButton>
          <CgxButton type="primary">主要</CgxButton>
          <CgxButton type="success">成功</CgxButton>
          <CgxButton type="warning">提醒</CgxButton>
          <CgxButton type="danger">危险</CgxButton>
          <CgxButton type="info">信息</CgxButton>
          <CgxButton type="text">文字按钮</CgxButton>
          <CgxButton type="ghost">幽灵</CgxButton>
        </CgxSpace>
        <CgxSpace wrap :size="[10, 10]" class="pg-gap">
          <CgxButton type="primary" plain>淡色</CgxButton>
          <CgxButton type="primary" round>圆角胶囊</CgxButton>
          <CgxButton type="primary" loading>加载中</CgxButton>
          <CgxButton type="primary" loading loading-text="保存中">保存</CgxButton>
          <CgxButton type="primary" circle><CgxIcon name="plus" :size="16" /></CgxButton>
          <CgxButton size="sm">小</CgxButton>
          <CgxButton size="lg">大</CgxButton>
          <CgxButton disabled>禁用</CgxButton>
          <CgxButton type="primary">
            <template #icon><CgxIcon name="download" :size="14" /></template>
            下载
          </CgxButton>
        </CgxSpace>
      </section>

      <!-- 标签 / 头像 / 徽标 -->
      <section class="pg-section">
        <h2>标签 · 头像 · 徽标</h2>
        <CgxSpace wrap :size="[10, 12]">
          <CgxTag>普通</CgxTag>
          <CgxTag type="primary" plain>淡色标签</CgxTag>
          <CgxTag type="success">成功</CgxTag>
          <CgxTag type="warning" round>圆角</CgxTag>
          <CgxTag type="danger" closable @close="message.info('关掉了一个标签')">可关闭</CgxTag>
          <CgxTag type="info" size="sm">小号</CgxTag>
          <CgxTag color="#8a6b4f">自定义颜色</CgxTag>
          <CgxTag color="#4f7a8a" plain>自定义淡色</CgxTag>
          <CgxTag v-model:checked="tagPicked" checkable type="primary">可选中</CgxTag>
          <CgxTag checkable disabled>禁用选中</CgxTag>
        </CgxSpace>

        <CgxSpace :size="16" class="pg-gap">
          <CgxAvatar alt="阿宝" status="online" />
          <CgxAvatar alt="旧照" size="lg" shape="square" status="busy" />
          <CgxAvatar size="sm" />
          <CgxBadge :value="8">
            <CgxAvatar alt="消息" />
          </CgxBadge>
          <CgxBadge :value="128" :max="99">
            <CgxAvatar alt="通知" />
          </CgxBadge>
          <CgxBadge dot>
            <CgxAvatar alt="小红点" />
          </CgxBadge>
        </CgxSpace>
      </section>

      <!-- 卡片 + 时间线 -->
      <section class="pg-section pg-grid2">
        <CgxCard title="卡片" subtitle="带一点纸的颗粒感" grain hoverable>
          <template #extra>
            <CgxTag type="primary" plain size="sm">1998</CgxTag>
          </template>
          <p style="margin: 0">
            有些东西确实过去了。它们不再回来，但在某个下午的光线里，会忽然重新变得清楚。
          </p>
          <template #footer>
            <CgxSpace :size="8">
              <CgxButton size="sm" type="text">翻看</CgxButton>
              <CgxButton size="sm" type="text">收藏</CgxButton>
            </CgxSpace>
          </template>
        </CgxCard>

        <CgxCard title="时间线">
          <CgxTimeline>
            <CgxTimelineItem time="1998 · 春" color="primary">
              第一次用胶卷相机，浪费了整整一卷。
            </CgxTimelineItem>
            <CgxTimelineItem time="2004 · 夏" color="success">
              毕业那天下了很大的雨。
            </CgxTimelineItem>
            <CgxTimelineItem time="2012 · 秋" color="warning" hollow>
              搬了家，旧相册塞进纸箱最底下。
            </CgxTimelineItem>
            <CgxTimelineItem time="2024 · 冬" color="info">
              又把它翻出来了。
            </CgxTimelineItem>
          </CgxTimeline>
        </CgxCard>
      </section>

      <!-- 弹性布局 -->
      <section class="pg-section">
        <h2>弹性布局 · 主轴 / 交叉轴 / 间距</h2>
        <CgxCard>
          <CgxFlex justify="between" align="center" gap="md" block>
            <CgxTag>左</CgxTag>
            <CgxFlex gap="sm">
              <CgxButton size="sm" plain>A</CgxButton>
              <CgxButton size="sm" plain>B</CgxButton>
            </CgxFlex>
            <CgxTag>右</CgxTag>
          </CgxFlex>

          <CgxDivider />

          <CgxFlex direction="vertical" gap="sm" block>
            <CgxButton size="sm" plain>竖向排列一</CgxButton>
            <CgxButton size="sm" plain>竖向排列二</CgxButton>
          </CgxFlex>

          <CgxDivider />

          <CgxFlex gap="md" block>
            <CgxFlex flex="0 0 120px"><CgxTag>固定 120px</CgxTag></CgxFlex>
            <CgxFlex flex="1"><CgxTag>自适应剩余宽度</CgxTag></CgxFlex>
          </CgxFlex>
        </CgxCard>
      </section>

      <!-- 表单 -->
      <section class="pg-section">
        <h2>表单</h2>
        <CgxCard>
          <CgxForm ref="formRef" :model="form" :rules="rules" label-width="88">
            <CgxFormItem label="称呼" prop="name">
              <CgxInput v-model="form.name" placeholder="你希望我怎么称呼你" clearable />
            </CgxFormItem>
            <CgxFormItem label="邮箱" prop="mail">
              <CgxInput v-model="form.mail" placeholder="name@example.com" clearable>
                <template #prefix><CgxIcon name="mail" :size="14" /></template>
              </CgxInput>
            </CgxFormItem>
            <CgxFormItem label="城市" prop="city">
              <CgxSelect v-model="form.city" :options="cityOptions" placeholder="选一座城" clearable />
            </CgxFormItem>
            <CgxFormItem label="兴趣" prop="tags">
              <CgxCheckboxGroup v-model="form.tags">
                <CgxCheckbox value="photo" label="摄影" />
                <CgxCheckbox value="music" label="音乐" />
                <CgxCheckbox value="book" label="读书" />
                <CgxCheckbox value="film" label="电影" />
              </CgxCheckboxGroup>
            </CgxFormItem>
            <CgxFormItem label="方案" prop="plan">
              <CgxRadioGroup v-model="form.plan" button>
                <CgxRadio value="free" label="免费" button />
                <CgxRadio value="pro" label="专业" button />
                <CgxRadio value="team" label="团队" button />
              </CgxRadioGroup>
            </CgxFormItem>
            <CgxFormItem label="更新" prop="notify">
              <CgxSwitch v-model="form.notify" inline-prompt active-text="开" inactive-text="关" />
            </CgxFormItem>
            <CgxFormItem label="想说的话" prop="bio" help="不超过 120 字">
              <CgxInput
                v-model="form.bio"
                type="textarea"
                :autosize="{ minRows: 3, maxRows: 6 }"
                :maxlength="120"
                show-count
                placeholder="随便写点什么"
              />
            </CgxFormItem>
            <CgxFormItem>
              <CgxSpace :size="10">
                <CgxButton type="primary" @click="submit">提交</CgxButton>
                <CgxButton @click="reset">还原</CgxButton>
              </CgxSpace>
            </CgxFormItem>
          </CgxForm>
        </CgxCard>
      </section>

      <!-- 虚拟滚动选择器 -->
      <section class="pg-section">
        <h2>选择器 · 3000 条虚拟滚动</h2>
        <div class="pg-grid3">
          <CgxSelect
            v-model="form.city"
            :options="cityOptions"
            placeholder="单选"
            clearable
            filterable
          />
          <CgxSelect
            v-model="demoTags"
            :options="cityOptions"
            multiple
            placeholder="多选"
            clearable
          />
          <CgxSelect
            :options="bigOptions"
            :model-value="null"
            placeholder="3000 条，滚动试试"
            filterable
            clearable
            @update:model-value="() => {}"
          />
        </div>
        <p class="pg-desc">只渲染可视区内的行，滚动时用 rAF 合帧更新，固定行高让区间计算是 O(1)。</p>
      </section>

      <!-- 表格 -->
      <section class="pg-section">
        <h2>表格 · 2000 行虚拟滚动 + 排序 + 固定列 + 拖拽列宽 + 多选</h2>
        <p class="pg-desc">{{ clicked }}</p>
        <CgxTable
          :columns="columns"
          :data="rows"
          row-key="id"
          :height="420"
          stripe
          bordered
          resizable
          selectable
          @selection-change="(keys: Array<string | number>) => (clicked = `已选中 ${keys.length} 行`)"
          @column-resize="(key: string, width: number) => (clicked = `列 ${key} 宽度 → ${width}px`)"
          @row-click="(row: any) => (clicked = `选中了：${row.name}（${row.year}）`)"
        >
          <template #cell-year="{ value }">
            <CgxTag size="sm" plain type="primary">{{ value }}</CgxTag>
          </template>
        </CgxTable>
      </section>

      <!-- 分页 / 进度 / 骨架 -->
      <section class="pg-section pg-grid2">
        <CgxCard title="分页">
          <CgxSpace direction="vertical" :size="16" style="width: 100%">
            <CgxPagination
              v-model="page"
              v-model:page-size="pageSize"
              :total="468"
              show-size-changer
              show-jumper
            />
            <CgxPagination :total="468" simple v-model="page" />
            <CgxPagination :total="468" size="sm" :show-total="false" v-model="page" />
          </CgxSpace>
        </CgxCard>

        <CgxCard title="进度与骨架">
          <CgxSpace direction="vertical" :size="14" style="width: 100%">
            <CgxProgress :percentage="68" />
            <CgxProgress :percentage="42" variant="gradient" status="warning" />
            <CgxProgress :percentage="88" variant="dashed" status="success" />
        <CgxProgress :percentage="58" striped animated status="warning" />
            <CgxProgress indeterminate />
            <CgxSpace :size="20">
              <CgxProgress type="circle" :percentage="76" :size="82" />
              <CgxProgress type="circle" :percentage="32" :size="82" status="danger" />
            </CgxSpace>
            <CgxDivider />
            <CgxSkeleton :loading="loading" :rows="3" avatar>
              <p style="margin: 0">内容加载完了。</p>
            </CgxSkeleton>
            <CgxButton size="sm" @click="loading = !loading">切换加载状态</CgxButton>
          </CgxSpace>
        </CgxCard>
      </section>

      <!-- Tabs / Collapse -->
      <section class="pg-section">
        <h2>标签页与折叠面板</h2>
        <CgxTabs v-model="tab" type="line">
          <CgxTabPane name="one" label="旧照片">
            抽屉最底下那本相册，塑料膜已经发黄。
          </CgxTabPane>
          <CgxTabPane name="two" label="旧磁带">
            磁带盒上的字是铅笔写的，已经模糊。
          </CgxTabPane>
          <CgxTabPane name="three" label="旧信件">
            信纸的折痕很深，像被人反复打开过。
          </CgxTabPane>
        </CgxTabs>

        <CgxDivider />

        <CgxTabs type="segment" :model-value="'a'">
          <CgxTabPane name="a" label="分段" />
          <CgxTabPane name="b" label="控件" />
        </CgxTabs>

        <CgxDivider />

        <CgxCollapse v-model="collapse">
          <CgxCollapseItem name="1" title="为什么叫「逝去的美好」？">
            因为很多东西确实过去了。做这套组件的时候，想让它慢一点、暖一点，像旧照片。
          </CgxCollapseItem>
          <CgxCollapseItem name="2" title="性能是怎么保证的？" extra="重要">
            固定行高虚拟滚动、rAF 合帧、CSS 变量换肤、零运行时依赖，gzip 后 JS 约 25 KB。
          </CgxCollapseItem>
          <CgxCollapseItem name="3" title="可以只用其中一个组件吗？">
            可以，每个组件都是具名导出，配合 Vite 的 tree-shaking 只打包用到的部分。
          </CgxCollapseItem>
        </CgxCollapse>
      </section>

      <!-- 弹层 -->
      <section class="pg-section">
        <h2>弹层</h2>
        <CgxSpace wrap :size="[10, 10]">
          <CgxButton type="primary" @click="modalOpen = true">打开对话框</CgxButton>
          <CgxButton @click="drawerOpen = true">打开抽屉</CgxButton>
          <CgxTooltip content="这是一段提示，会自己翻转避免出屏" placement="top">
            <CgxButton>悬浮提示</CgxButton>
          </CgxTooltip>
          <CgxDropdown :items="dropdownItems" @select="onDropdown">
            <template #trigger>
              <CgxButton>
                下拉菜单
                <CgxIcon name="chevron-down" :size="13" />
              </CgxButton>
            </template>
          </CgxDropdown>
        </CgxSpace>

        <CgxSpace wrap :size="[10, 10]" class="pg-gap">
          <CgxButton @click="message.success('保存成功')">成功消息</CgxButton>
          <CgxButton @click="message.error('出了点问题')">错误消息</CgxButton>
          <CgxButton @click="message.warning('小心一点')">警告消息</CgxButton>
          <CgxButton @click="message.info('只是一条提示')">普通消息</CgxButton>
          <CgxButton @click="message.loading('处理中…')">加载消息</CgxButton>
        </CgxSpace>
      </section>

      <!-- 空状态 -->
      <section class="pg-section">
        <h2>空状态</h2>
        <CgxCard>
          <CgxEmpty description="这里空空的，像很多年前的那个下午">
            <CgxButton size="sm" type="primary" @click="message.info('还是空的')">放点东西进来</CgxButton>
          </CgxEmpty>
        </CgxCard>
      </section>

      <section class="pg-section">
        <h2>提示与结果</h2>
        <div class="pg-grid2">
          <CgxSpace direction="vertical" :size="10" style="width: 100%">
            <CgxAlert type="info" title="一段旧时光" description="这里的每一样东西都慢一点。" />
            <CgxAlert
              type="success"
              effect="soft"
              title="已经保存"
              description="像写在信纸上一样确定。"
              closable
            />
            <CgxAlert type="warning" effect="outline" description="有些东西错过了就真的没有了。" />
            <CgxAlert type="danger" title="出错了" description="不过没关系，天还会亮。" />
          </CgxSpace>

          <CgxCard :padding="0" grain>
            <CgxResult
              status="404"
              title="这一页已经泛黄"
              subtitle="它曾经在这里，只是现在找不到了。"
            >
              <CgxButton type="primary" @click="message.info('回去看看别的地方')">回到首页</CgxButton>
            </CgxResult>
          </CgxCard>
        </div>
      </section>

      <section class="pg-section">
        <h2>数值与分段</h2>
        <div class="pg-grid3">
          <CgxStatistic title="收藏的老照片" :value="1284" separator suffix="张" />
          <CgxStatistic title="写过的信" :value="37" mono size="lg" />
          <CgxStatistic
            title="已经过去"
            :value="9125"
            suffix="天"
            color="var(--cgx-color-primary)"
          />
        </div>
        <CgxDivider />
        <CgxSegmented v-model="seg" :options="segOptions" block />
      </section>

      <section class="pg-section">
        <h2>步骤与路径</h2>
        <CgxBreadcrumb>
          <CgxBreadcrumbItem href="#">书房</CgxBreadcrumbItem>
          <CgxBreadcrumbItem href="#">旧木箱</CgxBreadcrumbItem>
          <CgxBreadcrumbItem>一叠照片</CgxBreadcrumbItem>
        </CgxBreadcrumb>
        <CgxDivider />
        <CgxSteps :active="stepActive" clickable @change="stepActive = $event">
          <CgxStep title="找到箱子" description="积了很多灰" />
          <CgxStep title="打开" description="有点紧" />
          <CgxStep title="翻看" description="一张一张" />
          <CgxStep title="收好" description="放回原处" />
        </CgxSteps>
        <CgxSpace :size="8" style="margin-top: 16px">
          <CgxButton size="sm" @click="stepActive = Math.max(0, stepActive - 1)">上一步</CgxButton>
          <CgxButton size="sm" type="primary" @click="stepActive = Math.min(3, stepActive + 1)">
            下一步
          </CgxButton>
        </CgxSpace>
      </section>

      <section class="pg-section">
        <h2>详情</h2>
        <CgxDescriptions title="照片信息" :column="2" bordered>
          <CgxDescriptionsItem label="拍摄时间">1998 年夏</CgxDescriptionsItem>
          <CgxDescriptionsItem label="地点">外婆家门口</CgxDescriptionsItem>
          <CgxDescriptionsItem label="人物" :span="2">
            外婆、我、一只不肯看镜头的猫
          </CgxDescriptionsItem>
          <CgxDescriptionsItem label="备注">背面用铅笔写了日期</CgxDescriptionsItem>
          <CgxDescriptionsItem label="状态">已泛黄</CgxDescriptionsItem>
        </CgxDescriptions>
      </section>

      <section class="pg-section">
        <h2>数值输入</h2>
        <div class="pg-grid3">
          <div>
            <p class="pg-hint">数量</p>
            <CgxInputNumber v-model="num" :min="1" :max="99" suffix="张" />
          </div>
          <div>
            <p class="pg-hint">评分（可半星）</p>
            <CgxRate
              v-model="rateVal"
              allow-half
              show-text
              :texts="['差', '一般', '还行', '不错', '很好']"
            />
          </div>
          <div>
            <p class="pg-hint">音量</p>
            <CgxSlider v-model="sliderVal" :marks="{ 0: '静', 50: '中', 100: '满' }" />
          </div>
        </div>
        <div style="margin-top: 18px">
          <p class="pg-hint">区间</p>
          <CgxSlider v-model="sliderRange" range show-stops />
        </div>
      </section>

      <section class="pg-section">
        <h2>气泡</h2>
        <CgxSpace :size="10" wrap>
          <CgxPopover
            title="一段注释"
            content="贴在照片背面的那种。"
            placement="bottom"
            trigger="hover"
          >
            <CgxButton>悬停看看</CgxButton>
          </CgxPopover>

          <CgxPopover trigger="click" placement="bottom">
            <template #reference>
              <CgxButton>点我展开</CgxButton>
            </template>
            <div style="max-width: 220px">可以放任何内容，比如一张小图或者一段摘抄。</div>
          </CgxPopover>

          <CgxPopconfirm
            title="要丢掉这张照片吗？"
            description="丢掉之后就真的没有了。"
            type="danger"
            @confirm="onConfirmDrop"
          >
            <template #reference>
              <CgxButton type="danger" plain>删除</CgxButton>
            </template>
          </CgxPopconfirm>
        </CgxSpace>
      </section>

      <section class="pg-section">
        <h2>水印</h2>
        <CgxWatermark content="逝去的美好" :gap="[120, 90]">
          <CgxCard title="这一页有主了" subtitle="canvas 生成，纯 CSS 平铺">
            <p style="margin: 0">
              水印用 canvas 画好再当背景图平铺，不额外占 DOM 节点，也不影响选中文字。
            </p>
          </CgxCard>
        </CgxWatermark>
      </section>

      <section class="pg-section">
        <h2>命令式 API</h2>
        <CgxSpace :size="10" wrap>
          <CgxButton @click="message.success('已经保存好了')">message</CgxButton>
          <CgxButton @click="openNotification">notification</CgxButton>
          <CgxButton @click="askConfirm">dialog.confirm</CgxButton>
          <CgxButton @click="askPrompt">dialog.prompt</CgxButton>
          <CgxButton @click="askAlert">dialog.alert</CgxButton>
        </CgxSpace>
      </section>

      <MoreSections />

      <CgxBacktop />

      <footer class="pg-foot">
        <CgxDivider>cgx-ui</CgxDivider>
        <p>Vue 3 · 零运行时依赖 · CSS 变量换肤 · 虚拟滚动</p>
      </footer>
    </main>

    <CgxModal v-model="modalOpen" title="对话框" subtitle="一个不太着急的对话框">
      这里的每一样东西都慢一点：动效 240ms，弹性用 cubic-bezier(0.16, 1, 0.3, 1)。
      <CgxDivider />
      <CgxInput placeholder="随便写点什么" />
    </CgxModal>

    <CgxDrawer v-model="drawerOpen" title="抽屉" placement="right" :size="360">
      <p>从右侧滑出，背后页面滚动会被锁住，关闭后自动恢复。</p>
      <CgxSkeleton :rows="4" :avatar="true" :loading="true" />
    </CgxDrawer>

    <AdvancedSections />
  </div>
</template>

<style scoped>
.pg {
  position: relative;
  z-index: 1;
  max-width: 1080px;
  margin: 0 auto;
  padding: 0 24px 80px;
}

.pg-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  padding: 40px 0 28px;
}

.pg-brand {
  display: flex;
  align-items: center;
  gap: 14px;
}

.pg-logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  color: var(--cgx-color-text-inverse);
  background: var(--cgx-color-primary);
  border-radius: 14px;
  box-shadow: var(--cgx-shadow-md);
}

.pg-brand h1 {
  margin: 0;
  font-family: var(--cgx-font-display);
  font-size: 26px;
  letter-spacing: 0.06em;
}

.pg-brand p {
  margin: 4px 0 0;
  font-size: 13px;
  color: var(--cgx-color-text-3);
}

.pg-themes {
  display: inline-flex;
  gap: 6px;
  padding: 4px;
  background: var(--cgx-color-surface-2);
  border: 1px solid var(--cgx-color-border);
  border-radius: 999px;
}

.pg-theme {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  font-family: var(--cgx-font-display);
  font-size: 13px;
  color: var(--cgx-color-text-2);
  background: transparent;
  border: 0;
  border-radius: 999px;
  cursor: pointer;
  transition: background-color 200ms, color 200ms;
}

.pg-theme.is-active {
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface);
  box-shadow: var(--cgx-shadow-xs);
}

.pg-theme-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
}

.pg-theme-dot--album {
  background: #8c4a3f;
}
.pg-theme-dot--dusk {
  background: #55658c;
}
.pg-theme-dot--lamp {
  background: #d19a6a;
}

.pg-section {
  margin-bottom: 44px;
}

.pg-section h2 {
  margin: 0 0 6px;
  font-family: var(--cgx-font-display);
  font-size: 18px;
  letter-spacing: 0.05em;
  color: var(--cgx-color-text);
}

.pg-desc {
  margin: 0 0 16px;
  font-size: 13px;
  line-height: 1.7;
  color: var(--cgx-color-text-3);
}

.pg-gap {
  margin-top: 12px;
}

.pg-swatches {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(96px, 1fr));
  gap: 10px;
}

.pg-swatch {
  display: flex;
  align-items: flex-end;
  height: 68px;
  padding: 8px;
  font-family: var(--cgx-font-mono);
  font-size: 11px;
  color: #fff;
  border-radius: var(--cgx-radius-md);
  box-shadow: var(--cgx-shadow-xs);
}

.pg-grid2 {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 16px;
}

.pg-hint {
  margin: 0 0 8px;
  font-size: 12px;
  color: var(--cgx-color-text-3);
}

.pg-grid3 {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 12px;
}

.pg-foot {
  margin-top: 24px;
  text-align: center;
  font-size: 12px;
  color: var(--cgx-color-text-3);
}

.pg-foot p {
  margin: 8px 0 0;
  letter-spacing: 0.08em;
}
</style>
