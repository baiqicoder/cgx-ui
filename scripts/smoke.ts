import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import SmokeApp from './SmokeApp.vue'

const EXPECT = [
  'cgx-alert',
  'cgx-result',
  'cgx-statistic',
  'cgx-count-to',
  'cgx-count-to__slot',
  'cgx-count-to__strip',
  'cgx-count-to__flip',
  'cgx-count-to__affix',
  'cgx-segmented',
  'cgx-steps',
  'cgx-step',
  'cgx-breadcrumb',
  'cgx-breadcrumb-item',
  'cgx-descriptions',
  'cgx-descriptions-item',
  'cgx-input-number',
  'cgx-slider',
  'cgx-rate',
  'cgx-popover__trigger',
  'cgx-popconfirm__trigger',
  'cgx-watermark',
  'cgx-affix',
  'cgx-form',
  'cgx-table',
  'cgx-table__row',
  'cgx-spin',
  'cgx-spin__ring',
  'cgx-virtual-list',
  'cgx-virtual-list__item',
  'cgx-countdown',
  'cgx-carousel',
  'cgx-carousel-item',
  'cgx-image',
  'cgx-tree',
  'cgx-tree__node',
  'cgx-calendar',
  'cgx-calendar__cell',
  'cgx-date-picker',
  'cgx-autocomplete',
  'cgx-menu',
  'cgx-menu-item',
  'cgx-sub-menu',
  'cgx-anchor',
  'cgx-upload',
  'cgx-upload__dropzone',
  'cgx-cascader',
  'cgx-cascader__value',
  'cgx-transfer',
  'cgx-transfer__panel',
  'cgx-transfer__item',
  'cgx-time-picker',
  'cgx-color-picker',
  'cgx-color-picker__swatch',
  'cgx-splitter',
  'cgx-splitter-panel',
  'cgx-scroll-view',
  'cgx-scrollbar',
  'cgx-scrollbar__view',
  /* 本轮新增 */
  'cgx-row',
  'cgx-col',
  'cgx-layout',
  'cgx-header',
  'cgx-sider',
  'cgx-content',
  'cgx-footer',
  'cgx-page-header',
  'cgx-page-header__title',
  'cgx-title',
  'cgx-text',
  'cgx-paragraph',
  'cgx-link',
  'cgx-list',
  'cgx-list__item',
  'cgx-tree-select',
  'cgx-date-range-picker',
  'cgx-mentions',
  'cgx-avatar-group',
  'cgx-float-button',
  /* 细节增强 */
  'cgx-tag-input',
  'cgx-tag-input__tag',
  'cgx-comment',
  'cgx-comment__author',
  'cgx-highlight__mark',
  'cgx-copy-text',
  'cgx-ellipsis__text',
  'cgx-marquee',
  'cgx-marquee__item',
  'cgx-time-range-picker',
  'cgx-qrcode',
  'cgx-qrcode__canvas',
  'cgx-qrcode__svg',
  'cgx-qrcode__modules',
  'cgx-qrcode__logo',
  'cgx-qrcode__caption',
  'cgx-barcode',
  'cgx-barcode__bars',
  'cgx-barcode__guard',
  'cgx-barcode__text',
  'cgx-pin-input',
  'cgx-pin-input__cell',
  'cgx-pin-input__separator',
  'cgx-json-viewer',
  'cgx-json-viewer__row',
  'cgx-json-viewer__key',
  'cgx-signature',
  'cgx-signature__canvas',
  'cgx-image-cropper',
  'cgx-image-cropper__box',
  'cgx-image-cropper__handle',
  'cgx-flex',
  'cgx-flex--justify-space-between',
  'cgx-flex--align-center',
  'cgx-flex--vertical',
]

