/**
 * 文案包：所有内置文案都从这里取，组件不再硬编码中文。
 *
 * 用法：
 *   app.use(CgxUI, { locale: enUS })          // 应用级切换
 *   <CgxConfigProvider :locale="enUS"> ... </CgxConfigProvider>
 *   <CgxConfigProvider :locale="{ confirm: 'Yes' }"> ... </CgxConfigProvider>  // 只覆盖个别字段
 *
 * 带 {xxx} 的文案是模板，组件里用 formatMessage 插值。
 * 需要按数量变词形时写 {count|item|items}：数量为 1 用第一种，其余用第二种。
 */
export interface CgxLocale {
  /** 语言标识 */
  name: string

  /* ---------- 通用 ---------- */
  /** Empty 默认描述 */
  empty: string
  /** Empty 组件的默认描述语 */
  emptyDescription: string
  /** Table 空数据 */
  tableEmpty: string
  /** Tree 空数据 */
  treeEmpty: string
  /** Select / Cascader / TreeSelect 无匹配项 */
  selectEmpty: string
  /** List 空数据 */
  listEmpty: string
  /** Select / TreeSelect / Cascader 占位符 */
  selectPlaceholder: string
  /** 确认 / 取消 */
  confirm: string
  cancel: string
  /** 加载中 */
  loading: string
  close: string
  clear: string
  reset: string
  remove: string
  retry: string
  copy: string
  /** 复制按钮的 aria 文案，{text} 为复制内容 */
  copyLabel: string
  copied: string
  copyFailed: string
  search: string
  searching: string
  back: string
  prev: string
  next: string
  finish: string
  now: string
  more: string
  /** 纯文本（代码块语言） */
  plainText: string
  /** 通用「内容不合法」 */
  invalid: string
  /** 导出 / 下载相关报错 */
  notRendered: string
  renderFailed: string
  canvasUnsupported: string
  /** 筛选输入框占位符 */
  filterPlaceholder: string

  /* ---------- 分页 ---------- */
  paginationLabel: string
  /** 分页总数文案，{total} 会被替换 */
  paginationTotal: string
  paginationPrev: string
  paginationNext: string
  paginationCurrent: string
  /** 每页条数选项，{size} 会被替换 */
  paginationPageSize: string
  paginationPageSizeLabel: string
  /** 跳转输入框前后缀 */
  paginationJumpPrefix: string
  paginationJumpSuffix: string
  paginationJumpLabel: string

  /* ---------- 表格 ---------- */
  /** 展开 / 收起（aria-label） */
  expand: string
  collapse: string
  tableColumnSettings: string
  tableColumnSettingsTip: string
  tableFreezeLeft: string
  tableFrozenLeft: string
  tableFrozenRight: string

  /* ---------- 表单校验 ---------- */
  formThisField: string
  formFailed: string
  formRequired: string
  formEmail: string
  formUrl: string
  formNumber: string
  formLen: string
  formRange: string
  formMin: string
  formMax: string
  formPattern: string
  formInvalid: string

  /* ---------- 输入类 ---------- */
  showPassword: string
  hidePassword: string
  increase: string
  decrease: string
  pinLabel: string
  pinDigit: string
  tagPlaceholder: string
  tagMaxLength: string
  tagMaxCount: string
  autoPlaceholder: string
  autoEmpty: string
  mentionPlaceholder: string
  mentionEmpty: string
  transferSearch: string
  transferToRight: string
  transferToLeft: string
  transferTitleSource: string
  transferTitleTarget: string
  transferEmptySource: string
  transferEmptyTarget: string
  rateText: string
  colorPlaceholder: string
  hue: string
  alpha: string
  hexColor: string
  /** 吸管取色 */
  eyedropper: string

  /* ---------- 上传 ---------- */
  uploadDrop: string
  uploadChoose: string
  uploadButton: string
  uploadError: string
  uploadAborted: string

  /* ---------- 弹层 / 反馈 ---------- */
  popconfirmTitle: string
  dialogAlert: string
  dialogConfirm: string
  dialogPrompt: string
  dialogInvalid: string
  tourClose: string
  closeTab: string
  closeNotification: string
  commandLabel: string
  commandSearch: string
  commandPlaceholder: string
  commandEmpty: string
  /** 底部快捷键提示 */
  commandSelect: string
  commandRun: string
  /** 底部条目计数，{count} 会被替换 */
  commandCount: string

