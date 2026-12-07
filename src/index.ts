import type { App, Plugin } from 'vue'

import './styles/index.css'
import './components/dialog/dialog.css'

/* ---------- 基础 ---------- */
import CgxIcon from './components/icon/Icon.vue'
import CgxButton from './components/button/Button.vue'
import CgxSpace from './components/space/Space.vue'
import CgxDivider from './components/divider/Divider.vue'
import CgxTag from './components/tag/Tag.vue'
import CgxBadge from './components/badge/Badge.vue'
import CgxAvatar from './components/avatar/Avatar.vue'
import CgxCard from './components/card/Card.vue'
import CgxEmpty from './components/empty/Empty.vue'
import CgxAlert from './components/alert/Alert.vue'
import CgxResult from './components/result/Result.vue'

/* ---------- 表单 ---------- */
import CgxInput from './components/input/Input.vue'
import CgxInputNumber from './components/input-number/InputNumber.vue'
import CgxSwitch from './components/switch/Switch.vue'
import CgxCheckbox from './components/checkbox/Checkbox.vue'
import CgxCheckboxGroup from './components/checkbox/CheckboxGroup.vue'
import CgxRadio from './components/radio/Radio.vue'
import CgxRadioGroup from './components/radio/RadioGroup.vue'
import CgxSelect from './components/select/Select.vue'
import CgxSlider from './components/slider/Slider.vue'
import CgxRate from './components/rate/Rate.vue'
import CgxSegmented from './components/segmented/Segmented.vue'
import CgxForm from './components/form/Form.vue'
import CgxFormItem from './components/form/FormItem.vue'

/* ---------- 数据展示 ---------- */
import CgxProgress from './components/progress/Progress.vue'
import CgxSkeleton from './components/skeleton/Skeleton.vue'
import CgxTimeline from './components/timeline/Timeline.vue'
import CgxTimelineItem from './components/timeline/TimelineItem.vue'
import CgxTable from './components/table/Table.vue'
import CgxPagination from './components/pagination/Pagination.vue'
import CgxStatistic from './components/statistic/Statistic.vue'
import CgxDescriptions from './components/descriptions/Descriptions.vue'
import CgxDescriptionsItem from './components/descriptions/DescriptionsItem.vue'
import CgxWatermark from './components/watermark/Watermark.vue'

/* ---------- 导航 ---------- */
import CgxTabs from './components/tabs/Tabs.vue'
import CgxTabPane from './components/tabs/TabPane.vue'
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

export {
  /* 基础 */
  CgxIcon,
  CgxButton,
  CgxSpace,
  CgxDivider,
  CgxTag,
  CgxBadge,
  CgxAvatar,
  CgxCard,
  CgxEmpty,
  CgxAlert,
  CgxResult,
  /* 表单 */
  CgxInput,
  CgxInputNumber,
  CgxSwitch,
  CgxCheckbox,
  CgxCheckboxGroup,
  CgxRadio,
  CgxRadioGroup,
  CgxSelect,
  CgxSlider,
  CgxRate,
  CgxSegmented,
  CgxForm,
  CgxFormItem,
  /* 数据展示 */
  CgxProgress,
  CgxSkeleton,
  CgxTimeline,
  CgxTimelineItem,
  CgxTable,
  CgxPagination,
  CgxStatistic,
  CgxDescriptions,
  CgxDescriptionsItem,
  CgxWatermark,
  /* 导航 */
  CgxTabs,
  CgxTabPane,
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

/* ---------- 组合式函数 ---------- */
export * from './composables'

/* ---------- 类型 ---------- */
export type { SelectOption, SelectValue } from './components/select/types'
export type { TableColumn, TableAlign, SortOrder } from './components/table/types'
export type { DropdownItem } from './components/dropdown/types'
export type { FormRule } from './components/form/context'
export type { SegmentedOption, SegmentedValue } from './components/segmented/types'
export type { SliderValue } from './components/slider/types'
export type { StepStatus } from './components/steps/context'
export type { IconName } from './components/icon/icons'
export { ICONS } from './components/icon/icons'

/* ---------- 全量注册 ---------- */
const components = {
  CgxIcon,
  CgxButton,
  CgxSpace,
  CgxDivider,
  CgxTag,
  CgxBadge,
  CgxAvatar,
  CgxCard,
  CgxEmpty,
  CgxAlert,
  CgxResult,
  CgxInput,
  CgxInputNumber,
  CgxSwitch,
  CgxCheckbox,
  CgxCheckboxGroup,
  CgxRadio,
  CgxRadioGroup,
  CgxSelect,
  CgxSlider,
  CgxRate,
  CgxSegmented,
  CgxForm,
  CgxFormItem,
  CgxProgress,
  CgxSkeleton,
  CgxTimeline,
  CgxTimelineItem,
  CgxTable,
  CgxPagination,
  CgxStatistic,
  CgxDescriptions,
  CgxDescriptionsItem,
  CgxWatermark,
  CgxTabs,
  CgxTabPane,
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
}

const CgxUI: Plugin = {
  install(app: App) {
    for (const [name, comp] of Object.entries(components)) {
      app.component(name, comp as never)
    }
  },
}

export { components }
export default CgxUI
