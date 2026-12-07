import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import SmokeApp from './SmokeApp.vue'

const EXPECT = [
  'cgx-alert',
  'cgx-result',
  'cgx-statistic',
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
