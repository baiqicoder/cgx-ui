/**
 * 文档站目录：左侧导航按分类组织，每项对应一个组件（或命令式 API）。
 * id 与 api.generated.ts 的 key 一致（组件名去掉 Cgx 前缀转 kebab）。
 * 新增组件时：在 src/components 里写好组件 → 执行 npm run gen:api → 在下面加一行。
 */

export interface DocEntry {
  /** 路由 id，也是 demo 目录名：playground/docs/demos/<id>/*.vue */
  id: string
  /** 中文名 */
  title: string
  /** 组件名（用于 import 示例），命令式 API 为空 */
  name?: string
  /** 一句话说明 */
  desc: string
  /** 命令式 API 没有组件标签 */
  api?: boolean
}

export interface DocGroup {
  title: string
  items: DocEntry[]
}

export const GROUPS: DocGroup[] = [
  {
    title: '基础',
    items: [
      { id: 'icon', title: 'Icon 图标', name: 'CgxIcon', desc: '50+ 内置线性图标，颜色与尺寸跟随文字。' },
      { id: 'button', title: 'Button 按钮', name: 'CgxButton', desc: '八种类型、三种尺寸，支持 loading 与文字按钮。' },
      { id: 'space', title: 'Space 间距', name: 'CgxSpace', desc: '一行/一列元素之间的等距间隔。' },
      { id: 'flex', title: 'Flex 弹性布局', name: 'CgxFlex', desc: 'direction / justify / align / gap / wrap 一把梭。' },
      { id: 'divider', title: 'Divider 分割线', name: 'CgxDivider', desc: '水平 / 垂直分割线，可带文字。' },
      { id: 'tag', title: 'Tag 标签', name: 'CgxTag', desc: '自定义颜色、可选中、可关闭。' },
      { id: 'badge', title: 'Badge 徽标', name: 'CgxBadge', desc: '数字、红点、封顶值，可独立或包裹使用。' },
      { id: 'avatar', title: 'Avatar 头像', name: 'CgxAvatar', desc: '图片 / 文字 / 图标头像，加载失败回退。' },
      { id: 'avatar-group', title: 'AvatarGroup 头像组', name: 'CgxAvatarGroup', desc: '头像重叠排列，超出折叠。' },
      { id: 'card', title: 'Card 卡片', name: 'CgxCard', desc: '带标题、额外操作与底部的容器。' },
      { id: 'empty', title: 'Empty 空状态', name: 'CgxEmpty', desc: '没有数据时的占位说明。' },
      { id: 'alert', title: 'Alert 警告', name: 'CgxAlert', desc: '三种视觉风格，可关闭、可带图标。' },
      { id: 'result', title: 'Result 结果页', name: 'CgxResult', desc: '操作结果反馈，内置 404 / 403 / 500。' },
    ],
  },
  {
    title: '布局',
    items: [
      { id: 'row', title: 'Row 行', name: 'CgxRow', desc: '24 栅格的行容器，支持 gutter 与对齐。' },
      { id: 'col', title: 'Col 列', name: 'CgxCol', desc: '栅格列，支持 span / offset / 响应式断点。' },
      { id: 'layout', title: 'Layout 布局', name: 'CgxLayout', desc: '页面级布局容器。' },
      { id: 'header', title: 'Header 页头', name: 'CgxHeader', desc: '布局顶栏。' },
      { id: 'sider', title: 'Sider 侧栏', name: 'CgxSider', desc: '布局侧边栏，可折叠。' },
      { id: 'content', title: 'Content 内容区', name: 'CgxContent', desc: '布局主内容区。' },
      { id: 'footer', title: 'Footer 页脚', name: 'CgxFooter', desc: '布局页脚。' },
      { id: 'page-header', title: 'PageHeader 页头', name: 'CgxPageHeader', desc: '页面标题 + 描述 + 返回 + 操作区。' },
      { id: 'splitter', title: 'Splitter 分栏', name: 'CgxSplitter', desc: '可拖拽分栏，水平 / 垂直。' },
      { id: 'splitter-panel', title: 'SplitterPanel 分栏面板', name: 'CgxSplitterPanel', desc: 'Splitter 的单个面板，可设最小尺寸。' },
      { id: 'scroll-view', title: 'ScrollView 滚动视图', name: 'CgxScrollView', desc: '边缘渐隐、滚动进度、到底加载、编程式滚动。' },
      { id: 'scrollbar', title: 'Scrollbar 滚动条', name: 'CgxScrollbar', desc: '自绘滚动条，原生滚动兜底。' },
      { id: 'affix', title: 'Affix 固钉', name: 'CgxAffix', desc: '滚动到指定位置后把内容固定住。' },
      { id: 'backtop', title: 'Backtop 回到顶部', name: 'CgxBacktop', desc: '带滚动进度环的回到顶部按钮。' },
      { id: 'float-button', title: 'FloatButton 悬浮按钮', name: 'CgxFloatButton', desc: '固定在角落的圆形操作入口。' },
    ],
  },
  {
    title: '排版',
    items: [
      { id: 'title', title: 'Title 标题', name: 'CgxTitle', desc: '一到五级标题。' },
      { id: 'text', title: 'Text 文本', name: 'CgxText', desc: '文本语义色 / 加粗 / 删除线 / 省略。' },
      { id: 'paragraph', title: 'Paragraph 段落', name: 'CgxParagraph', desc: '段落文本，可折叠展开。' },
      { id: 'link', title: 'Link 链接', name: 'CgxLink', desc: '文字链接，支持下划线与禁用。' },
      { id: 'ellipsis', title: 'Ellipsis 文本省略', name: 'CgxEllipsis', desc: '单行 / 多行省略，可展开收起。' },
      { id: 'highlight', title: 'Highlight 高亮', name: 'CgxHighlight', desc: '把匹配到的关键词高亮出来。' },
      { id: 'copy-text', title: 'CopyText 可复制文本', name: 'CgxCopyText', desc: '点击复制，带成功提示。' },
      { id: 'marquee', title: 'Marquee 跑马灯', name: 'CgxMarquee', desc: '无缝滚动公告。' },
      { id: 'barrage', title: 'Barrage 弹幕', name: 'CgxBarrage', desc: '多轨飘过的弹幕，窄屏自动减轨，支持多色彩。' },
      { id: 'kbd', title: 'Kbd 键盘按键', name: 'CgxKbd', desc: '键帽样式的按键提示，组合键自动用 + 连接。' },
      { id: 'code-block', title: 'CodeBlock 代码块', name: 'CgxCodeBlock', desc: '零依赖极简高亮、行号、文件名与一键复制。' },
    ],
  },
  {
    title: '表单',
    items: [
      { id: 'input', title: 'Input 输入框', name: 'CgxInput', desc: 'textarea / autosize / 密码可见 / 字数计数（单行右侧、多行右下角）。' },
      { id: 'input-number', title: 'InputNumber 数字输入', name: 'CgxInputNumber', desc: '长按连续加减、精度、范围限制。' },
      { id: 'switch', title: 'Switch 开关', name: 'CgxSwitch', desc: '开关，支持文字与加载态。' },
      { id: 'checkbox', title: 'Checkbox 多选框', name: 'CgxCheckbox', desc: '单个多选框，可半选。' },
      { id: 'checkbox-group', title: 'CheckboxGroup 多选组', name: 'CgxCheckboxGroup', desc: '多选框组，支持方向与全选。' },
      { id: 'radio', title: 'Radio 单选框', name: 'CgxRadio', desc: '单个单选框。' },
      { id: 'radio-group', title: 'RadioGroup 单选组', name: 'CgxRadioGroup', desc: '单选组，支持按钮组样式。' },
      { id: 'select', title: 'Select 选择器', name: 'CgxSelect', desc: '多选 / 搜索 / 分组 / 虚拟滚动。' },
      { id: 'autocomplete', title: 'Autocomplete 联想', name: 'CgxAutocomplete', desc: '本地 + 远程防抖联想输入。' },
      { id: 'date-picker', title: 'DatePicker 日期选择', name: 'CgxDatePicker', desc: '日期面板，点标题可快速跳年 / 跳月。' },
      { id: 'date-range-picker', title: 'DateRangePicker 日期区间', name: 'CgxDateRangePicker', desc: '起止日期区间选择。' },
      { id: 'time-picker', title: 'TimePicker 时间选择', name: 'CgxTimePicker', desc: '时分秒 / 步长 / 范围限制。' },
      { id: 'time-range-picker', title: 'TimeRangePicker 时间区间', name: 'CgxTimeRangePicker', desc: '起止时间区间选择。' },
      { id: 'slider', title: 'Slider 滑块', name: 'CgxSlider', desc: '单值 / 区间 / 竖向 / 刻度 / 气泡。' },
      { id: 'rate', title: 'Rate 评分', name: 'CgxRate', desc: '半星、分档文字。' },
      { id: 'segmented', title: 'Segmented 分段控制', name: 'CgxSegmented', desc: '分段选择器，可带图标。' },
      { id: 'upload', title: 'Upload 上传', name: 'CgxUpload', desc: '拖拽上传、进度、失败重试。' },
      { id: 'form', title: 'Form 表单', name: 'CgxForm', desc: '表单容器，规则校验 / 滚动到错误。' },
      { id: 'form-item', title: 'FormItem 表单项', name: 'CgxFormItem', desc: '标签、必填星号与校验信息。' },
      { id: 'cascader', title: 'Cascader 级联选择', name: 'CgxCascader', desc: '多列级联 / 搜索 / 任意层级提交。' },
      { id: 'transfer', title: 'Transfer 穿梭框', name: 'CgxTransfer', desc: '穿梭框，支持搜索与虚拟滚动。' },
      { id: 'color-picker', title: 'ColorPicker 颜色选择', name: 'CgxColorPicker', desc: 'HSV 面板 / 预设 / 色调阶 / 吸管取色。' },
      { id: 'mentions', title: 'Mentions 提及', name: 'CgxMentions', desc: '@ 提及输入。' },
      { id: 'tag-input', title: 'TagInput 标签输入', name: 'CgxTagInput', desc: '回车成标签的输入框。' },
      { id: 'pin-input', title: 'PinInput 验证码输入', name: 'CgxPinInput', desc: '分段输入，自动跳格、粘贴分发。' },
      { id: 'rich-text-editor', title: 'RichTextEditor 富文本编辑器', name: 'CgxRichTextEditor', desc: '零依赖 contenteditable：工具栏 / 撤销重做（快照栈，所有操作都能撤）/ 标题列表 / 引用 / 行内代码 / 代码块（行号 + 语法高亮 + Tab 缩进，头部自绘语言下拉 / 复制 / 删除）/ 字体颜色（色板 + 自选 HSV 面板）/ 行高（1 倍基准）/ 链接 / 图片音视频上传 / 表格（贴在表格上的增删行列操作条）/ 字数统计。' },
    ],
  },
  {
    title: '数据展示',
    items: [
      { id: 'table', title: 'Table 表格', name: 'CgxTable', desc: '虚拟滚动 / 排序 / 列设置（显隐·冻结·排序）/ 拖拽列宽并缓存 / 卡片模式。' },
      { id: 'tree', title: 'Tree 树形控件', name: 'CgxTree', desc: '勾选联动 / 半选 / 虚拟滚动 / 懒加载。' },
      { id: 'tree-select', title: 'TreeSelect 树选择', name: 'CgxTreeSelect', desc: '下拉里的树形选择。' },
      { id: 'virtual-list', title: 'VirtualList 虚拟列表', name: 'CgxVirtualList', desc: '定高虚拟列表 + 无限加载。' },
      { id: 'pagination', title: 'Pagination 分页', name: 'CgxPagination', desc: '页码、跳转、每页条数。' },
      { id: 'progress', title: 'Progress 进度条', name: 'CgxProgress', desc: '线型 / 环形 / 不确定态 / 条纹动画。' },
      { id: 'skeleton', title: 'Skeleton 骨架屏', name: 'CgxSkeleton', desc: '加载中的占位骨架。' },
      { id: 'spin', title: 'Spin 加载中', name: 'CgxSpin', desc: '四种指示器 / 包裹遮罩 / 全屏。' },
      { id: 'timeline', title: 'Timeline 时间线', name: 'CgxTimeline', desc: '竖向时间线。' },
      { id: 'timeline-item', title: 'TimelineItem 时间线节点', name: 'CgxTimelineItem', desc: '时间线里的单个节点。' },
      { id: 'statistic', title: 'Statistic 统计数值', name: 'CgxStatistic', desc: '数值展示，带前后缀。' },
      { id: 'count-to', title: 'CountTo 数字滚动', name: 'CgxCountTo', desc: '逐位滚动 / 补间 / 翻牌，多种缓动。' },
      { id: 'countdown', title: 'Countdown 倒计时', name: 'CgxCountdown', desc: '目标时间或剩余时长倒计时。' },
      { id: 'descriptions', title: 'Descriptions 描述列表', name: 'CgxDescriptions', desc: '键值对描述列表。' },
      { id: 'descriptions-item', title: 'DescriptionsItem 描述项', name: 'CgxDescriptionsItem', desc: '描述列表里的一项。' },
      { id: 'watermark', title: 'Watermark 水印', name: 'CgxWatermark', desc: 'canvas 生成、纯 CSS 平铺的水印。' },
      { id: 'calendar', title: 'Calendar 日历', name: 'CgxCalendar', desc: '月历视图，点标题可快速选年 / 月，可自定义单元格。' },
      { id: 'carousel', title: 'Carousel 走马灯', name: 'CgxCarousel', desc: 'slide / fade 轮播。' },
      { id: 'carousel-item', title: 'CarouselItem 轮播项', name: 'CgxCarouselItem', desc: '轮播里的一屏。' },
      { id: 'image', title: 'Image 图片', name: 'CgxImage', desc: '缩放 / 旋转 / 多图预览。' },
      { id: 'list', title: 'List 列表', name: 'CgxList', desc: '带头部、底部与分页的列表。' },
      { id: 'comment', title: 'Comment 评论', name: 'CgxComment', desc: '评论项：头像、作者、内容、操作。' },
      { id: 'json-viewer', title: 'JsonViewer JSON 树', name: 'CgxJsonViewer', desc: '折叠 / 搜索高亮 / 复制路径 / 深浅主题。' },
      { id: 'qrcode', title: 'QRCode 二维码', name: 'CgxQRCode', desc: '内置编码器，SVG 渲染 / 中心 logo / 导出 PNG。' },
      { id: 'barcode', title: 'Barcode 条形码', name: 'CgxBarcode', desc: 'Code128 / Code39 / EAN / UPC / ITF-14。' },
    ],
  },
  {
    title: '时间',
    items: [
      { id: 'analog-clock', title: 'AnalogClock 石英钟', name: 'CgxAnalogClock', desc: '指针表盘，秒针可连续扫动，三种风格。' },
      { id: 'digital-clock', title: 'DigitalClock 卡片数字钟', name: 'CgxDigitalClock', desc: '翻牌卡片 / 数码管 / 纯文字，可带日期星期。' },
      { id: 'flip-clock', title: 'FlipClock 翻页钟', name: 'CgxFlipClock', desc: '上下两片真翻，老式车站翻牌那种感觉。' },
      { id: 'word-clock', title: 'WordClock 文字钟', name: 'CgxWordClock', desc: '把时间念出来：申时 · 午后，五点二十七分。' },
      { id: 'ring-clock', title: 'RingClock 环形钟', name: 'CgxRingClock', desc: '三个同心环走时分秒，中间是数字。' },
    ],
  },
  {
    title: '导航',
    items: [
      { id: 'tabs', title: 'Tabs 标签页', name: 'CgxTabs', desc: 'line / card / segment，四个方向。' },
      { id: 'tab-pane', title: 'TabPane 标签面板', name: 'CgxTabPane', desc: '标签页里的单个面板。' },
      { id: 'menu', title: 'Menu 菜单', name: 'CgxMenu', desc: '纵向 / 横向 / 折叠 / 手风琴。' },
      { id: 'menu-item', title: 'MenuItem 菜单项', name: 'CgxMenuItem', desc: '菜单叶子节点。' },
      { id: 'sub-menu', title: 'SubMenu 子菜单', name: 'CgxSubMenu', desc: '可展开的子菜单。' },
      { id: 'anchor', title: 'Anchor 锚点', name: 'CgxAnchor', desc: '滚动高亮 + 吸顶的锚点导航。' },
      { id: 'collapse', title: 'Collapse 折叠面板', name: 'CgxCollapse', desc: '折叠面板组，支持手风琴。' },
      { id: 'collapse-item', title: 'CollapseItem 折叠项', name: 'CgxCollapseItem', desc: '折叠面板里的一项。' },
      { id: 'steps', title: 'Steps 步骤条', name: 'CgxSteps', desc: '横向 / 纵向 / 可点击步骤条。' },
      { id: 'step', title: 'Step 步骤', name: 'CgxStep', desc: '步骤条里的单步。' },
      { id: 'breadcrumb', title: 'Breadcrumb 面包屑', name: 'CgxBreadcrumb', desc: '层级路径导航。' },
      { id: 'breadcrumb-item', title: 'BreadcrumbItem 面包屑项', name: 'CgxBreadcrumbItem', desc: '面包屑里的一级。' },
    ],
  },
  {
    title: '反馈 / 弹层',
    items: [
      { id: 'modal', title: 'Modal 对话框', name: 'CgxModal', desc: '模态对话框，可拖拽 / 自定义底部。' },
      { id: 'drawer', title: 'Drawer 抽屉', name: 'CgxDrawer', desc: '四个方向滑出的抽屉。' },
      { id: 'tooltip', title: 'Tooltip 文字提示', name: 'CgxTooltip', desc: 'hover 提示，自动翻转。' },
      { id: 'popover', title: 'Popover 气泡卡片', name: 'CgxPopover', desc: 'hover / click / focus 触发的浮层。' },
      { id: 'popconfirm', title: 'Popconfirm 气泡确认', name: 'CgxPopconfirm', desc: '二次确认浮层，支持异步 loading。' },
      { id: 'dropdown', title: 'Dropdown 下拉菜单', name: 'CgxDropdown', desc: '下拉菜单，支持图标、快捷键、危险项。' },
      { id: 'tour', title: 'Tour 漫游引导', name: 'CgxTour', desc: '聚光灯分步引导。' },
      { id: 'command-palette', title: 'CommandPalette 命令面板', name: 'CgxCommandPalette', desc: '⌘K 命令面板，模糊匹配 + 虚拟滚动。' },
      { id: 'message', title: 'message 全局提示', name: '', desc: '轻量全局提示，命令式调用。', api: true },
      { id: 'notification', title: 'notification 通知', name: '', desc: '四角弹出的通知，可带标题与正文。', api: true },
      { id: 'dialog', title: 'dialog 对话框 API', name: '', desc: 'confirm / alert / prompt，返回 Promise。', api: true },
      { id: 'loading', title: 'loading 加载', name: '', desc: '全屏 / 局部加载，自动关闭。', api: true },
    ],
  },
  {
    title: '图表',
    items: [
      { id: 'chart', title: 'Chart 图表', name: 'CgxChart', desc: 'canvas 自绘，直接吃 ECharts 的 option。' },
      { id: 'line-chart', title: 'LineChart 折线图', name: 'CgxLineChart', desc: '折线 / 面积 / 平滑 / 堆叠。' },
      { id: 'bar-chart', title: 'BarChart 柱状图', name: 'CgxBarChart', desc: '分组与堆叠柱状图，柱顶圆角。' },
      { id: 'pie-chart', title: 'PieChart 饼图', name: 'CgxPieChart', desc: '饼图 / 环形 / 玫瑰图，带引线标签。' },
      { id: 'scatter-chart', title: 'ScatterChart 散点图', name: 'CgxScatterChart', desc: '看两维数据的相关性，数据直接写 [x, y]。' },
      { id: 'area-chart', title: 'AreaChart 面积图', name: 'CgxAreaChart', desc: '折线加面积填充，看累积与占比变化。' },
      { id: 'rose-chart', title: 'RoseChart 玫瑰图', name: 'CgxRoseChart', desc: '南丁格尔玫瑰，扇区半径随数值变化。' },
      { id: 'radar-chart', title: 'RadarChart 雷达图', name: 'CgxRadarChart', desc: '多维能力对比，多边形 / 圆形两种外框。' },
      { id: 'gauge-chart', title: 'GaugeChart 仪表盘', name: 'CgxGaugeChart', desc: '单值读数，进度环 + 指针 + 刻度。' },
      { id: 'funnel-chart', title: 'FunnelChart 漏斗图', name: 'CgxFunnelChart', desc: '转化率逐层收窄，标签可放左右两侧。' },
    ],
  },
  {
    title: '其他',
    items: [
      { id: 'signature', title: 'Signature 手写签名', name: 'CgxSignature', desc: 'Canvas 签名，撤销 / 清空 / 导出。' },
      { id: 'image-cropper', title: 'ImageCropper 图片裁剪', name: 'CgxImageCropper', desc: '拖拽裁剪、缩放、固定比例、圆形。' },
      { id: 'config-provider', title: 'ConfigProvider 全局配置', name: 'CgxConfigProvider', desc: '统一设置尺寸、语言、禁用态。' },
    ],
  },
]

export const ALL_ENTRIES: DocEntry[] = GROUPS.flatMap((g) => g.items)

export const GROUP_OF = new Map<string, string>()
for (const g of GROUPS) for (const it of g.items) GROUP_OF.set(it.id, g.title)

export function findEntry(id: string): DocEntry | undefined {
  return ALL_ENTRIES.find((e) => e.id === id)
}
