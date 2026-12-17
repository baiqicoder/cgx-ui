import type { App, Plugin } from 'vue'

import './styles/index.css'
import './components/dialog/dialog.css'
/* ---------- 应用级配置：install 里会直接调用，必须本地 import（只 re-export 不会产生本地绑定） ---------- */
import { applyGlobalConfig } from './components/config-provider'
import type { ConfigProviderOptions } from './components/config-provider'

/* ---------- 基础 ---------- */
import CgxIcon from './components/icon/Icon.vue'
import CgxButton from './components/button/Button.vue'
import CgxSpace from './components/space/Space.vue'
import CgxFlex from './components/flex/Flex.vue'
import CgxDivider from './components/divider/Divider.vue'
import CgxTag from './components/tag/Tag.vue'
import CgxBadge from './components/badge/Badge.vue'
import CgxAvatar from './components/avatar/Avatar.vue'
import CgxCard from './components/card/Card.vue'
import CgxEmpty from './components/empty/Empty.vue'
import CgxAlert from './components/alert/Alert.vue'
import CgxResult from './components/result/Result.vue'
import CgxConfigProvider from './components/config-provider/ConfigProvider.vue'

/* ---------- 表单 ---------- */
import CgxInput from './components/input/Input.vue'
import CgxInputNumber from './components/input-number/InputNumber.vue'
import CgxSwitch from './components/switch/Switch.vue'
import CgxCheckbox from './components/checkbox/Checkbox.vue'
import CgxCheckboxGroup from './components/checkbox/CheckboxGroup.vue'
import CgxRadio from './components/radio/Radio.vue'
import CgxRadioGroup from './components/radio/RadioGroup.vue'
import CgxSelect from './components/select/Select.vue'
import CgxAutocomplete from './components/autocomplete/Autocomplete.vue'
import CgxDatePicker from './components/date-picker/DatePicker.vue'
import CgxSlider from './components/slider/Slider.vue'
import CgxRate from './components/rate/Rate.vue'
import CgxSegmented from './components/segmented/Segmented.vue'
import CgxUpload from './components/upload/Upload.vue'
import CgxForm from './components/form/Form.vue'
import CgxFormItem from './components/form/FormItem.vue'

/* ---------- 数据展示 ---------- */
import CgxProgress from './components/progress/Progress.vue'
import CgxSkeleton from './components/skeleton/Skeleton.vue'
import CgxSpin from './components/spin/Spin.vue'
import CgxTimeline from './components/timeline/Timeline.vue'
import CgxTimelineItem from './components/timeline/TimelineItem.vue'
import CgxTable from './components/table/Table.vue'
import CgxTree from './components/tree/Tree.vue'
import CgxVirtualList from './components/virtual-list/VirtualList.vue'
import CgxPagination from './components/pagination/Pagination.vue'
import CgxStatistic from './components/statistic/Statistic.vue'
import CgxCountTo from './components/count-to/CountTo.vue'
import CgxCountdown from './components/countdown/Countdown.vue'

/* ---------- 时钟 ---------- */
import CgxAnalogClock from './components/analog-clock/AnalogClock.vue'
import CgxDigitalClock from './components/digital-clock/DigitalClock.vue'
import CgxFlipClock from './components/flip-clock/FlipClock.vue'
import CgxWordClock from './components/word-clock/WordClock.vue'
import CgxRingClock from './components/ring-clock/RingClock.vue'
import CgxDescriptions from './components/descriptions/Descriptions.vue'
import CgxDescriptionsItem from './components/descriptions/DescriptionsItem.vue'
import CgxWatermark from './components/watermark/Watermark.vue'
import CgxCalendar from './components/calendar/Calendar.vue'
import CgxCarousel from './components/carousel/Carousel.vue'
import CgxCarouselItem from './components/carousel/CarouselItem.vue'
import CgxImage from './components/image/Image.vue'

