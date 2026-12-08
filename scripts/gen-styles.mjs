/**
 * 按组件拆分 CSS，让样式也能按需引入。
 *
 * 产物：
 *   dist/styles/base.css           公共基础（CSS 变量 / 主题 / 重置 / 过渡），约 11 KB
 *   dist/components/<组件>.css      单组件样式，**已自动带上它依赖的其他组件样式**
 *   dist/components/manifest.json   清单：依赖关系与体积
 *
 * 为什么单独做一个脚本：
 *   Vite lib 模式单入口只会产出一个 CSS，cssCodeSplit 对 lib 构建无效，
 *   想让样式按需必须自己按目录切。
 *
 * 为什么要把依赖合并进去：
 *   组件之间存在样式依赖（Button 内部渲染 Icon，DatePicker 复用 Calendar…）。
 *   若只输出自身样式，用户漏引 icon.css 就会缺图标样式，很难排查。
 *   合并后「引一个组件的 CSS」即可自洽，代价只是少量重复（icon 仅 246 B）。
 *
 * 用法：
 *   npm run gen:styles          （npm run build 后会自动跑）
 *
 * 引入方式：
 *   import 'cgx-ui/styles/base.css'        // 必须：变量 / 重置 / 过渡
 *   import 'cgx-ui/components/button.css'  // 按需：用哪个引哪个
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const srcComp = join(root, 'src/components')
const srcStyles = join(root, 'src/styles')
const outRoot = join(root, 'dist')
const outComp = join(outRoot, 'components')
const outStyles = join(outRoot, 'styles')

/* ---------------- 工具 ---------------- */

const read = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n')

function walk(dir, filter) {
  const out = []
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) out.push(...walk(p, filter))
    else if (filter(name)) out.push(p)
  }
  return out
}

/** 抽出 .vue 里所有 <style> 块的内容 */
function extractStyles(vuePath) {
  const text = read(vuePath)
  const blocks = []
  const re = /<style([^>]*)>([\s\S]*?)<\/style>/gi
  let m
  while ((m = re.exec(text))) {
    const attrs = m[1] ?? ''
    const body = m[2] ?? ''
    if (/\bscoped\b|\bmodule\b/.test(attrs)) {
      console.warn(`  ! ${vuePath} 含 scoped/module style，已跳过`)
      continue
    }
    if (body.trim()) blocks.push(body.trim())
  }
  return blocks
}

/** 去掉注释和连续空行 */
function tidy(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .map((l) => l.trimEnd())
    .filter((l, i, arr) => l !== '' || (arr[i - 1] ?? '') !== '')
    .join('\n')
    .trim()
}

/* ---------------- 公共基础 ---------------- */

mkdirSync(outStyles, { recursive: true })

const BASE_ORDER = ['tokens.css', 'base.css', 'transitions.css']
const baseParts = []
for (const f of BASE_ORDER) {
  const p = join(srcStyles, f)
  if (!existsSync(p)) {
    console.warn(`  ! 缺少 ${f}`)
    continue
  }
  baseParts.push(`/* ---- ${f} ---- */\n${tidy(read(p))}`)
}
const baseCss = baseParts.join('\n\n')
writeFileSync(join(outStyles, 'base.css'), baseCss + '\n', 'utf8')
console.log(`styles/base.css        ${(Buffer.byteLength(baseCss) / 1024).toFixed(1)} KB`)

/* ---------------- 收集各组件自身样式 + 依赖图 ---------------- */

const dirs = readdirSync(srcComp)
  .filter((n) => statSync(join(srcComp, n)).isDirectory())
  .sort()

const ownCss = {}
const deps = {}
const sources = {}