async function main() {
  const app = createSSRApp({ render: () => h(SmokeApp) })
  const html = await renderToString(app)

  const missing = EXPECT.filter((token) => !html.includes(token))
  const rowCount = (html.match(/cgx-table__row/g) ?? []).length
  const treeNodeCount = (html.match(/cgx-tree__node\b/g) ?? []).length
  const vlistCount = (html.match(/cgx-virtual-list__item\b/g) ?? []).length
  const calendarCells = (html.match(/cgx-calendar__cell\b/g) ?? []).length
  const transferItems = (html.match(/cgx-transfer__item\b/g) ?? []).length
  const listItems = (html.match(/cgx-list__item\b/g) ?? []).length
  const gridCols = (html.match(/cgx-col(?![-\w])/g) ?? []).length
  const tagInputTags = (html.match(/cgx-tag-input__tag(?![\w-])/g) ?? []).length
  const marqueeItems = (html.match(/cgx-marquee__item\b/g) ?? []).length
  const fixedLeftCells = (html.match(/cgx-table__cell--fixed-left/g) ?? []).length
  const resizerCount = (html.match(/cgx-table__resizer\b/g) ?? []).length
  const pinCells = (html.match(/cgx-pin-input__cell(?![\w-])/g) ?? []).length
  const pinSeparators = (html.match(/cgx-pin-input__separator/g) ?? []).length
  const barcodeBars = (html.match(/cgx-barcode__bars/g) ?? []).length
  const barcodeGuards = (html.match(/cgx-barcode__guard/g) ?? []).length
  const jsonRows = (html.match(/cgx-json-viewer__row\b/g) ?? []).length
  const cropperHandles = (html.match(/cgx-image-cropper__handle(?![-\w])/g) ?? []).length
  const jsonTrees = (html.match(/cgx-json-viewer__body[^>]*role="tree"/g) ?? []).length
  const cropperFocusable = (html.match(/cgx-image-cropper__box[^>]*tabindex="0"/g) ?? []).length
  // 时钟：五种各一条，数各自的标志性节点
  const analogClocks = (html.match(/cgx-analog-clock__face/g) ?? []).length
  const digitalClocks = (html.match(/cgx-digital-clock__digit\b/g) ?? []).length
  const flipClocks = (html.match(/cgx-flip-clock__digit\b/g) ?? []).length
  const wordClockChars = (html.match(/cgx-word-clock__char\b/g) ?? []).length
  const ringClockBars = (html.match(/cgx-ring-clock__bar--/g) ?? []).length
  // 内部该 aria-hidden 的地方有没有真的加上
  const clockAriaHidden = (
    html.match(/cgx-(flip-clock__time|ring-clock__center|digital-clock__time)"[^>]*aria-hidden="true"/g) ??
    []
  ).length

  console.log(`html length: ${html.length}`)
  console.log(`table rows rendered: ${rowCount} (200 行数据，虚拟滚动应只渲染少量)`)
  console.log(`virtual list items rendered: ${vlistCount} (500 条数据)`)
  console.log(`tree nodes rendered: ${treeNodeCount}`)
  console.log(`calendar cells: ${calendarCells} (应固定 42)`)
  console.log(`transfer items: ${transferItems} (3 条数据左右各一)`)
  console.log(`list items: ${listItems} (3 条数据)`)
  console.log(`grid cols: ${gridCols} (应固定 3)`)
  console.log(`tag input tags: ${tagInputTags} (初始 2 个)`)
  console.log(`marquee items: ${marqueeItems} (2 条 × 2 份 = 4)`)
  console.log(`table fixed-left cells: ${fixedLeftCells} (固定列表头 + 若干行)`)
  console.log(`table column resizers: ${resizerCount} (固定列表演例 4 列)`)
  console.log(`pin input cells: ${pinCells} (4 + 6 = 10)`)
  console.log(`pin input separators: ${pinSeparators} (6 位分组 3-3 = 1)`)
  console.log(`barcode bars: ${barcodeBars} (6 个条码，商品码多一段保护条 = 10)`)
  console.log(`barcode guard paths: ${barcodeGuards} (EAN13 / EAN8 / UPCA / ITF14 = 4)`)
  console.log(`json viewer rows: ${jsonRows} (两个查看器，默认展开深度不同)`)
  console.log(`image cropper handles: ${cropperHandles} (8 个：四角 + 四边中点)`)
  console.log(`json viewer trees: ${jsonTrees} (两个查看器都有 role="tree"，Tree 组件另算)`)
  console.log(`image cropper focusable box: ${cropperFocusable} (应 >= 1)`)
  console.log(`analog clocks: ${analogClocks} (1 个表盘)`)
  console.log(`digital clock digits: ${digitalClocks} (6 位)`)
  console.log(`flip clock digits: ${flipClocks} (6 位)`)
  console.log(`word clock chars: ${wordClockChars} (时间 + 日期，应 > 10)`)
  console.log(`ring clock bars: ${ringClockBars} (时 / 分 / 秒 3 个环)`)
  console.log(`clock aria-hidden nodes: ${clockAriaHidden} (应 3)`)

  if (jsonTrees < 2) {
    console.error(`JSON VIEWER A11Y WRONG: expected >= 2 tree roles, got ${jsonTrees}`)
    process.exit(1)
  }
  if (cropperFocusable < 1) {
    console.error(`IMAGE CROPPER A11Y WRONG: crop box is not focusable`)
    process.exit(1)
  }

  if (analogClocks < 1) {
    console.error(`ANALOG CLOCK WRONG: expected >= 1 face, got ${analogClocks}`)
    process.exit(1)
  }
  if (digitalClocks !== 6) {
    console.error(`DIGITAL CLOCK WRONG: expected 6 digits, got ${digitalClocks}`)
    process.exit(1)
  }
  if (flipClocks !== 6) {
    console.error(`FLIP CLOCK WRONG: expected 6 digits, got ${flipClocks}`)
    process.exit(1)
  }
  if (wordClockChars < 10) {
    console.error(`WORD CLOCK WRONG: expected >= 10 chars, got ${wordClockChars}`)
    process.exit(1)
  }
  if (ringClockBars !== 3) {
    console.error(`RING CLOCK WRONG: expected 3 bars, got ${ringClockBars}`)
    process.exit(1)
  }
  if (clockAriaHidden !== 3) {
    console.error(`CLOCK A11Y WRONG: expected 3 aria-hidden nodes, got ${clockAriaHidden}`)
    process.exit(1)
  }

  if (jsonRows < 8) {
    console.error(`JSON VIEWER WRONG: expected >= 8 rows, got ${jsonRows}`)
    process.exit(1)
  }
  if (cropperHandles !== 8) {
    console.error(`IMAGE CROPPER WRONG: expected 8 handles, got ${cropperHandles}`)
    process.exit(1)
  }

  if (pinCells !== 10) {
    console.error(`PIN INPUT WRONG: expected 10 cells, got ${pinCells}`)
    process.exit(1)
  }
  if (pinSeparators !== 1) {
    console.error(`PIN INPUT SEPARATOR WRONG: expected 1, got ${pinSeparators}`)
    process.exit(1)
  }
  if (barcodeBars !== 10) {
    console.error(`BARCODE WRONG: expected 10 bars paths, got ${barcodeBars}`)
    process.exit(1)
  }
  if (barcodeGuards !== 4) {
    console.error(`BARCODE GUARD WRONG: expected 4 guard paths, got ${barcodeGuards}`)
    process.exit(1)
  }

  if (calendarCells !== 42) {
    console.error(`CALENDAR GRID WRONG: expected 42 cells, got ${calendarCells}`)
    process.exit(1)
  }
  if (listItems !== 3) {
    console.error(`LIST WRONG: expected 3 items, got ${listItems}`)
    process.exit(1)
  }
  if (gridCols !== 3) {
    console.error(`GRID WRONG: expected 3 cols, got ${gridCols}`)
    process.exit(1)
  }
  if (tagInputTags !== 2) {
    console.error(`TAG INPUT WRONG: expected 2 tags, got ${tagInputTags}`)
    process.exit(1)
  }
  if (marqueeItems !== 4) {
    console.error(`MARQUEE WRONG: expected 4 items (2x2), got ${marqueeItems}`)
    process.exit(1)
  }
  if (fixedLeftCells < 5) {
    console.error(`TABLE FIXED COLUMN WRONG: expected >= 5 fixed-left cells, got ${fixedLeftCells}`)
    process.exit(1)
  }
  if (resizerCount !== 4) {
    console.error(`TABLE RESIZER WRONG: expected 4 resizers, got ${resizerCount}`)
    process.exit(1)
  }
  if (treeNodeCount < 5) {
    console.error(`TREE LAZY WRONG: expected >= 5 nodes, got ${treeNodeCount}`)
    process.exit(1)
  }
  if (missing.length) {
    console.error('MISSING:', missing.join(', '))
    process.exit(1)
  }
  console.log('OK: 所有新组件都成功渲染')
}

main().catch((error) => {
  console.error('SMOKE FAILED:', error)
  process.exit(1)
})