/* ---------- 导航 ---------- */
import CgxTabs from './components/tabs/Tabs.vue'
import CgxTabPane from './components/tabs/TabPane.vue'
import CgxMenu from './components/menu/Menu.vue'
import CgxMenuItem from './components/menu/MenuItem.vue'
import CgxSubMenu from './components/menu/SubMenu.vue'
import CgxAnchor from './components/anchor/Anchor.vue'
import CgxCollapse from './components/collapse/Collapse.vue'
import CgxCollapseItem from './components/collapse/CollapseItem.vue'
import CgxSteps from './components/steps/Steps.vue'
import CgxStep from './components/steps/Step.vue'
import CgxBreadcrumb from './components/breadcrumb/Breadcrumb.vue'
import CgxBreadcrumbItem from './components/breadcrumb/BreadcrumbItem.vue'
import CgxAffix from './components/affix/Affix.vue'
import CgxBacktop from './components/backtop/Backtop.vue'

/* ---------- 弹层 ---------- */
import CgxModal from './components/modal/Modal.vue'
import CgxDrawer from './components/drawer/Drawer.vue'
import CgxTooltip from './components/tooltip/Tooltip.vue'
import CgxPopover from './components/popover/Popover.vue'
import CgxPopconfirm from './components/popconfirm/Popconfirm.vue'
import CgxDropdown from './components/dropdown/Dropdown.vue'
import CgxTour from './components/tour/Tour.vue'
import CgxCommandPalette from './components/command-palette/CommandPalette.vue'

/* ---------- 布局 / 高级交互 ---------- */
import CgxScrollbar from './components/scrollbar/Scrollbar.vue'
import CgxScrollView from './components/scroll-view/ScrollView.vue'
import CgxSplitter from './components/splitter/Splitter.vue'
import CgxSplitterPanel from './components/splitter/SplitterPanel.vue'
import CgxCascader from './components/cascader/Cascader.vue'
import CgxTransfer from './components/transfer/Transfer.vue'
import CgxTimePicker from './components/time-picker/TimePicker.vue'
import CgxColorPicker from './components/color-picker/ColorPicker.vue'

/* ---------- 栅格 / 布局 ---------- */
import CgxRow from './components/grid/Row.vue'
import CgxCol from './components/grid/Col.vue'
import CgxLayout from './components/layout/Layout.vue'
import CgxHeader from './components/layout/Header.vue'
import CgxSider from './components/layout/Sider.vue'
import CgxContent from './components/layout/Content.vue'
import CgxFooter from './components/layout/Footer.vue'
import CgxPageHeader from './components/page-header/PageHeader.vue'

/* ---------- 排版 ---------- */
import CgxTitle from './components/typography/Title.vue'
import CgxText from './components/typography/Text.vue'
import CgxParagraph from './components/typography/Paragraph.vue'
import CgxLink from './components/typography/Link.vue'

/* ---------- 补充表单 / 数据 ---------- */
import CgxList from './components/list/List.vue'
import CgxTreeSelect from './components/tree-select/TreeSelect.vue'
import CgxDateRangePicker from './components/date-range-picker/DateRangePicker.vue'
import CgxMentions from './components/mentions/Mentions.vue'
import CgxAvatarGroup from './components/avatar/AvatarGroup.vue'
import CgxFloatButton from './components/float-button/FloatButton.vue'

/* ---------- 细节增强 ---------- */
import CgxTagInput from './components/tag-input/TagInput.vue'
import CgxComment from './components/comment/Comment.vue'
import CgxHighlight from './components/highlight/Highlight.vue'
import CgxCopyText from './components/copy-text/CopyText.vue'
import CgxEllipsis from './components/ellipsis/Ellipsis.vue'
import CgxMarquee from './components/marquee/Marquee.vue'
import CgxBarrage from './components/barrage/Barrage.vue'
import CgxKbd from './components/kbd/Kbd.vue'
import CgxCodeBlock from './components/code-block/CodeBlock.vue'
import CgxRichTextEditor from './components/rich-text-editor/RichTextEditor.vue'
import CgxTimeRangePicker from './components/time-range-picker/TimeRangePicker.vue'
import CgxQRCode from './components/qrcode/QRCode.vue'
import CgxBarcode from './components/barcode/Barcode.vue'
import CgxPinInput from './components/pin-input/PinInput.vue'
import CgxJsonViewer from './components/json-viewer/JsonViewer.vue'
import CgxSignature from './components/signature/Signature.vue'
import CgxImageCropper from './components/image-cropper/ImageCropper.vue'
import CgxChart from './components/chart/Chart.vue'
import CgxLineChart from './components/chart/LineChart.vue'
import CgxBarChart from './components/chart/BarChart.vue'
import CgxPieChart from './components/chart/PieChart.vue'
import CgxScatterChart from './components/chart/ScatterChart.vue'
import CgxAreaChart from './components/chart/AreaChart.vue'
import CgxRoseChart from './components/chart/RoseChart.vue'
import CgxRadarChart from './components/chart/RadarChart.vue'
import CgxGaugeChart from './components/chart/GaugeChart.vue'
import CgxFunnelChart from './components/chart/FunnelChart.vue'

