/* 「枇杷坳 · 半岭村」纪念网页的内容数据
 *
 * 说明：页面里所有的「照片」都是用 SVG 现画出来的（见下面的 scene()），
 * 不依赖任何外部图片，离线也能看。故事与人物均为虚构。
 */

/* ---------------- 照片：用 SVG 画的老照片 ---------------- */

interface Palette {
  sky: [string, string]
  far: string
  mid: string
  near: string
  sun: string
  ink: string
}

interface SceneOptions {
  house?: boolean
  trees?: number
  birds?: boolean
  sunX?: number
  sunY?: number
  sunR?: number
}

function scene(p: Palette, o: SceneOptions = {}): string {
  const [sky1, sky2] = p.sky
  const sunX = o.sunX ?? 596
  const sunY = o.sunY ?? 146
  const sunR = o.sunR ?? 36

  const trees = Array.from({ length: o.trees ?? 0 }, (_, i) => {
    const x = 96 + i * 104
    const h = 44 + (i % 3) * 16
    const cy = 452 - h
    return (
      `<rect x="${x}" y="${cy}" width="7" height="${h}" rx="3" fill="${p.ink}" opacity=".72"/>` +
      `<circle cx="${x + 3}" cy="${cy - 12}" r="${22 + (i % 2) * 10}" fill="${p.ink}" opacity=".6"/>`
    )
  }).join('')

  const house = o.house
    ? `<g>
        <path d="M316 352 L406 300 L496 352 Z" fill="${p.ink}" opacity=".84"/>
        <rect x="332" y="352" width="148" height="76" fill="${p.ink}" opacity=".9"/>
        <rect x="384" y="384" width="34" height="44" fill="${p.near}" opacity=".5"/>
        <rect x="346" y="370" width="26" height="20" fill="${p.sun}" opacity=".78"/>
        <rect x="442" y="370" width="26" height="20" fill="${p.sun}" opacity=".6"/>
      </g>`
    : ''

  const birds = o.birds
    ? `<g stroke="${p.ink}" stroke-width="2.4" fill="none" opacity=".5" stroke-linecap="round">
        <path d="M196 138 q10 -8 20 0"/><path d="M228 154 q10 -8 20 0"/><path d="M262 130 q9 -7 18 0"/>
      </g>`
    : ''

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520" width="800" height="520">` +
    `<defs>` +
    `<linearGradient id="s" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${sky1}"/><stop offset="1" stop-color="${sky2}"/>` +
    `</linearGradient>` +
    `<radialGradient id="g">` +
    `<stop offset="0" stop-color="${p.sun}" stop-opacity=".92"/>` +
    `<stop offset="1" stop-color="${p.sun}" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<radialGradient id="v">` +
    `<stop offset=".56" stop-color="#000" stop-opacity="0"/>` +
    `<stop offset="1" stop-color="#2c2014" stop-opacity=".44"/>` +
    `</radialGradient>` +
    `<filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3"/>` +
    `<feColorMatrix type="saturate" values="0"/></filter>` +
    `</defs>` +
    `<rect width="800" height="520" fill="url(#s)"/>` +
    `<circle cx="${sunX}" cy="${sunY}" r="130" fill="url(#g)"/>` +
    `<circle cx="${sunX}" cy="${sunY}" r="${sunR}" fill="${p.sun}" opacity=".88"/>` +
    birds +
    `<path d="M0 300 Q 150 236 320 292 T 800 268 V 520 H 0 Z" fill="${p.far}"/>` +
    `<path d="M0 360 Q 190 306 392 356 T 800 334 V 520 H 0 Z" fill="${p.mid}"/>` +
    `<path d="M0 432 Q 220 384 470 430 T 800 414 V 520 H 0 Z" fill="${p.near}"/>` +
    trees +
    house +
    `<rect width="800" height="520" fill="url(#v)"/>` +
    `<rect width="800" height="520" filter="url(#n)" opacity=".13" style="mix-blend-mode:multiply"/>` +
    `</svg>`

  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

const SPRING: Palette = {
  sky: ['#efe3c9', '#c8d2bd'],
  far: '#b9c2a5',
  mid: '#9aa887',
  near: '#7e8d6b',
  sun: '#f4dcaa',
  ink: '#4c5140',
}
const SUMMER: Palette = {
  sky: ['#f0e5c6', '#cfd9bc'],
  far: '#a9bd93',
  mid: '#8ba874',
  near: '#6f8f5c',
  sun: '#f6e2a8',
  ink: '#3f4a37',
}
const AUTUMN: Palette = {
  sky: ['#f3ddc0', '#e3c09e'],
  far: '#c9a681',
  mid: '#b0895f',
  near: '#8c6a49',
  sun: '#f0c07a',
  ink: '#4b3a2b',
}
const WINTER: Palette = {
  sky: ['#eae7e0', '#ccd0d3'],
  far: '#c4c9cd',
  mid: '#aeb5ba',
  near: '#9aa3a9',
  sun: '#f5f2e9',
  ink: '#3f4448',
}
const KITCHEN: Palette = {
  sky: ['#e8cba6', '#c99b6f'],
  far: '#b9885f',
  mid: '#a2704a',
  near: '#835437',
  sun: '#f2cf8f',
  ink: '#3b2519',
}
const TRAIL: Palette = {
  sky: ['#e7ddcd', '#c0c8b7'],
  far: '#aeb69f',
  mid: '#8e9a7f',
  near: '#6e7a60',
  sun: '#eedfae',
  ink: '#3f4636',
}

export const photos = {
  /** 院子：她坐在门槛上剥豆子 */
  yard: scene(SPRING, { house: true, trees: 2, birds: true }),
  /** 村口的老枇杷树 */
  village: scene(SUMMER, { trees: 3, birds: true }),
  /** 后山的田 */
  field: scene(AUTUMN, { sunX: 236, sunY: 176, sunR: 30 }),
  /** 冬天的屋顶 */
  winter: scene(WINTER, { house: true, trees: 1, sunR: 26, sunX: 640 }),
  /** 灶房 */
  kitchen: scene(KITCHEN, { house: true, sunX: 300, sunY: 190, sunR: 28 }),
  /** 上山的路 */
  trail: scene(TRAIL, { trees: 2, birds: true, sunX: 420, sunY: 120 }),
}

/* ---------------- 村子 ---------------- */

export const villageFacts = [
  { label: '地方', value: '半岭村 · 枇杷坳' },
  { label: '海拔', value: '780 米' },
  { label: '人家', value: '32 户，最远的两户隔一条沟' },
  { label: '到镇上', value: '11 里山路，走两小时' },
  { label: '通电', value: '1987 年，全村第一盏灯挂在灶房' },
  { label: '水', value: '一口石井，井绳换过七根' },
  { label: '特产', value: '枇杷、笋、红薯干' },
  { label: '老树', value: '村口那棵枇杷树，比她大四十岁' },
]

export const familyTree = [
  {
    key: 'grandma',
    label: '周素云（外婆）1936 — 2019',
    children: [
      {
        key: 'mom',
        label: '陈玉兰（妈妈）1958 —',
        children: [
          { key: 'sis', label: '陈琴（姐姐）1993 —' },
          { key: 'me', label: '陈满（我）1996 —' },
          { key: 'bro', label: '陈松（弟弟）2001 —' },
        ],
      },
      {
        key: 'uncle',
        label: '陈玉山（舅舅）1962 —',
        children: [{ key: 'cousin', label: '陈果（表妹）1999 —' }],
      },
    ],
  },
]

/* ---------------- 一生 ---------------- */

export interface LifeEvent {
  time: string
  title: string
  desc: string
  tag: string
  color: 'primary' | 'success' | 'warning' | 'info' | 'danger'
}

export const lifetime: LifeEvent[] = [
  {
    time: '1936 · 七月十四',
    title: '出生在枇杷坳',
    desc: '家里第五个孩子。那时候女孩不上族谱，她一直叫「阿素」，学名是后来办身份证才有的。',
    tag: '出生',
    color: 'primary',
  },
  {
    time: '1954',
    title: '嫁到陈家',
    desc: '翻两道岭，十二里路。一双红布鞋舍不得穿，光脚走了一半。',
    tag: '出嫁',
    color: 'primary',
  },
  {
    time: '1958',
    title: '大女儿玉兰出生',
    desc: '那年村里第一次有人背着相机来，她抱着孩子站在门槛上，眼睛被闪光灯吓得闭了一半。',
    tag: '添人',
    color: 'success',
  },
  {
    time: '1962',
    title: '儿子玉山出生',
    desc: '赶上荒年。她把红薯干磨成粉，一勺一勺喂大。',
    tag: '添人',
    color: 'success',
  },
  {
    time: '1978',
    title: '三间瓦房上梁',
    desc: '请了半个村的人吃饭，杀了唯一一头猪。屋梁上写了日子，是她男人的字。',
    tag: '盖房',
    color: 'warning',
  },
  {
    time: '1987',
    title: '村里通电',
    desc: '别人家把灯泡挂在堂屋，她挂在灶房。她说做饭的地方亮，人就少摔一跤。',
    tag: '通电',
    color: 'info',
  },
  {
    time: '1993',
    title: '第一次坐长途汽车',
    desc: '外孙女陈琴出生，她进城看了一眼，第二天就要回去，说鸡没人喂。',
    tag: '进城',
    color: 'info',
  },
  {
    time: '1996',
    title: '我出生',
    desc: '她六十岁，抱着我说这是「最后一个带的」。五年后弟弟出生，她又带了一个。',
    tag: '带我',
    color: 'success',
  },
  {
    time: '2014',
    title: '摔了一跤',
    desc: '在石阶上，躺了半小时才被邻居看见。之后走路要拄一根自己削的竹杖。',
    tag: '老了',
    color: 'warning',
  },
  {
    time: '2019 · 冬月初八',
    title: '在灶房里坐下',
    desc: '早上五点，她像往常一样起来烧水。水开了，人没有站起来。八十三岁。',
    tag: '走的那天',
    color: 'danger',
  },
]

/* ---------------- 上山的路 ---------------- */

export const pathSteps = [
  { title: '村口', description: '老枇杷树还在，树皮上有一道她小时候刻的痕' },
  { title: '石桥', description: '过溪，石头被水磨得发亮，下雨天要扶着走' },
  { title: '半山亭', description: '歇脚的地方。她每次到这里都要坐下，说「不差这一会儿」' },
  { title: '枇杷林', description: '她嫁过来那年种的，现在有十几棵' },
  { title: '坟前', description: '朝南，能看见整个坳子。她说「看得见屋就行」' },
]

/* ---------------- 灶台 ---------------- */

export interface Dish {
  name: string
  note: string
  stars: number
}

export interface MealTab {
  key: string
  label: string
  intro: string
  dishes: Dish[]
}

export const meals: MealTab[] = [
  {
    key: 'morning',
    label: '早饭',
    intro: '天亮之前就要吃。她说，空着肚子上山，人会抖。',
    dishes: [
      { name: '红薯稀饭', note: '米少，红薯多。她说这样甜。', stars: 5 },
      { name: '猪油拌饭', note: '一勺猪油、半勺酱油，冬天最香。', stars: 5 },
      { name: '咸菜炒蛋', note: '蛋只放一个，摊得很大，看着多。', stars: 4 },
      { name: '米汤泡锅巴', note: '锅巴要留到最后一碗米汤里。', stars: 4 },
    ],
  },
  {
    key: 'noon',
    label: '晌午',
    intro: '灶膛里的火不灭，一天只烧一次柴。',
    dishes: [
      { name: '笋干烧肉', note: '肉是腊肉，切得比笋薄。', stars: 5 },
      { name: '腌菜炒腊肉', note: '腌菜是她自己坛子里捞的，酸得很正。', stars: 5 },
      { name: '南瓜糊', note: '一勺猪油下去，整锅都亮了。', stars: 3 },
      { name: '灶灰烤红薯', note: '埋在灰里，等饭熟了就刚好。', stars: 5 },
    ],
  },
  {
    key: 'newyear',
    label: '过年',
    intro: '一年里唯一一次，她先给我们仨夹菜，自己最后动筷。',
    dishes: [
      { name: '腊肉炖萝卜', note: '炖一下午，萝卜比肉好吃。', stars: 5 },
      { name: '红糖年糕', note: '蒸好压在门板上，切成方块。', stars: 5 },
      { name: '炸豆腐丸子', note: '我们仨站在灶边，先吃刚出锅的。', stars: 5 },
      { name: '一碗不放盐的鸡汤', note: '那是给她自己的，她血压高。', stars: 3 },
    ],
  },
]

export const recipes = [
  {
    name: '灶灰烤红薯',
    body: '红薯挑沉的，轻的是空的。埋进灶灰里，不要翻，等饭熟了就刚好。掰开的时候先吹两口气，不然烫嘴。',
  },
  {
    name: '腌菜坛子',
    body: '菜要晒到发蔫再进坛。盐一层、菜一层，最后压一块洗干净的石头。坛沿的水不能干，干了就坏了。捞的时候用干筷子，带一滴生水，整坛就酸坏。',
  },
  {
    name: '红糖年糕',
    body: '糯米粉和红糖水，拌到能捏成团。蒸的时候锅盖留一条缝，不然水滴下来会塌。蒸好趁热压平，凉了才切。',
  },
  {
    name: '一碗米汤',
    body: '米汤是给客人喝的。她说自己喝白水就行，米汤养人，留给读书的。',
  },
]

/* ---------------- 我们仨 ---------------- */

export interface FamilyMember {
  name: string
  relation: string
  avatar: string
  quote: string
  note: string
  visits: number
  active: boolean
}

export const family: FamilyMember[] = [
  {
    name: '陈琴',
    relation: '姐姐',
    avatar: '琴',
    quote: '外婆，我把你的蒲扇带来了。',
    note:
      '昨天回了一趟老屋，门轴还是响的。灶台上那口锅我没有动，怕一动就真的没人做饭了。蒲扇边上缝过三回，布条是你自己剪的。',
    visits: 24,
    active: true,
  },
  {
    name: '陈满',
    relation: '我',
    avatar: '满',
    quote: '我今天学会烧红薯稀饭了，米还是放多了。',
    note:
      '照着你的法子做的，火太大，锅底糊了一点。姐姐说味道像，但我知道不是那个味道——你的红薯是后山那两垄，甜得不一样。',
    visits: 38,
    active: true,
  },
  {
    name: '陈松',
    relation: '弟弟',
    avatar: '松',
    quote: '婆婆，我考上大学了。',
    note:
      '是你说的那个学校。填志愿那天我一直想着你坐在门口的样子。你说过「读书是你自己的事，别人替不了」，我记住了。',
    visits: 11,
    active: false,
  },
]

/* ---------------- 旧物 ---------------- */

export interface Relic {
  name: string
  year: string
  keeper: string
  kind: '厨房' | '针线' | '农具' | '其他'
  note: string
}

export const relics: Relic[] = [
  { name: '蒲扇', year: '1970s', keeper: '姐姐', kind: '其他', note: '边用布条缝过三回' },
  { name: '针线笸箩', year: '1965', keeper: '我', kind: '针线', note: '里面还有七根针' },
  { name: '竹杖', year: '2014', keeper: '舅舅家', kind: '农具', note: '她自己削的，握的地方磨圆了' },
  { name: '腌菜坛子', year: '1982', keeper: '灶房', kind: '厨房', note: '坛口有一道裂，用铁丝箍着' },
  { name: '木梳', year: '1954', keeper: '姐姐', kind: '其他', note: '陪嫁带来的，缺了两齿' },
  { name: '铁锅', year: '1978', keeper: '灶房', kind: '厨房', note: '锅底已经薄了，还能用' },
  { name: '顶针', year: '1960s', keeper: '我', kind: '针线', note: '铜的，戴在右手中指' },
  { name: '秤', year: '1975', keeper: '舅舅家', kind: '农具', note: '秤杆上刻了她男人的名字' },
  { name: '蓝布围裙', year: '1990s', keeper: '我', kind: '其他', note: '口袋里有半张粮票' },
  { name: '竹椅', year: '1980s', keeper: '灶房', kind: '其他', note: '一坐就响，我们都知道是她' },
  { name: '相框', year: '1998', keeper: '老屋墙上', kind: '其他', note: '里面是我们仨，照片是我拍的' },
  { name: '雨鞋', year: '2003', keeper: '老屋门后', kind: '其他', note: '大了一号，她一直垫着草' },
  { name: '镰刀', year: '1968', keeper: '舅舅家', kind: '农具', note: '刀柄缠的布已经黑了' },
  { name: '饭甑', year: '1978', keeper: '灶房', kind: '厨房', note: '上梁那天蒸了三十斤米' },
  { name: '线团', year: '1980s', keeper: '我', kind: '针线', note: '红、蓝、黑，三种颜色' },
  { name: '煤油灯', year: '1960s', keeper: '老屋柜子', kind: '其他', note: '通电后就没点过，擦得很干净' },
]

export const relicKinds = ['全部', '厨房', '针线', '农具', '其他'] as const

/* ---------------- 她说过的话 ---------------- */

export const words: string[] = [
  '锅里还有，再吃一碗。',
  '山路滑，慢点走。',
  '读书是你自己的事，别人替不了。',
  '天冷了，把秋裤穿上。',
  '钱要花在刀刃上。',
  '人走了就走了，别老哭。',
  '红薯要挑沉的，轻的是空的。',
  '出门看天，进门看脸。',
  '菜淡了可以加盐，咸了就没办法了。',
  '我不用你养，你把自己养好。',
  '这棵树比你妈还大。',
  '睡觉别蒙着头。',
  '人勤地不懒。',
  '吃饭别说话，说话别吃饭。',
  '眼泪不要掉在饭里。',
  '你姐让着你，你要记得。',
  '再远也是家里的人。',
  '家里有米，心里不慌。',
  '针脚要密，日子也要密。',
  '不要欠人情，欠了就还。',
  '下雨天别上山。',
  '路是走出来的，不是想出来的。',
  '冷饭伤胃，热一热再吃。',
  '客人来了先倒水。',
  '你弟弟还小，你多看着点。',
  '碗要洗干净，明天还要用。',
  '过年的肉留一半到十五。',
  '我不识字，但我认得你的名字。',
  '走得再远，也要记得回来的路。',
  '人这一辈子，就是把饭做熟、把人养大。',
  '别跟人比，跟自己比。',
  '天塌下来有高个子顶着，你先睡。',
  '我这辈子没出过远门，也不亏。',
  '你们仨好好的，我就放心了。',
  '灯不用关，我还没睡。',
  '明天早点起，鸡叫了就走。',
  '这个给你，别跟你姐说。',
  '你哭什么，我又不是不回来。',
  '把碗里的吃完，米是要花钱的。',
  '我老了，不中用了，你们别嫌我。',
  '她（姐姐）小时候也这样，一阵风就过去了。',
  '山上风大，帽子戴上。',
  '年三十要回来，一家人要齐。',
  '我不吃，你们吃。',
]

/* ---------------- 留言 ---------------- */

export interface MessageReply {
  author: string
  datetime: string
  content: string
}

export interface MessageItem {
  id: number
  author: string
  role: string
  avatar: string
  datetime: string
  content: string
  tags: string[]
  likes: number
  reply?: MessageReply
}

export const initialMessages: MessageItem[] = [
  {
    id: 1,
    author: '陈琴',
    role: '姐姐',
    avatar: '琴',
    datetime: '2 天前',
    content:
      '昨天回了一趟老屋，门轴还是响的。灶台上那口锅我没有动，怕一动就真的没人做饭了。蒲扇我拿走了，边上那三圈布条我认得。',
    tags: ['老屋', '灶台'],
    likes: 12,
    reply: { author: '陈松', datetime: '2 天前', content: '下次回去我带机油，把门轴上一点。' },
  },
  {
    id: 2,
    author: '陈松',
    role: '弟弟',
    avatar: '松',
    datetime: '5 天前',
    content: '婆婆，我考上大学了。是你说我能行的那个学校。录取通知书我先拍给你看。',
    tags: ['报喜'],
    likes: 31,
  },
  {
    id: 3,
    author: '陈满',
    role: '我',
    avatar: '满',
    datetime: '3 小时前',
    content:
      '今天照着你教的烧了红薯稀饭，米还是放多了，太稠。下次少放半把。灶灰烤红薯我试了两次，都烤糊了。',
    tags: ['灶台', '学做饭'],
    likes: 8,
  },
  {
    id: 4,
    author: '隔壁张婶',
    role: '邻居',
    avatar: '张',
    datetime: '1 周前',
    content: '你外婆腌的菜，我们吃了二十年。坛子还在的话，我来帮你看看，别让它干了沿。',
    tags: ['腌菜'],
    likes: 15,
  },
  {
    id: 5,
    author: '陈玉兰',
    role: '妈妈',
    avatar: '兰',
    datetime: '3 周前',
    content: '妈，我把你的照片洗出来了，挂在客厅。是你笑起来的那张，眼睛闭了一半。',
    tags: ['照片'],
    likes: 22,
  },
  {
    id: 6,
    author: '一个路过的人',
    role: '陌生人',
    avatar: '路',
    datetime: '1 个月前',
    content: '从搜索里点进来的。我外婆也走了七年了，她也住在山里。谢谢这一页，我今晚给她打个电话——打给她的照片。',
    tags: ['陌生人'],
    likes: 40,
  },
]

export const authorRoles = ['我', '姐姐', '弟弟', '妈妈', '邻居', '陌生人']

export const messageFilters = ['全部', '我', '姐姐', '弟弟', '陌生人']

/* ---------------- 日历上的日子 ---------------- */

/** key 为 MM-DD */
export const memoryDays: Record<string, { text: string; mark: string }> = {
  '07-14': { text: '外婆的生日。她从来不过，说「老了，不记这个」。', mark: '生' },
  '12-03': { text: '2019 年冬月初八，她在灶房里坐下，就没有再起来。', mark: '祭' },
  '03-08': { text: '1993 年她第一次坐长途汽车进城，看刚出生的姐姐。', mark: '城' },
  '10-01': { text: '1978 年三间瓦房上梁，杀了唯一一头猪。', mark: '梁' },
  '06-06': { text: '村口枇杷熟的日子。她爬不上去，用竹竿敲。', mark: '枇' },
  '09-09': { text: '每年这天晒红薯干。晒三笸箩，一笸箩留给我们仨。', mark: '干' },
}

export const themeChoices = [
  { key: 'album', label: '旧相册', icon: 'photo' },
  { key: 'dusk', label: '暮色', icon: 'moon' },
  { key: 'lamp', label: '夜灯', icon: 'sun' },
]