for (const dir of dirs) {
  const dirPath = join(srcComp, dir)
  const parts = []
  const files = []

  const vues = walk(dirPath, (n) => n.endsWith('.vue')).sort()
  for (const v of vues) {
    for (const css of extractStyles(v)) parts.push(css)
    files.push(v)
  }

  const cssFiles = walk(dirPath, (n) => n.endsWith('.css')).sort()
  for (const c of cssFiles) {
    parts.push(tidy(read(c)))
    files.push(c)
  }

  // 依赖：.vue / .ts 里 import 了兄弟组件目录
  const depSet = new Set()
  const codeFiles = walk(dirPath, (n) => n.endsWith('.vue') || n.endsWith('.ts'))
  for (const f of codeFiles) {
    const text = read(f)
    for (const m of text.matchAll(/from '\.\.\/([a-z0-9-]+)\//g)) {
      const dep = m[1]
      if (dep !== dir) depSet.add(dep)
    }
  }
  deps[dir] = depSet

  if (!parts.length) continue
  const merged = tidy(parts.join('\n\n'))
  if (!merged) continue
  ownCss[dir] = merged
  sources[dir] = files.map((p) => p.replace(root, '').replace(/^[\\/]/, '').replace(/\\/g, '/'))
}

/* ---------------- 依赖闭包合并 ---------------- */

const cache = new Map()

/** 按「依赖在前、自己在后」的顺序拼出完整 CSS */
function resolveCss(dir, stack = new Set()) {
  if (cache.has(dir)) return cache.get(dir)
  // 环保护：互相 import 时不递归回去
  if (stack.has(dir)) return ''
  stack.add(dir)

  const parts = []
  for (const dep of deps[dir] ?? []) {
    const sub = resolveCss(dep, stack)
    if (sub) parts.push(sub)
  }
  if (ownCss[dir]) parts.push(ownCss[dir])

  stack.delete(dir)
  const out = parts.join('\n\n')
  cache.set(dir, out)
  return out
}

mkdirSync(outComp, { recursive: true })

const manifest = {}
let totalOwn = 0
let totalOut = 0

for (const dir of Object.keys(ownCss)) {
  const merged = resolveCss(dir)
  if (!merged) continue

  if (/:deep\(|:slotted\(/.test(merged)) {
    console.warn(`  ! ${dir} 含 :deep() / :slotted()，需人工确认`)
  }

  const header =
    `/* cgx-ui · ${dir}\n` +
    ` * 已内含依赖组件的样式：${[...(deps[dir] ?? [])].join(', ') || '无'}\n` +
    ` * 使用前请先引入 cgx-ui/styles/base.css（CSS 变量与重置）\n` +
    ` */\n`
  const body = header + merged + '\n'

  writeFileSync(join(outComp, `${dir}.css`), body, 'utf8')

  const ownBytes = Buffer.byteLength(ownCss[dir], 'utf8')
  const outBytes = Buffer.byteLength(body, 'utf8')
  totalOwn += ownBytes
  totalOut += outBytes

  manifest[dir] = {
    file: `components/${dir}.css`,
    bytes: outBytes,
    ownBytes,
    dependsOn: [...(deps[dir] ?? [])].sort(),
    sources: sources[dir] ?? [],
  }
}

writeFileSync(
  join(outComp, 'manifest.json'),
  JSON.stringify(
    {
      base: 'styles/base.css',
      baseBytes: Buffer.byteLength(baseCss, 'utf8'),
      components: manifest,
    },
    null,
    2,
  ) + '\n',
  'utf8',
)

const n = Object.keys(manifest).length
console.log(`components/*.css      ${n} 个，自身合计 ${(totalOwn / 1024).toFixed(1)} KB，含依赖 ${(totalOut / 1024).toFixed(1)} KB`)

/* ---------------- 自检 ---------------- */

const fullCss = join(outRoot, 'cgx-ui.css')
if (existsSync(fullCss)) {
  const fullLen = statSync(fullCss).size
  const sum = Buffer.byteLength(baseCss, 'utf8') + totalOwn
  const diff = ((sum - fullLen) / fullLen) * 100
  console.log(`全量包 ${(fullLen / 1024).toFixed(1)} KB；拆分（去重后）${(sum / 1024).toFixed(1)} KB，差 ${diff.toFixed(1)}%`)
  if (Math.abs(diff) > 25) {
    console.warn('  注意：拆分合计与全量包差距较大，检查是否有游离的样式文件')
  }
}

// 依赖里出现不存在的目录，说明正则或目录名对不上
for (const [dir, set] of Object.entries(deps)) {
  for (const d of set) {
    if (!dirs.includes(d)) console.warn(`  ! ${dir} 依赖了不存在的目录 ${d}`)
  }
}