export {
  /* 基础 */
  CgxIcon,
  CgxButton,
  CgxSpace,
  CgxFlex,
  CgxDivider,
  CgxTag,
  CgxBadge,
  CgxAvatar,
  CgxCard,
  CgxEmpty,
  CgxAlert,
  CgxResult,
  /* 全局配置 */
  CgxConfigProvider,
  /* 表单 */
  CgxInput,
  CgxInputNumber,
  CgxSwitch,
  CgxCheckbox,
  CgxCheckboxGroup,
  CgxRadio,
  CgxRadioGroup,
  CgxSelect,
  CgxAutocomplete,
  CgxDatePicker,
  CgxSlider,
  CgxRate,
  CgxSegmented,
  CgxUpload,
  CgxForm,
  CgxFormItem,
  /* 数据展示 */
  CgxProgress,
  CgxSkeleton,
  CgxSpin,
  CgxTimeline,
  CgxTimelineItem,
  CgxTable,
  CgxTree,
  CgxVirtualList,
  CgxPagination,
  CgxStatistic,
  CgxCountTo,
  CgxCountdown,
  CgxAnalogClock,
  CgxDigitalClock,
  CgxFlipClock,
  CgxWordClock,
  CgxRingClock,
  CgxDescriptions,
  CgxDescriptionsItem,
  CgxWatermark,
  CgxCalendar,
  CgxCarousel,
  CgxCarouselItem,
  CgxImage,
  /* 导航 */
  CgxTabs,
  CgxTabPane,
  CgxMenu,
  CgxMenuItem,
  CgxSubMenu,
  CgxAnchor,
  CgxCollapse,
  CgxCollapseItem,
  CgxSteps,
  CgxStep,
  CgxBreadcrumb,
  CgxBreadcrumbItem,
  CgxAffix,
  CgxBacktop,
  /* 弹层 */
  CgxModal,
  CgxDrawer,
  CgxTooltip,
  CgxPopover,
  CgxPopconfirm,
  CgxDropdown,
  /* 布局 / 高级交互 */
  CgxScrollView,
  CgxScrollbar,
  CgxSplitter,
  CgxSplitterPanel,
  CgxCascader,
  CgxTransfer,
  CgxTimePicker,
  CgxColorPicker,
  CgxTour,
  CgxCommandPalette,
  /* 栅格 / 布局 */
  CgxRow,
  CgxCol,
  CgxLayout,
  CgxHeader,
  CgxSider,
  CgxContent,
  CgxFooter,
  CgxPageHeader,
  /* 排版 */
  CgxTitle,
  CgxText,
  CgxParagraph,
  CgxLink,
  /* 补充表单 / 数据 */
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
  CgxBarrage,
  CgxTimeRangePicker,
  CgxQRCode,
  CgxBarcode,
  CgxPinInput,
  CgxJsonViewer,
  CgxSignature,
  CgxImageCropper,
  CgxChart,
  CgxLineChart,
  CgxBarChart,
  CgxPieChart,
  CgxScatterChart,
  CgxAreaChart,
  CgxRoseChart,
  CgxRadarChart,
  CgxGaugeChart,
  CgxFunnelChart,
  CgxKbd,
  CgxCodeBlock,
  CgxRichTextEditor,
}