  /* ---------- 日期时间 ---------- */
  datePlaceholder: string
  dateRangeStart: string
  dateRangeEnd: string
  dateRangePickEnd: string
  dateRangePickStart: string
  timePlaceholder: string
  timeRangeStart: string
  timeRangeEnd: string
  calendarPrevMonth: string
  calendarNextMonth: string
  calendarPrevYear: string
  calendarNextYear: string
  /** 周数表头 */
  calendarWeek: string
  /** 回到今天 / 未选择 */
  calendarToday: string
  calendarNoSelection: string
  /** 年 / 月快选的无障碍文案 */
  calendarPickYear: string
  calendarPickMonth: string
  /** 日历表头星期（日一二三四五六 / Sun Mon …） */
  weekdays: string[]
  /** 星期全称（星期日 / Sunday），时钟组件用 */
  weekdayNames: string[]
  /** 月份名称（1 月 / January） */
  months: string[]
  /** 日期模板，{year} {month} {day}，month 取 months 里的名称 */
  dateLabel: string
  /** 时间模板，{hour} {minute} */
  timeLabel: string
  /** 带秒的时间模板，{hour} {minute} {second} */
  timeLabelSecond: string
  /** 12 小时制的上午标记（上午 / AM） */
  meridiemAm: string
  /** 12 小时制的下午标记（下午 / PM） */
  meridiemPm: string
  /** 模拟时钟的 aria 文案，{hour} {minute} */
  nowLabel: string
  /** 环形钟日期，{month} {day} {week} */
  ringClockDate: string
  /** 把多段文字拼成一句话时的分隔符 */
  listSeparator: string
  unitYear: string
  unitMonth: string
  unitDay: string
  unitHour: string
  unitMinute: string
  unitSecond: string

  /* ---------- 图片 / 媒体 ---------- */
  imagePreview: string
  imageZoomIn: string
  imageZoomOut: string
  imageRotate: string
  imageMissing: string
  cropperLoading: string
  cropperFailed: string
  cropperZoom: string
  cropperHint: string
  cropperAria: string
  cropperAlt: string
  cropperApply: string

  /* ---------- 代码 / 数据展示 ---------- */
  jsonExpandAll: string
  jsonCollapseAll: string
  jsonCopyAll: string
  jsonParseFailed: string
  jsonInvalid: string
  jsonParseError: string
  jsonSummary: string
  /** 折叠节点的子项数，{count} 会被替换 */
  jsonItemCount: string
  jsonCopyPath: string
  codeCopy: string
  codeCopied: string
  codeLang: string
  codeContent: string
  codeRemove: string
  chartSeries: string
  chartCurrent: string
  chartValue: string
  /** 大数缩写单位：['', '万', '亿'] / ['', 'K', 'M'] */
  chartUnits: string[]

  /* ---------- 二维码 / 条形码 / 签名 ---------- */
  qrLabel: string
  qrRefresh: string
  qrTooLong: string
  qrEmpty: string
  qrLoading: string
  qrExpired: string
  barcodeLabel: string
  barcodeInvalid: string
  barcodeEmpty: string

  /* ---------- 编码器报错（直接抛给开发者看的 Error） ---------- */
  /** 内容为空 */
  barcodeEncodeEmpty: string
  /** 不支持的字符：{sym} 码制名，{char} 字符 */
  barcodeBadChar: string
  /** CODE128 只能编 ASCII：{char} 字符 */
  barcodeAsciiOnly: string
  /** 不支持的字符并列出可用字符表 */
  barcodeCharList: string
  /** 位数不对：{sym} 码制名，{range} 允许的位数 */
  barcodeDigits: string
  /** 校验位不符：{sym} 码制名，{check} 应为值，{actual} 实际值 */
  barcodeChecksum: string
  /** 二维码内容超出最大容量 */
  qrCapacity: string
  /** 二维码版本超出 1 ~ 40 */
  qrBadVersion: string
  /** 指定版本装不下：{version} 版本号 */
  qrVersionOverflow: string

  signUndo: string
  signClear: string
  signPlaceholder: string

  /* ---------- 无障碍标签 ---------- */
  anchorLabel: string
  breadcrumbLabel: string
  carouselLabel: string
  carouselPrev: string
  carouselNext: string
  carouselSlide: string
  carouselStatus: string
  siderExpand: string
  siderCollapse: string
  backTop: string
  floatButton: string
  posterBadge: string
  watermarkDefault: string

