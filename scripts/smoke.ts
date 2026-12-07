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

  console.log(`html length: ${html.length}`)
  console.log(`table rows rendered: ${rowCount} (200 行数据，虚拟滚动应只渲染少量)`)
  console.log(`virtual list items rendered: ${vlistCount} (500 条数据)`)
  console.log(`tree nodes rendered: ${treeNodeCount}`)
  console.log(`calendar cells: ${calendarCells} (应固定 42)`)
  console.log(`transfer items: ${transferItems} (3 条数据左右各一)`)

  if (calendarCells !== 42) {
    console.error(`CALENDAR GRID WRONG: expected 42 cells, got ${calendarCells}`)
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
