/* 验证三天预报的排版（跑完即删） */
import { chromium } from 'playwright-core'

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
})
let pass = 0
let fail = 0
const ok = (c, label, extra) => {
  const tail = extra ? ' — ' + extra : ''
  if (c) {
    pass++
    console.log('  ok  ' + label + tail)
  } else {
    fail++
    console.log('  FAIL ' + label + tail)
  }
}

/** 在页面里量三天预报 */
function readDays() {
  const wrap = document.querySelector('.sky-days')
  if (!wrap) return { ok: false }
  const cells = Array.prototype.slice.call(wrap.querySelectorAll('.day-cell'))
  const r = (el) => el.getBoundingClientRect()
  const data = cells.map((c) => {
    const when = c.querySelector('.day-when')
    const name = c.querySelector('.day-name')
    const date = c.querySelector('.day-date')
    const temp = c.querySelector('.day-temp')
    const glyph = c.querySelector('.day-glyph')
    const hi = c.querySelector('.day-hi')
    const lo = c.querySelector('.day-lo')
    const meta = c.querySelector('.day-meta')
    const desc = c.querySelector('.day-desc')
    const rain = c.querySelector('.day-rain')
    const cb = r(c)
    return {
      cell: { x: Math.round(cb.x), y: Math.round(cb.y), w: Math.round(cb.width), h: Math.round(cb.height), right: Math.round(cb.right), bottom: Math.round(cb.bottom) },
      whenX: Math.round(r(when).x),
      whenTopOffset: Math.round(r(when).top - cb.top),
      nameY: Math.round(r(name).y),
      dateY: Math.round(r(date).y),
      tempRight: Math.round(r(temp).right),
      tempW: Math.round(r(temp).width),
      glyphW: Math.round(r(glyph).width),
      hiSize: Number.parseFloat(getComputedStyle(hi).fontSize),
      loSize: Number.parseFloat(getComputedStyle(lo).fontSize),
      metaTopOffset: Math.round(r(meta).top - cb.top),
      metaW: Math.round(r(meta).width),
      descY: Math.round(r(desc).y),
      rainY: Math.round(r(rain).y),
      rainRight: Math.round(r(rain).right),
      descClipped: desc.scrollWidth > desc.clientWidth + 1,
      tempCols: getComputedStyle(c).gridTemplateColumns,
      // 每格里「日期」和「温度」是不是还在同一水平带（没被挤成两行）
      tempTopOffset: Math.round(r(temp).top - cb.top),
    }
  })
  return {
    ok: true,
    cols: getComputedStyle(wrap).gridTemplateColumns.split(' ').length,
    cells: data,
    scrollW: document.documentElement.scrollWidth,
    clientW: document.documentElement.clientWidth,
  }
}