  /* ---------- 文字钟 ---------- */
  /** 10 个时段词：夜深 → 夜里（按时间从早到晚） */
  wordClockPeriods: string[]
  /** 文字钟日期模板，{month} 取 months 里的名称 */
  wordClockDate: string

  /* ---------- 富文本编辑器 ---------- */
  /** 工具栏按钮标题，key 为工具名（bold / undo / row-add …） */
  richTextTools: Record<string, string>
  /** 媒体名称：image / video / audio */
  richTextMedia: Record<string, string>
  richTextUploading: string
  richTextFileReadFailed: string
  richTextCustomColor: string
  richTextBackToPreset: string
  richTextSaturationValue: string
  richTextColorValue: string
  richTextTableActions: string
  richTextApply: string
  richTextRestoreDefault: string
  /** 行高选项标题，{value} 为倍数 */
  richTextLineHeight: string

  /* ---------- 主题预设 ---------- */
  /** 主题名与一句话描述，key 为主题名（album / dusk / lamp） */
  themes: Record<string, { label: string; description: string }>

  /* ---------- 文字钟 ---------- */
  /**
   * 汉字读法用到的字表。只有中文文案包需要提供，英文走英文读法。
   * 不提供时组件回落到 zhCN 里的这一份。
   */
  wordClockZh?: {
    /** 0~9 的汉字 */
    digits: string[]
    /** 「十」 */
    ten: string
    /** 十二时辰名（子 / 丑 / 寅 …） */
    shichen: string[]
    /** 时辰名后缀（「子时」） */
    shichenUnit: string
    /** 十二时辰各自对应的时段说明 */
    shichenRanges: string[]
    hour: string
    minute: string
    second: string
    /** 整点的说法（「三点整」） */
    oclock: string
    year: string
    month: string
    day: string
    /** 星期的前缀（「星期三」） */
    week: string
  }

  /* ---------- 文字钟（英文读法） ---------- */
  /**
   * 英文读法用到的词表。只有英文文案包需要提供，中文走 wordClockZh。
   * 不提供时组件回落到 enUS 里的这一份。
   */
  wordClockEn?: {
    /** 0~19：zero / one / … / nineteen */
    ones: string[]
    /** 十位：['', '', 'twenty', 'thirty', 'forty', 'fifty'] */
    tens: string[]
    /** 整点的说法（five o'clock） */
    oclock: string
  }
}