/* ---------- 命令式 API ---------- */
export { message } from './components/message'
export type { MessageApi, MessageItem, MessageOptions, MessageType } from './components/message'

export { notification } from './components/notification'
export type {
  NotificationApi,
  NotificationItem,
  NotificationOptions,
  NotificationPosition,
  NotificationType,
} from './components/notification'

export { dialog } from './components/dialog'
export type { DialogApi, DialogOptions, DialogHandle } from './components/dialog'

export {
  CONFIG_PROVIDER_KEY,
  applyGlobalConfig,
  provideGlobalConfig,
  useGlobalConfig,
  useMergedDisabled,
  useMergedSize,
  zhCN,
  enUS,
  LOCALES,
  getLocale,
} from './components/config-provider'
export type {
  CgxLocale,
  ComponentSize,
  ConfigProviderOptions,
  GlobalConfig,
} from './components/config-provider'

export { loading } from './components/loading'
export type { LoadingHandle, LoadingOptions } from './components/loading'

/* ---------- 组合式函数 ---------- */
export * from './composables'

/* ---------- 类型 ---------- */
export type { ScrollViewState, ScrollViewDirection, ScrollViewScrollbarMode } from './components/scroll-view/types'
export type { CountToEffect, CountToEasing } from './components/count-to/types'
export type { SelectOption, SelectValue } from './components/select/types'
export type {
  TableColumn,
  TableAlign,
  SortOrder,
  TableColumnState,
} from './components/table/types'
export type { TreeNode, FlatTreeNode, CheckState } from './components/tree/types'
export type { DropdownItem } from './components/dropdown/types'
export type { FormRule } from './components/form/context'
export type { SegmentedOption, SegmentedValue } from './components/segmented/types'
export type { SliderValue } from './components/slider/types'
export type { StepStatus } from './components/steps/context'
export type { AnchorItem } from './components/anchor/types'
export type { AutocompleteItem } from './components/autocomplete/types'
export type { UploadFile, UploadStatus, UploadRequestFn, UploadRequestOptions } from './components/upload/types'
export type { MentionOption } from './components/mentions/types'
export { DEFAULT_TOOLS } from './components/rich-text-editor/types'
export type { RichTextTool, RichTextToolDef } from './components/rich-text-editor/types'
export type { ColSize } from './components/grid/types'
export type { IconName } from './components/icon/icons'
export type { BarrageItem, BarrageSource } from './components/barrage/types'
export { ICONS } from './components/icon/icons'
export type { CascaderOption, CascaderValue } from './components/cascader/types'
export type { TransferItem, TransferKey } from './components/transfer/types'
export type { TourStep, TourPlacement } from './components/tour/types'
export type { CommandItem } from './components/command-palette/types'
export type { Rgb, Hsv } from './components/color-picker/color-utils'
export {
  hexToRgb,
  rgbToHex,
  rgbToHsv,
  hsvToRgb,
  hsvToHex,
  hexToHsv,
  toneScale,
} from './components/color-picker/color-utils'

/* ---------- 二维码编码器（可单独拿来自己渲染） ---------- */
export { encodeQR } from './components/qrcode/qrcode-core'
export type { QRLevel, QRMatrix, QRMode, QREncodeOptions } from './components/qrcode/types'
export type { JsonRow, JsonValueType } from './components/json-viewer/types'

/* ---------- 图表：canvas 自绘，数据结构对齐 ECharts ---------- */
export type {
  ChartAxis,
  ChartAxisLabel,
  ChartBarSeries,
  ChartDataItem,
  ChartGrid,
  ChartHit,
  ChartItemStyle,
  ChartLegend,
  ChartLineSeries,
  ChartOption,
  ChartPieDataItem,
  ChartPieSeries,
  ChartFunnelDataItem,
  ChartFunnelSeries,
  ChartGaugeDataItem,
  ChartGaugeSeries,
  ChartRadar,
  ChartRadarDataItem,
  ChartRadarIndicator,
  ChartRadarSeries,
  ChartPoint,
  ChartScatterSeries,
  ChartSeries,
  ChartSeriesType,
  ChartTitle,
  ChartTooltip,
} from './components/chart/types'

