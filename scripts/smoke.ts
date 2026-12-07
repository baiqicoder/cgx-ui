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
]

async function main() {
  const app = createSSRApp({ render: () => h(SmokeApp) })
  const html = await renderToString(app)

  const missing = EXPECT.filter((token) => !html.includes(token))
  const rowCount = (html.match(/cgx-table__row/g) ?? []).length

  console.log(`html length: ${html.length}`)
  console.log(`table rows rendered: ${rowCount} (200 行数据，虚拟滚动应只渲染少量)`)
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