export const zhCN: CgxLocale = {
  name: 'zh-CN',

  empty: '暂无数据',
  emptyDescription: '这里空空的，像很多年前的那个下午',
  tableEmpty: '暂无数据',
  treeEmpty: '没有内容',
  selectEmpty: '没有可选项',
  listEmpty: '这里什么都没有',
  selectPlaceholder: '请选择',
  confirm: '确定',
  cancel: '取消',
  loading: '加载中',
  close: '关闭',
  clear: '清空',
  reset: '重置',
  remove: '移除',
  retry: '重试',
  copy: '复制',
  copyLabel: '复制：{text}',
  copied: '已复制',
  copyFailed: '复制失败',
  search: '搜索',
  searching: '正在查找…',
  back: '返回',
  prev: '上一步',
  next: '下一步',
  finish: '完成',
  now: '此刻',
  more: '更多',
  plainText: '纯文本',
  invalid: '内容不合法',
  notRendered: '还没有渲染',
  renderFailed: '图片渲染失败',
  canvasUnsupported: '当前环境不支持 canvas',
  filterPlaceholder: '输入关键字过滤',

  paginationLabel: '分页',
  paginationTotal: '共 {total} 条',
  paginationPrev: '上一页',
  paginationNext: '下一页',
  paginationCurrent: '当前页',
  paginationPageSize: '{size} 条/页',
  paginationPageSizeLabel: '每页条数',
  paginationJumpPrefix: '跳至',
  paginationJumpSuffix: '页',
  paginationJumpLabel: '跳转页码',

  expand: '展开',
  collapse: '收起',
  tableColumnSettings: '列设置',
  tableColumnSettingsTip: '拖动排序，勾选显示',
  tableFreezeLeft: '冻结到左侧',
  tableFrozenLeft: '已冻结在左侧，点击改到右侧',
  tableFrozenRight: '已冻结在右侧，点击取消',

  formThisField: '此项',
  formFailed: '校验未通过',
  formRequired: '{label}不能为空',
  formEmail: '请输入有效的邮箱地址',
  formUrl: '请输入有效的网址',
  formNumber: '{label}必须是数字',
  formLen: '{label}长度必须为 {len}',
  formRange: '{label}长度需在 {min} 到 {max} 之间',
  formMin: '{label}不能少于 {min}',
  formMax: '{label}不能超过 {max}',
  formPattern: '{label}格式不正确',
  formInvalid: '{label}校验未通过',

  showPassword: '显示密码',
  hidePassword: '隐藏密码',
  increase: '增加',
  decrease: '减少',
  pinLabel: '验证码，共 {length} 位',
  pinDigit: '第 {index} 位',
  tagPlaceholder: '输入后按回车',
  tagMaxLength: '最多 {max} 个字符',
  tagMaxCount: '最多 {max} 个标签',
  autoPlaceholder: '输入以搜索',
  autoEmpty: '没有匹配项',
  mentionPlaceholder: '输入 @ 提及某人',
  mentionEmpty: '没有找到相关的人',
  transferSearch: '搜索',
  transferToRight: '移入右侧',
  transferToLeft: '移回左侧',
  transferTitleSource: '待选',
  transferTitleTarget: '已选',
  transferEmptySource: '没有可选数据',
  transferEmptyTarget: '还没有选中任何项',
  rateText: '{value} 分',
  colorPlaceholder: '选择颜色',
  hue: '色相',
  alpha: '透明度',
  hexColor: '十六进制颜色',
  eyedropper: '吸管取色',

  uploadDrop: '把文件拖到这里，或',
  uploadChoose: '点击选择',
  uploadButton: '选择文件',
  uploadError: '网络错误',
  uploadAborted: '已取消',

  popconfirmTitle: '确定要执行这个操作吗？',
  dialogAlert: '提示',
  dialogConfirm: '请确认',
  dialogPrompt: '请输入',
  dialogInvalid: '输入内容不合法',
  tourClose: '关闭引导',
  closeTab: '关闭标签',
  closeNotification: '关闭通知',
  commandLabel: '命令面板',
  commandSearch: '搜索命令',
  commandPlaceholder: '输入命令或搜索…',
  commandEmpty: '没有匹配的命令',
  commandSelect: '选择',
  commandRun: '执行',
  commandCount: '{count} 项',

  datePlaceholder: '选择日期',
  dateRangeStart: '开始日期',
  dateRangeEnd: '结束日期',
  dateRangePickEnd: '请选择结束日期',
  dateRangePickStart: '请选择开始日期',
  timePlaceholder: '选择时间',
  timeRangeStart: '开始时间',
  timeRangeEnd: '结束时间',
  calendarPrevMonth: '上个月',
  calendarNextMonth: '下个月',
  calendarPrevYear: '上一年',
  calendarNextYear: '下一年',
  calendarWeek: '周',
  calendarToday: '回到今天',
  calendarNoSelection: '未选择',
  calendarPickYear: '选择年份，当前 {year} 年',
  calendarPickMonth: '选择月份',
  weekdays: ['日', '一', '二', '三', '四', '五', '六'],
  weekdayNames: ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'],
  months: [
    '1 月',
    '2 月',
    '3 月',
    '4 月',
    '5 月',
    '6 月',
    '7 月',
    '8 月',
    '9 月',
    '10 月',
    '11 月',
    '12 月',
  ],
  dateLabel: '{year} 年 {month} {day} 日',
  timeLabel: '{hour} 点 {minute} 分',
  timeLabelSecond: '{hour} 点 {minute} 分 {second} 秒',
  meridiemAm: '上午',
  meridiemPm: '下午',
  nowLabel: '现在 {hour} 点 {minute} 分',
  ringClockDate: '{month} {day} 日 {week}',
  listSeparator: '，',
  unitYear: '年',
  unitMonth: '月',
  unitDay: '天',
  unitHour: '时',
  unitMinute: '分',
  unitSecond: '秒',

  imagePreview: '图片预览',
  imageZoomIn: '放大',
  imageZoomOut: '缩小',
  imageRotate: '旋转',
  imageMissing: '图片走丢了',
  cropperLoading: '图片加载中…',
  cropperFailed: '图片加载失败',
  cropperZoom: '缩放',
  cropperHint: '拖遮罩移动图片 · 滚轮缩放（聚焦后或按住 Ctrl）',
  cropperAria: '裁剪框：方向键移动，Alt + 方向键改大小，加减号缩放，0 重置，回车裁剪',
  cropperAlt: '待裁剪图片',
  cropperApply: '裁剪',

  jsonExpandAll: '全部展开',
  jsonCollapseAll: '全部折叠',
  jsonCopyAll: '复制完整 JSON',
  jsonParseFailed: 'JSON 解析失败：{message}',
  jsonInvalid: '格式不正确',
  jsonParseError: 'JSON 解析失败',
  jsonSummary: '{nodes} 个节点 · {depth} 层 · {size}',
  jsonItemCount: '{count} 项',
  jsonCopyPath: '点击复制路径：{path}',
  codeCopy: '复制代码',
  codeCopied: '已复制',
  codeLang: '代码语言',
  codeContent: '代码内容',
  codeRemove: '删除代码块',
  chartSeries: '系列 {index}',
  chartCurrent: '当前值',
  chartValue: '数值',
  chartUnits: ['', '万', '亿'],

  qrLabel: '二维码',
  qrRefresh: '点击刷新',
  qrTooLong: '内容过长，无法生成',
  qrEmpty: '暂无内容',
  qrLoading: '生成中…',
  qrExpired: '二维码已失效',
  barcodeLabel: '条形码 {text}',
  barcodeInvalid: '内容无法编码',
  barcodeEmpty: '暂无内容',

  barcodeEncodeEmpty: '条形码内容不能为空',
  barcodeBadChar: '{sym} 不支持字符「{char}」',
  barcodeAsciiOnly: 'CODE128 不支持字符「{char}」，仅支持 ASCII 0~126',
  barcodeCharList: '{sym} 不支持字符「{char}」，可用：{chars}',
  barcodeDigits: '{sym} 需要 {range} 位数字',
  barcodeChecksum: '{sym} 校验位应为 {check}，实际是 {actual}',
  qrCapacity: '二维码内容过长，40 版本也装不下',
  qrBadVersion: '二维码版本只能是 1 ~ 40',
  qrVersionOverflow: '版本 {version} 装不下这段内容',

  signUndo: '撤销',
  signClear: '清空',
  signPlaceholder: '在此签名',

  anchorLabel: '页内导航',
  breadcrumbLabel: '面包屑导航',
  carouselLabel: '轮播图',
  carouselPrev: '上一张',
  carouselNext: '下一张',
  carouselSlide: '第 {index} 张',
  carouselStatus: '第 {index} 张，共 {total} 张',
  siderExpand: '展开侧边栏',
  siderCollapse: '收起侧边栏',
  backTop: '回到顶部',
  floatButton: '浮动按钮',
  posterBadge: '楼主',
  watermarkDefault: '逝去的美好',

  wordClockPeriods: [
    '夜深',
    '天将亮',
    '清晨',
    '上午',
    '正午',
    '午后',
    '黄昏',
    '入夜',
    '夜里',
    '夜深',
  ],
  wordClockDate: '{year} 年 {month} {day} 日',

  richTextTools: {
    undo: '撤销',
    redo: '重做',
    bold: '加粗',
    italic: '斜体',
    underline: '下划线',
    strike: '删除线',
    h1: '标题 1',
    h2: '标题 2',
    h3: '标题 3',
    paragraph: '正文',
    ul: '无序列表',
    ol: '有序列表',
    quote: '引用',
    code: '代码块',
    'inline-code': '行内代码',
    color: '字体颜色',
    'line-height': '行高',
    hr: '分隔线',
    'align-left': '左对齐',
    'align-center': '居中对齐',
    'align-right': '右对齐',
    link: '插入链接',
    unlink: '取消链接',
    image: '插入图片',
    video: '插入视频',
    audio: '插入音频',
    table: '插入表格',
    clear: '清除格式',
    'row-add': '下方加一行',
    'row-del': '删除当前行',
    'col-add': '右侧加一列',
    'col-del': '删除当前列',
    remove: '删除表格',
    'insert-table': '插入表格',
    'table-size': '{rows} 行 {cols} 列',
  },
  richTextMedia: { image: '图片', video: '视频', audio: '音频' },
  richTextUploading: '{kind}上传中…',
  richTextFileReadFailed: '文件读取失败',
  richTextCustomColor: '自定义颜色',
  richTextBackToPreset: '返回预设色板',
  richTextSaturationValue: '饱和度与明度',
  richTextColorValue: '颜色值',
  richTextTableActions: '表格操作',
  richTextApply: '应用',
  richTextRestoreDefault: '恢复默认',
  richTextLineHeight: '{value} 倍行高',

  themes: {
    album: { label: '旧相册', description: '泛黄的纸、褪色的朱砂' },
    dusk: { label: '暮色', description: '雨后黄昏、灰蓝与旧紫' },
    lamp: { label: '夜灯', description: '深夜台灯下的暖黄与旧木' },
  },

  wordClockZh: {
    digits: ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'],
    ten: '十',
    shichen: ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'],
    shichenUnit: '时',
    shichenRanges: [
      '二十三点到一点',
      '一点到三点',
      '三点到五点',
      '五点到七点',
      '七点到九点',
      '九点到十一点',
      '十一点到十三点',
      '十三点到十五点',
      '十五点到十七点',
      '十七点到十九点',
      '十九点到二十一点',
      '二十一点到二十三点',
    ],
    hour: '点',
    minute: '分',
    second: '秒',
    oclock: '整',
    year: '年',
    month: '月',
    day: '日',
    week: '星期',
  },
}