/* ---------- 条形码编码器（Code128 / Code39 / EAN-13 / EAN-8 / UPC-A / ITF-14） ---------- */
export {
  code39Checksum,
  ean13Checksum,
  encodeBarcode,
  encodeCode128,
  encodeCode39,
  encodeEAN13,
  encodeEAN8,
  encodeITF14,
  encodeUPCA,
  mod10Checksum,
} from './components/barcode/barcode-codec'
export type {
  BarcodeFormat,
  BarcodeResult,
  Code128Result,
  Code128Set,
  Code39Result,
  Ean13Result,
  Ean8Result,
  Itf14Result,
  TextGroup,
  UpcAResult,
} from './components/barcode/barcode-codec'

/* ---------- 全量注册 ---------- */
const components = {
  CgxIcon,
  CgxButton,
  CgxSpace,
  CgxFlex,
  CgxDivider,
  CgxTag,
  CgxBadge,
  CgxAvatar,
  CgxCard,
  CgxEmpty,
  CgxAlert,
  CgxResult,
  CgxConfigProvider,
  CgxInput,
  CgxInputNumber,
  CgxSwitch,
  CgxCheckbox,
  CgxCheckboxGroup,
  CgxRadio,
  CgxRadioGroup,
  CgxSelect,
  CgxAutocomplete,
  CgxDatePicker,
  CgxSlider,
  CgxRate,
  CgxSegmented,
  CgxUpload,
  CgxForm,
  CgxFormItem,
  CgxProgress,
  CgxSkeleton,
  CgxSpin,
  CgxTimeline,
  CgxTimelineItem,
  CgxTable,
  CgxTree,
  CgxVirtualList,
  CgxPagination,
  CgxStatistic,
  CgxCountTo,
  CgxCountdown,
  CgxAnalogClock,
  CgxDigitalClock,
  CgxFlipClock,
  CgxWordClock,
  CgxRingClock,
  CgxDescriptions,
  CgxDescriptionsItem,
  CgxWatermark,
  CgxCalendar,
  CgxCarousel,
  CgxCarouselItem,
  CgxImage,
  CgxTabs,
  CgxTabPane,
  CgxMenu,
  CgxMenuItem,
  CgxSubMenu,
  CgxAnchor,
  CgxCollapse,
  CgxCollapseItem,
  CgxSteps,
  CgxStep,
  CgxBreadcrumb,
  CgxBreadcrumbItem,
  CgxAffix,
  CgxBacktop,
  CgxModal,
  CgxDrawer,
  CgxTooltip,
  CgxPopover,
  CgxPopconfirm,
  CgxDropdown,
  CgxScrollView,
  CgxScrollbar,
  CgxSplitter,
  CgxSplitterPanel,
  CgxCascader,
  CgxTransfer,
  CgxTimePicker,
  CgxColorPicker,
  CgxTour,
  CgxCommandPalette,
  CgxRow,
  CgxCol,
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
  CgxBarrage,
  CgxTimeRangePicker,
  CgxQRCode,
  CgxBarcode,
  CgxPinInput,
  CgxJsonViewer,
  CgxSignature,
  CgxImageCropper,
  CgxChart,
  CgxLineChart,
  CgxBarChart,
  CgxPieChart,
  CgxScatterChart,
  CgxAreaChart,
  CgxRoseChart,
  CgxRadarChart,
  CgxGaugeChart,
  CgxFunnelChart,
  CgxKbd,
  CgxCodeBlock,
  CgxRichTextEditor,
}

const CgxUI: Plugin = {
  install(app: App, options: ConfigProviderOptions = {}) {
    for (const [name, comp] of Object.entries(components)) {
      app.component(name, comp as never)
    }
    // app.use(CgxUI, { size: 'sm', locale: enUS }) 即全局生效
    applyGlobalConfig(app, options)
  },
}

export { components }
export default CgxUI