async function open(viewport, dpr) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: dpr || 1 })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.goto('http://localhost:5173/#/memorial', { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForSelector('.sky-card', { timeout: 30000 })
  await page.waitForTimeout(5500)
  await page.locator('#sky').scrollIntoViewIfNeeded()
  await page.waitForTimeout(1200)
  return { ctx, page, errors }
}

const same = (arr, tol) => Math.max(...arr) - Math.min(...arr) <= (tol ?? 1)

/* ================= PC ================= */
async function runPC(width, height, tag) {
  console.log(`\n[${tag} ${width}×${height}]`)
  const { ctx, page, errors } = await open({ width, height })
  const d = await page.evaluate(readDays)

  ok(d.ok, tag + ' 找到三天预报')
  ok(d.cells.length === 3, tag + ' 三格', d.cells.length + ' 格')
  ok(d.cols === 3, tag + ' 横向三列', d.cols + ' 列')

  const c = d.cells
  ok(same(c.map((x) => x.cell.h), 1), tag + ' 三格等高（行对得齐）', c.map((x) => x.cell.h).join(' / '))
  ok(same(c.map((x) => x.whenTopOffset), 1), tag + ' 「哪天」离格顶距离一致', c.map((x) => x.whenTopOffset).join(' / '))
  ok(same(c.map((x) => x.metaTopOffset), 1), tag + ' 「天况」离格顶距离一致', c.map((x) => x.metaTopOffset).join(' / '))
  ok(same(c.map((x) => x.tempTopOffset), 1), tag + ' 「温度」离格顶距离一致', c.map((x) => x.tempTopOffset).join(' / '))
  ok(same(c.map((x) => x.nameY), 1), tag + ' 「今天/明天/后天」同一水平线', c.map((x) => x.nameY).join(' / '))

  // 温度右对齐到格右边缘（减去内边距）
  const padRight = c.map((x) => x.cell.right - x.tempRight)
  ok(same(padRight, 2), tag + ' 温度右对齐', padRight.join(' / '))
  ok(same(c.map((x) => x.cell.right - x.rainRight), 2), tag + ' 降水概率右对齐', c.map((x) => x.cell.right - x.rainRight).join(' / '))

  // 天况一行不换行
  ok(same(c.map((x) => x.descY), 1), tag + ' 天气描述同一水平线', c.map((x) => x.descY).join(' / '))
  ok(same(c.map((x) => x.rainY), 1), tag + ' 降水文字与描述同基线', c.map((x) => x.rainY + ' vs ' + x.descY).join(' / '))
  ok(!c.some((x) => x.descClipped), tag + ' 天气描述没被裁')

  // 「大气」：字号够大
  const hiMin = Math.min(...c.map((x) => x.hiSize))
  ok(hiMin >= 20, tag + ' 最高温字号够大', hiMin + 'px')
  ok(c[0].glyphW >= 18, tag + ' 天气图标够大', c[0].glyphW + 'px')

  ok(d.scrollW <= d.clientW + 1, tag + ' 无横向滚动', d.scrollW + ' vs ' + d.clientW)
  ok(errors.filter((e) => !/wttr|Failed to fetch|ERR_/.test(e)).length === 0, tag + ' 无意外报错')

  console.log('  格宽 ' + c[0].cell.w + '，格高 ' + c[0].cell.h + '，温度右内边距 ' + padRight[0] + '，最高温字号 ' + hiMin + 'px')

  try {
    await page.locator('.sky-card').screenshot({ path: '.tmp-days-' + tag + '.png' })
  } catch {}

  await ctx.close()
  return d
}

/* ================= 移动 ================= */
async function runMobile(width, height, dpr, tag) {
  console.log(`\n[${tag} ${width}×${height}]`)
  const { ctx, page, errors } = await open({ width, height }, dpr)
  const d = await page.evaluate(readDays)
  const c = d.cells

  ok(d.ok, tag + ' 找到三天预报')
  ok(d.cells.length === 3, tag + ' 三格', d.cells.length + ' 格')
  ok(d.cols === 1, tag + ' 单列纵向堆叠', d.cols + ' 列')
  ok(same(c.map((x) => x.cell.w), 1), tag + ' 三行等宽', c.map((x) => x.cell.w).join(' / '))

  // 纵向依次排列
  const ordered = c[0].cell.y < c[1].cell.y && c[1].cell.y < c[2].cell.y
  ok(ordered, tag + ' 三行从上到下依次排', c.map((x) => x.cell.y).join(' → '))

  // 关键：左列起点一致、右列右边缘一致 —— 这就是「垂直对齐」
  ok(same(c.map((x) => x.whenX), 1), tag + ' 左边「哪天」起点对齐', c.map((x) => x.whenX).join(' / '))
  const tempPad = c.map((x) => x.cell.right - x.tempRight)
  ok(same(tempPad, 2), tag + ' 右边温度对齐', tempPad.join(' / '))
  const rainPad = c.map((x) => x.cell.right - x.rainRight)
  ok(same(rainPad, 2), tag + ' 右边降水对齐', rainPad.join(' / '))

  // 行内偏移一致（不会因为文字长短而错位）
  ok(same(c.map((x) => x.whenTopOffset), 1), tag + ' 「哪天」离行顶一致', c.map((x) => x.whenTopOffset).join(' / '))
  ok(same(c.map((x) => x.metaTopOffset), 1), tag + ' 「天况」离行顶一致', c.map((x) => x.metaTopOffset).join(' / '))
  ok(same(c.map((x) => x.cell.h), 1), tag + ' 三行等高', c.map((x) => x.cell.h).join(' / '))

  // 天况不换行
  ok(c.every((x) => Math.abs(x.descY - x.rainY) <= 1), tag + ' 每格内描述与降水同一行', c.map((x) => x.descY + '/' + x.rainY).join(' / '))
  ok(!c.some((x) => x.descClipped), tag + ' 描述没被裁', c.map((x) => x.descClipped).join(','))

  ok(c[0].glyphW <= 18, tag + ' 移动端图标没有过大', c[0].glyphW + 'px')
  ok(Math.min(...c.map((x) => x.hiSize)) >= 18, tag + ' 最高温仍够醒目', Math.min(...c.map((x) => x.hiSize)) + 'px')
  ok(d.scrollW <= d.clientW + 1, tag + ' 无横向滚动', d.scrollW + ' vs ' + d.clientW)
  ok(errors.filter((e) => !/wttr|Failed to fetch|ERR_/.test(e)).length === 0, tag + ' 无意外报错')

  console.log('  行宽 ' + c[0].cell.w + '，行高 ' + c[0].cell.h + '，温度右内边距 ' + tempPad[0])

  try {
    await page.locator('.sky-card').screenshot({ path: '.tmp-days-' + tag + '.png' })
  } catch {}

  await ctx.close()
}

await runPC(1440, 900, 'pc')
await runPC(1920, 1080, 'wide')
await runPC(1024, 800, 'laptop')
await runMobile(768, 1024, 2, 'tablet')
await runMobile(390, 844, 2, 'mobile')
await runMobile(360, 740, 2, 'small')
await runPC(820, 900, 'narrow-pc')

await browser.close()
console.log('\n通过 ' + pass + '，失败 ' + fail)
if (fail > 0) process.exit(1)