export const enUS: CgxLocale = {
  name: 'en-US',

  empty: 'No data',
  emptyDescription: 'Nothing here, like that afternoon years ago',
  tableEmpty: 'No data',
  treeEmpty: 'No data',
  selectEmpty: 'No options',
  listEmpty: 'Nothing here yet',
  selectPlaceholder: 'Please select',
  confirm: 'OK',
  cancel: 'Cancel',
  loading: 'Loading',
  close: 'Close',
  clear: 'Clear',
  reset: 'Reset',
  remove: 'Remove',
  retry: 'Retry',
  copy: 'Copy',
  copyLabel: 'Copy: {text}',
  copied: 'Copied',
  copyFailed: 'Copy failed',
  search: 'Search',
  searching: 'Searching…',
  back: 'Back',
  prev: 'Previous',
  next: 'Next',
  finish: 'Finish',
  now: 'Now',
  more: 'More',
  plainText: 'Plain text',
  invalid: 'Invalid value',
  notRendered: 'Not rendered yet',
  renderFailed: 'Failed to render image',
  canvasUnsupported: 'Canvas is not supported in this environment',
  filterPlaceholder: 'Type to filter',

  paginationLabel: 'Pagination',
  paginationTotal: '{total} in total',
  paginationPrev: 'Previous page',
  paginationNext: 'Next page',
  paginationCurrent: 'Current page',
  paginationPageSize: '{size} / page',
  paginationPageSizeLabel: 'Items per page',
  paginationJumpPrefix: 'Go to',
  paginationJumpSuffix: '',
  paginationJumpLabel: 'Jump to page',

  expand: 'Expand',
  collapse: 'Collapse',
  tableColumnSettings: 'Columns',
  tableColumnSettingsTip: 'Drag to reorder, tick to show',
  tableFreezeLeft: 'Freeze to left',
  tableFrozenLeft: 'Frozen on left, click to move right',
  tableFrozenRight: 'Frozen on right, click to unfreeze',

  formThisField: 'This field',
  formFailed: 'Validation failed',
  formRequired: '{label} is required',
  formEmail: 'Please enter a valid email address',
  formUrl: 'Please enter a valid URL',
  formNumber: '{label} must be a number',
  formLen: '{label} must be {len} {len|character|characters} long',
  formRange: '{label} must be between {min} and {max} {max|character|characters}',
  formMin: '{label} must be at least {min}',
  formMax: '{label} must be at most {max}',
  formPattern: '{label} has an invalid format',
  formInvalid: '{label} failed validation',

  showPassword: 'Show password',
  hidePassword: 'Hide password',
  increase: 'Increase',
  decrease: 'Decrease',
  pinLabel: 'Verification code, {length} {length|digit|digits}',
  pinDigit: 'Digit {index}',
  tagPlaceholder: 'Type and press Enter',
  tagMaxLength: 'At most {max} {max|character|characters}',
  tagMaxCount: 'At most {max} {max|tag|tags}',
  autoPlaceholder: 'Type to search',
  autoEmpty: 'No matches',
  mentionPlaceholder: 'Type @ to mention someone',
  mentionEmpty: 'No one found',
  transferSearch: 'Search',
  transferToRight: 'Move right',
  transferToLeft: 'Move left',
  transferTitleSource: 'Available',
  transferTitleTarget: 'Selected',
  transferEmptySource: 'No data available',
  transferEmptyTarget: 'Nothing selected yet',
  rateText: '{value} {value|star|stars}',
  colorPlaceholder: 'Pick a color',
  hue: 'Hue',
  alpha: 'Alpha',
  hexColor: 'Hex color',
  eyedropper: 'Pick color from screen',

  uploadDrop: 'Drop files here, or',
  uploadChoose: 'click to choose',
  uploadButton: 'Choose files',
  uploadError: 'Network error',
  uploadAborted: 'Aborted',

  popconfirmTitle: 'Are you sure you want to do this?',
  dialogAlert: 'Notice',
  dialogConfirm: 'Please confirm',
  dialogPrompt: 'Please enter',
  dialogInvalid: 'Invalid input',
  tourClose: 'Close tour',
  closeTab: 'Close tab',
  closeNotification: 'Close notification',
  commandLabel: 'Command palette',
  commandSearch: 'Search commands',
  commandPlaceholder: 'Type a command or search…',
  commandEmpty: 'No matching commands',
  commandSelect: 'Select',
  commandRun: 'Run',
  commandCount: '{count} {count|item|items}',

  datePlaceholder: 'Select date',
  dateRangeStart: 'Start date',
  dateRangeEnd: 'End date',
  dateRangePickEnd: 'Select end date',
  dateRangePickStart: 'Select start date',
  timePlaceholder: 'Select time',
  timeRangeStart: 'Start time',
  timeRangeEnd: 'End time',
  calendarPrevMonth: 'Previous month',
  calendarNextMonth: 'Next month',
  calendarPrevYear: 'Previous year',
  calendarNextYear: 'Next year',
  calendarWeek: 'Wk',
  calendarToday: 'Today',
  calendarNoSelection: 'Not selected',
  calendarPickYear: 'Pick a year, current {year}',
  calendarPickMonth: 'Pick a month',
  weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  weekdayNames: [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ],
  months: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
  dateLabel: '{month} {day}, {year}',
  timeLabel: '{hour}:{minute}',
  timeLabelSecond: '{hour}:{minute}:{second}',
  meridiemAm: 'AM',
  meridiemPm: 'PM',
  nowLabel: 'It is {hour}:{minute}',
  ringClockDate: '{month} {day}, {week}',
  listSeparator: ', ',
  unitYear: 'y',
  unitMonth: 'mo',
  unitDay: 'd',
  unitHour: 'h',
  unitMinute: 'm',
  unitSecond: 's',

  imagePreview: 'Image preview',
  imageZoomIn: 'Zoom in',
  imageZoomOut: 'Zoom out',
  imageRotate: 'Rotate',
  imageMissing: 'Image not found',
  cropperLoading: 'Loading image…',
  cropperFailed: 'Failed to load image',
  cropperZoom: 'Zoom',
  cropperHint: 'Drag to move · scroll to zoom (when focused or holding Ctrl)',
  cropperAria:
    'Crop box: arrow keys move, Alt + arrows resize, plus/minus zoom, 0 resets, Enter crops',
  cropperAlt: 'Image to crop',
  cropperApply: 'Crop',

  jsonExpandAll: 'Expand all',
  jsonCollapseAll: 'Collapse all',
  jsonCopyAll: 'Copy full JSON',
  jsonParseFailed: 'JSON parse failed: {message}',
  jsonInvalid: 'Invalid format',
  jsonParseError: 'JSON parse failed',
  jsonSummary: '{nodes} {nodes|node|nodes} · {depth} {depth|level|levels} · {size}',
  jsonItemCount: '{count} {count|item|items}',
  jsonCopyPath: 'Click to copy path: {path}',
  codeCopy: 'Copy code',
  codeCopied: 'Copied',
  codeLang: 'Code language',
  codeContent: 'Code content',
  codeRemove: 'Remove code block',
  chartSeries: 'Series {index}',
  chartCurrent: 'Current',
  chartValue: 'Value',
  chartUnits: ['', 'K', 'M'],

  qrLabel: 'QR code',
  qrRefresh: 'Click to refresh',
  qrTooLong: 'Content too long to generate',
  qrEmpty: 'No content',
  qrLoading: 'Generating…',
  qrExpired: 'QR code expired',
  barcodeLabel: 'Barcode {text}',
  barcodeInvalid: 'Content cannot be encoded',
  barcodeEmpty: 'No content',

  barcodeEncodeEmpty: 'Barcode content cannot be empty',
  barcodeBadChar: '{sym} does not support the character "{char}"',
  barcodeAsciiOnly: 'CODE128 does not support "{char}"; only ASCII 0~126 is allowed',
  barcodeCharList: '{sym} does not support "{char}"; allowed characters: {chars}',
  barcodeDigits: '{sym} needs {range} {range|digit|digits}',
  barcodeChecksum: '{sym} check digit should be {check}, got {actual}',
  qrCapacity: 'QR content too long, even version 40 cannot hold it',
  qrBadVersion: 'QR version must be between 1 and 40',
  qrVersionOverflow: 'Version {version} cannot hold this content',

  signUndo: 'Undo',
  signClear: 'Clear',
  signPlaceholder: 'Sign here',

  anchorLabel: 'In-page navigation',
  breadcrumbLabel: 'Breadcrumb',
  carouselLabel: 'Carousel',
  carouselPrev: 'Previous slide',
  carouselNext: 'Next slide',
  carouselSlide: 'Slide {index}',
  carouselStatus: 'Slide {index} of {total}',
  siderExpand: 'Expand sidebar',
  siderCollapse: 'Collapse sidebar',
  backTop: 'Back to top',
  floatButton: 'Floating button',
  posterBadge: 'OP',
  watermarkDefault: 'cgx-ui',

  wordClockPeriods: [
    'late night',
    'almost dawn',
    'early morning',
    'morning',
    'high noon',
    'afternoon',
    'dusk',
    'nightfall',
    'night',
    'late night',
  ],
  wordClockDate: '{month} {day}, {year}',

  wordClockEn: {
    ones: [
      'zero',
      'one',
      'two',
      'three',
      'four',
      'five',
      'six',
      'seven',
      'eight',
      'nine',
      'ten',
      'eleven',
      'twelve',
      'thirteen',
      'fourteen',
      'fifteen',
      'sixteen',
      'seventeen',
      'eighteen',
      'nineteen',
    ],
    tens: ['', '', 'twenty', 'thirty', 'forty', 'fifty'],
    oclock: "o'clock",
  },

  richTextTools: {
    undo: 'Undo',
    redo: 'Redo',
    bold: 'Bold',
    italic: 'Italic',
    underline: 'Underline',
    strike: 'Strikethrough',
    h1: 'Heading 1',
    h2: 'Heading 2',
    h3: 'Heading 3',
    paragraph: 'Paragraph',
    ul: 'Bulleted list',
    ol: 'Numbered list',
    quote: 'Quote',
    code: 'Code block',
    'inline-code': 'Inline code',
    color: 'Text color',
    'line-height': 'Line height',
    hr: 'Divider',
    'align-left': 'Align left',
    'align-center': 'Align center',
    'align-right': 'Align right',
    link: 'Insert link',
    unlink: 'Remove link',
    image: 'Insert image',
    video: 'Insert video',
    audio: 'Insert audio',
    table: 'Insert table',
    clear: 'Clear formatting',
    'row-add': 'Add row below',
    'row-del': 'Delete current row',
    'col-add': 'Add column right',
    'col-del': 'Delete current column',
    remove: 'Delete table',
    'insert-table': 'Insert table',
    'table-size': '{rows} {rows|row|rows} × {cols} {cols|column|columns}',
  },
  richTextMedia: { image: 'image', video: 'video', audio: 'audio' },
  richTextUploading: 'Uploading {kind}…',
  richTextFileReadFailed: 'Failed to read file',
  richTextCustomColor: 'Custom color',
  richTextBackToPreset: 'Back to preset colors',
  richTextSaturationValue: 'Saturation and brightness',
  richTextColorValue: 'Color value',
  richTextTableActions: 'Table actions',
  richTextApply: 'Apply',
  richTextRestoreDefault: 'Restore default',
  richTextLineHeight: '{value}× line height',

  themes: {
    album: { label: 'Old Album', description: 'Yellowed paper and faded cinnabar' },
    dusk: { label: 'Dusk', description: 'After-rain twilight, slate blue and dusty violet' },
    lamp: { label: 'Night Lamp', description: 'Warm yellow and old wood under a late-night desk lamp' },
  },
}

export const LOCALES: Record<string, CgxLocale> = {
  'zh-CN': zhCN,
  'en-US': enUS,
}

/** 按语言标识取文案包，取不到时回落中文 */
export function getLocale(name: string): CgxLocale {
  return LOCALES[name] ?? zhCN
}
