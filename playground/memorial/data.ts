/* 「酉水边 · 杉树坳」纪念网页的内容数据
 *
 * 照片全部是 SVG 现画的（见 ./scenes.ts），不依赖任何外部图片，离线也能看。
 * 每张图都有 wide（PC）/ tall（移动端）两版，页面按屏宽挑一版。
 *
 * 关于地名与人名：
 *   「杉树坳」是化名，真实村子在渝东南武陵山里、酉水河边。
 *   写「酉水」是为了让认得的人一看就知道是哪儿，又不至于被直接搜到。
 *   人物姓名同样做了处理，只保留姓氏与关系。
 */

import type { TrailKey } from './scenes'

export { photos, trailPhotos } from './scenes'
export type { Frame, PhotoKey, PhotoSet, TrailKey } from './scenes'

/* ---------------- 人物 ---------------- */

/** 生卒与年龄集中放一处，页面上的数字都从这里来，改一处就全改 */
export const persona = {
  name: '陈桂香',
  relation: '外婆',
  birth: 1940,
  death: 2026,
  /** 享年（周岁） */
  age: 86,
  husband: { name: '郑德厚', birth: 1936, death: 1998 },
  /** 一辈子没离开过的那道山坳 */
  place: '杉树坳',
  /** 能指向真实位置、但不足以精确定位的写法 */
  region: '渝东南 · 武陵山里 · 酉水河边',
  /** 四个孙辈 */
  grandchildren: 4,
  /** 其中她亲手带大的：只有小女儿家的姐弟俩 */
  raised: 2,
  /** 第四代：一个孙子 + 三个孙女 */
  greatGrandchildren: 4,
}

/* ---------------- 村子 ---------------- */

export const villageFacts = [
  { label: '地方', value: '杉树坳 · 酉水河边' },
  { label: '海拔', value: '约 700 米，坡陡，地都是梯田' },
  { label: '人家', value: '二十三户，最远的两家隔一条沟' },
  { label: '到镇上', value: '九里山路，走一个半小时' },
  { label: '通电', value: '1984 年，她家是坳里第三户' },
  { label: '水', value: '山泉用竹管引到院里，冬天会冻住' },
  { label: '出产', value: '玉米、水稻、红薯、马铃薯、黄豆' },
  { label: '坳口', value: '一棵老杉树，三个人才抱得过来' },
]

/* ---------------- 家谱 ---------------- */

export const familyTree = [
  {
    key: 'grandma',
    label: '陈桂香 1940 — 2026 ｜ 郑德厚 1936 — 1998',
    children: [
      {
        key: 'elder',
        label: '大女儿 郑秀芳 1965 —',
        children: [
          { key: 'bo', label: '郑波 1988 —' },
          { key: 'tao', label: '郑涛 1992 —｜儿子 郑予安 2021 —' },
        ],
      },
      {
        key: 'younger',
        label: '小女儿 郑秀云 1968 —（外婆一直跟她住）',
        children: [
          { key: 'nian', label: '郑念 1997 —｜三个女儿 知夏 2022 · 知秋 2024 · 知雨 2025' },
          { key: 'zhou', label: '郑舟 2002 —' },
        ],
      },
    ],
  },
]

/** 她自己那一辈：她是大姐 */
export const siblings = [
  { name: '陈桂香', note: '大姐 · 1940', self: true },
  { name: '陈桂兰', note: '二妹 · 1944', self: false },
  { name: '陈桂菊', note: '三妹 · 1948', self: false },
  { name: '陈建国', note: '小弟 · 1952', self: false },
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
    time: '1940 · 三月十九',
    title: '生在杉树坳',
    desc: '家里头一个孩子。底下还有二妹、三妹、小弟，一个比一个小四岁。她这辈子当的第一个角色，就是「大姐」。',
    tag: '出生',
    color: 'primary',
  },
  {
    time: '1948 — 1953',
    title: '背着妹妹上学',
    desc: '学堂在梁那边，来回两个钟头。她背着三妹走，二妹跟在后面。老师让她把妹妹放门口，她说「放在门口会跑」。课本上一直有奶渍。',
    tag: '读书',
    color: 'info',
  },
  {
    time: '1963',
    title: '嫁到郑家',
    desc: '翻两道梁。红布鞋是借的，走到半路脱下来拎在手上，光脚走的最后一段。',
    tag: '出嫁',
    color: 'primary',
  },
  {
    time: '1965 · 1968',
    title: '两个女儿',
    desc: '大女儿秀芳，小女儿秀云。她说生小女儿那年最难，月子里还在晒红薯干，天要下雨，她抱着孩子跑出去收。',
    tag: '添人',
    color: 'success',
  },
  {
    time: '1998 · 腊月',
    title: '送走老郑',
    desc: '她五十八岁。灵堂搭在堂屋，来一个人她就倒一杯水，从头到尾没哭出声。下葬那天下了雨，她一个人把坟头的土拍实。',
    tag: '丧夫',
    color: 'danger',
  },
  {
    time: '2003',
    title: '女儿女婿出门打工',
    desc: '她六十三岁。大女儿家的两个娃在城里读书，小女儿家的姐弟俩留在了坳里——姐姐六岁，弟弟刚会走。她把猪圈重新砌了一遍，说「要养就多养两头」。',
    tag: '带娃',
    color: 'warning',
  },
  {
    time: '2003 — 2016',
    title: '一个人种十亩地',
    desc: '玉米四亩、水稻三亩、红薯两亩、洋芋一亩半、黄豆一亩。一头牛、两头猪、两只羊、十几只鸡。天不亮上山，天黑前回来做饭，饭做熟了再喊两个孩子。',
    tag: '务农',
    color: 'success',
  },
  {
    time: '2016',
    title: '第一次坐飞机',
    desc: '外孙女带她去看海。全程攥着扶手，落地后说「比坐车稳」。海边风大，她把外套领子立起来，说这风跟坳口的一样。',
    tag: '出远门',
    color: 'info',
  },
  {
    time: '2018 · 秋',
    title: '爬上长城',
    desc: '慢阻肺，走十步要喘一喘。到第三个烽火台就不肯再上了，扶着墙说「看得见了，够了」。照片里她在笑，手还按在胸口。',
    tag: '远行',
    color: 'info',
  },
  {
    time: '2020',
    title: '小女儿回家',
    desc: '她八十岁。地不种了，牛卖了，只剩一小块菜园和六只鸡。她说「鸡要留着，不然早上没声音」。慢阻肺是老毛病，走十几步就要扶着停一停；肠胃也不行，凉的硬的都不敢沾，一碗稀饭要热两遍。',
    tag: '老了',
    color: 'warning',
  },
  {
    time: '2021 — 2025',
    title: '当了太姥姥',
    desc: '大女儿家的小儿子添了个儿子，小女儿家的姐姐连着生了三个女儿。四个第四代，她一个一个抱过，说手抖，让放在床上看。',
    tag: '第四代',
    color: 'success',
  },
  {
    time: '2026 · 二月廿五',
    title: '在灶房里坐下',
    desc: '早上五点半，她像往常一样起来烧水。水开了，人没有站起来。八十六岁。灶台上还温着一碗昨天的米汤。',
    tag: '走的那天',
    color: 'danger',
  },
]

/* ---------------- 孙辈带她走过的路 ---------------- */

export interface Journey {
  /** 坐的什么 */
  mode: string
  year: string
  /** 去哪儿、见谁 */
  where: string
  note: string
}

export const journeys: Journey[] = [
  {
    mode: '长途汽车',
    year: '1988',
    where: '第一次进城，看刚出生的外孙',
    note: '一路都精神，把窗子摇下来看外面的楼房，说「修得恁个高」',
  },
  {
    mode: '火车 · 硬座',
    year: '2012',
    where: '去重庆看二妹',
    note: '十四个小时，她说不累，把靠窗的位置让给了邻座的小孩',
  },
  {
    mode: '火车 · 卧铺',
    year: '2014',
    where: '去成都看三妹',
    note: '一晚上起来三回，怕睡过了站。卧铺她说不习惯，还是坐着踏实',
  },
  {
    mode: '飞机',
    year: '2016',
    where: '第一次看海',
    note: '全程攥着扶手，落地后说「比坐车稳」',
  },
  {
    mode: '轮船',
    year: '2017',
    where: '江上看两岸的山',
    note: '站在甲板上不肯进舱，说这水比酉水宽多了',
  },
  {
    mode: '高铁',
    year: '2023',
    where: '去看小草原',
    note: '一直看窗外，说「这么快，树都糊了」',
  },
]

/** 她踩过的地方，除了这道坳子 */
export const visitedPlaces = ['长城', '海边', '小草原', '天安门', '两江交汇']

/* ---------------- 一年的活路（图表） ---------------- */

export interface FarmMonth {
  month: string
  /** 忙闲指数，100 为最忙 */
  load: number
  /** 这个月主要在干什么 */
  work: string
}

export const farmYear: FarmMonth[] = [
  { month: '一月', load: 26, work: '修农具、挑粪上山' },
  { month: '二月', load: 38, work: '整秧田、泡种' },
  { month: '三月', load: 72, work: '玉米下种、栽洋芋' },
  { month: '四月', load: 92, work: '插秧、薅头道草' },
  { month: '五月', load: 86, work: '玉米追肥、割牛草' },
  { month: '六月', load: 80, work: '挖洋芋、栽红薯' },
  { month: '七月', load: 96, work: '收玉米、晒苞谷' },
  { month: '八月', load: 100, work: '打谷子、晒谷' },
  { month: '九月', load: 84, work: '挖红薯、种油菜' },
  { month: '十月', load: 62, work: '收黄豆、种洋芋' },
  { month: '十一月', load: 48, work: '杀年猪、腌腊肉' },
  { month: '十二月', load: 32, work: '砍柴、修猪圈' },
]

/** 地里种的东西（亩） */
export const crops = [
  { name: '玉米', value: 4 },
  { name: '水稻', value: 3 },
  { name: '红薯', value: 2 },
  { name: '马铃薯', value: 1.5 },
  { name: '黄豆', value: 1 },
]

/** 院子里的活物（头 / 只） */
export const livestock = [
  { name: '鸡', value: 14 },
  { name: '猪', value: 2 },
  { name: '羊', value: 2 },
  { name: '牛', value: 1 },
]

/* ---------------- 上山的路 ---------------- */

export interface PathStep {
  /** 对应 ./scenes.ts 里那张插图的 key */
  key: TrailKey
  title: string
  description: string
}

export const pathSteps: PathStep[] = [
  { key: 'gate', title: '坳口', description: '老杉树还在。她小时候在树皮上刻过一道，现在要抬头才找得见' },
  { key: 'bridge', title: '石桥', description: '过溪。石头被水磨得发亮，下雨天要扶着走，她扶了六十几年' },
  { key: 'pavilion', title: '歇气坪', description: '背东西上来都要在这儿放下歇一歇。她说「不差这一会儿」' },
  { key: 'grove', title: '枇杷林', description: '嫁过来那年种的。现在十几棵，年年结，没人吃得完' },
  { key: 'grave', title: '坟前', description: '朝南，能看见整个坳子和自家的屋。她说「看得见屋就行」' },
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
      { name: '苞谷糊糊', note: '玉米磨的，稠得能立住筷子。', stars: 4 },
      { name: '洋芋饭', note: '洋芋切块和米一起焖，锅底那层最香。', stars: 5 },
      { name: '米汤泡锅巴', note: '锅巴要留到最后一碗米汤里。', stars: 4 },
    ],
  },
  {
    key: 'noon',
    label: '晌午',
    intro: '灶膛里的火不灭，一天只烧一次柴。',
    dishes: [
      { name: '腊肉炒蕨菜', note: '蕨菜是春天上山掐的，焯过水晒干。', stars: 5 },
      { name: '酸菜豆米', note: '酸菜自己坛子里捞的，酸得很正。', stars: 5 },
      { name: '洋芋坨坨', note: '整个煮，蘸辣椒面，一手一个。', stars: 4 },
      { name: '灶灰烤红薯', note: '埋在灰里，等饭熟了就刚好。', stars: 5 },
    ],
  },
  {
    key: 'newyear',
    label: '过年',
    intro: '一年里唯一一次，她先给四个孙辈夹菜，自己最后动筷。',
    dishes: [
      { name: '腊猪脚炖萝卜', note: '炖一下午，萝卜比肉好吃。', stars: 5 },
      { name: '血豆腐', note: '杀年猪那天做的，熏在灶头上。', stars: 5 },
      { name: '糯米粑粑', note: '蒸好压在门板上，切成方块，泡在清水里能吃一冬。', stars: 5 },
      { name: '一碗不放盐的鸡汤', note: '那是给她自己的，医生说她不能吃咸。', stars: 3 },
    ],
  },
]

export const recipes = [
  {
    name: '灶灰烤红薯',
    body: '红薯挑沉的，轻的是空的。埋进灶灰里，不要翻，等饭熟了就刚好。掰开的时候先吹两口气，不然烫嘴。',
  },
  {
    name: '酸菜坛子',
    body: '菜要晒到发蔫再进坛。盐一层、菜一层，最后压一块洗干净的石头。坛沿的水不能干，干了就坏了。捞的时候用干筷子，带一滴生水，整坛就酸坏。',
  },
  {
    name: '糯米粑粑',
    body: '糯米泡一夜，蒸到能捏成团。趁热倒进门板上的模子里，两个人拿擀面杖压，压得越实越耐放。凉了切成方块，泡在清水里，水浑了就换。',
  },
  {
    name: '一碗米汤',
    body: '米汤是给客人喝的。她说自己喝白水就行，米汤养人，留给读书的。',
  },
]

/* ---------------- 四个孙辈 ---------------- */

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
    name: '郑念',
    relation: '小女儿家的姐姐',
    avatar: '念',
    quote: '外婆，知夏会喊太姥姥了。',
    note:
      '你带我的那几年，早上五点起来烧火，我趴在灶边看你添柴。现在我也五点起，给三个孩子做早饭。火一点着，就想起你。',
    visits: 46,
    active: true,
  },
  {
    name: '郑舟',
    relation: '小女儿家的弟弟',
    avatar: '舟',
    quote: '婆婆，我学会开牛车了。',
    note:
      '小时候你把我放在牛背上，让我抓着绳。你说牛认路，人不用管。现在我回坳里，还是走那条路，牛不在了，路还在。',
    visits: 31,
    active: true,
  },
  {
    name: '郑波',
    relation: '大女儿家的哥哥',
    avatar: '波',
    quote: '外婆，我把你腌菜的法子记下来了。',
    note:
      '坛子还在灶房角落。我照你说的，坛沿的水一天一换，没让它干过。今年腌的第一坛开了，酸得正，就是没你腌的脆。',
    visits: 19,
    active: true,
  },
  {
    name: '郑涛',
    relation: '大女儿家的弟弟',
    avatar: '涛',
    quote: '婆婆，予安会走路了，第一个会喊的是「太」。',
    note:
      '你抱他的时候说手抖，让我放在床上看。他那时候才三个月，现在满屋子跑。等他大一点，我带他回坳里，指给他看那棵杉树。',
    visits: 27,
    active: true,
  },
]

/* ---------------- 旧物 ---------------- */

export interface Relic {
  name: string
  year: string
  keeper: string
  kind: '厨房' | '针线' | '农具' | '出行' | '其他'
  note: string
}

export const relics: Relic[] = [
  { name: '背篓', year: '1970s', keeper: '灶房', kind: '农具', note: '竹篾断过两处，用布条缠着' },
  { name: '镰刀', year: '1968', keeper: '郑波家', kind: '农具', note: '刀柄缠的布已经黑了' },
  { name: '锄头', year: '1975', keeper: '老屋门后', kind: '农具', note: '刃磨得只剩一半宽' },
  { name: '猪食桶', year: '1980s', keeper: '灶房', kind: '农具', note: '铁皮，提手换过三回' },
  { name: '斗笠', year: '1985', keeper: '老屋墙上', kind: '农具', note: '边沿破了一圈，她一直舍不得扔' },
  { name: '腌菜坛子', year: '1982', keeper: '灶房', kind: '厨房', note: '坛口有一道裂，用铁丝箍着' },
  { name: '铁锅', year: '1978', keeper: '灶房', kind: '厨房', note: '锅底已经薄了，还能用' },
  { name: '饭甑', year: '1978', keeper: '灶房', kind: '厨房', note: '过年蒸糯米用，一次能蒸十斤' },
  { name: '木梳', year: '1963', keeper: '郑念家', kind: '其他', note: '陪嫁带来的，缺了两齿' },
  { name: '针线笸箩', year: '1965', keeper: '郑念家', kind: '针线', note: '里面还有七根针' },
  { name: '顶针', year: '1960s', keeper: '郑念家', kind: '针线', note: '铜的，戴在右手中指' },
  { name: '蓝布围裙', year: '1990s', keeper: '郑舟家', kind: '针线', note: '口袋里有半张粮票' },
  { name: '竹杖', year: '2014', keeper: '老屋门后', kind: '其他', note: '她自己削的，握的地方磨圆了' },
  { name: '蒲扇', year: '1970s', keeper: '郑念家', kind: '其他', note: '边用布条缝过三回' },
  { name: '煤油灯', year: '1960s', keeper: '老屋柜子', kind: '其他', note: '通电后就没点过，擦得很干净' },
  { name: '红包封', year: '2000s', keeper: '郑念家', kind: '其他', note: '每年过年用的都是这一种，红底金字' },
  { name: '火车票', year: '2012', keeper: '郑舟家', kind: '出行', note: '硬座，重庆到成都，票根还留着' },
  { name: '登机牌', year: '2016', keeper: '郑念家', kind: '出行', note: '第一次坐飞机，她让留着当纪念' },
  { name: '长城门票', year: '2018', keeper: '郑念家', kind: '出行', note: '背面她用铅笔写了个「上」字' },
  { name: '身份证', year: '1990', keeper: '郑秀云', kind: '其他', note: '第一代身份证，照片上她没笑' },
]

export const relicKinds = ['全部', '厨房', '针线', '农具', '出行', '其他'] as const

/* ---------------- 她说过的话 ---------------- */

export const words: string[] = [
  // 灶台与吃
  '锅头还有，再添一碗嘛。',
  '冷饭伤胃，热一哈再吃。',
  '菜淡了可以加盐，咸了就莫得办法咯。',
  '红苕要挑沉的，轻的是空的。',
  '把碗头的吃完，米是要花钱买的。',
  '我不吃，你们吃，我吃过了。',
  '过年咯，肉留一半到十五。',
  '莫剩饭，剩了造孽。',
  '这个嘎嘎香，你多拈两筷子。',
  '慢点吃，莫噎到起。',
  // 山上与活路
  '人勤地不懒。',
  '出门看天，进门看脸。',
  '下雨天莫上山，滑得很。',
  '天不亮就走，晌午前拢得到。',
  '背不动就少背点，跑两趟是一样的。',
  '牛认路，你莫管它。',
  '苞谷要晒到响，掰起来「咔」一声才算干。',
  '薅草要薅早，草大了就薅不动咯。',
  '庄稼人不哄地，地不哄庄稼人。',
  // 读书与做人
  '读书是你个人的事，别个替不了。',
  '我不识字，但我认得你的名字。',
  '莫欠人情，欠了要还。',
  '莫跟别个比，跟个人比。',
  '路是走出来的，不是想出来的。',
  '钱要花在刀刃上。',
  '做人要实诚，莫扯谎。',
  '吃人嘴软，拿人手短。',
  '有理走遍天下，无理寸步难行。',
  // 对子女的牵挂
  '你妈在广东，打电话莫说苦，她听了要哭。',
  '你老汉腰不好，喊他少扛点。',
  '他们在外面，一年回来一回，我不怨。',
  '你姐让到你，你要记到。',
  '再远也是一家人。',
  '年三十要回来，一家人要齐齐整整。',
  '莫跟屋头断了信，一个月打个电话嘛。',
  // 对孙辈的叮嘱
  '天冷咯，把秋裤穿起。',
  '山路滑，慢点走，莫跶了。',
  '睡觉莫蒙到头。',
  '山上风大，帽子戴起。',
  '给你们的钱各人收到，莫乱花。',
  '这个给你，莫跟你姐说。',
  '恁个晚了，还不睡？',
  '你哭啥子嘛，我又不是不回来。',
  '莫在外头耍太久，天黑了路不好走。',
  '你们几个好好的，我就放心咯。',
  '我不要你养，你把个人养好。',
  '二天长大了，要记得回来。',
  '出门在外，莫惹事，也莫吃亏。',
  '读得进去就读，读不进去也要做个好人。',
  // 老了以后
  '我这辈子没出过远门，也不亏。',
  '现在路修好了，我反倒走不动咯。',
  '我这咳嗽是抽旱烟抽的，你们莫学我。',
  '人走了就走了，莫老哭。',
  '眼泪莫掉在饭头。',
  '灯莫关，我还没睡。',
  '我老了，不中用咯，你们莫嫌我。',
  '走得再远，也要记得回来的路。',
  '人这一辈子，就是把饭做熟、把人养大。',
  '我这把老骨头，撑得到你们成家就够咯。',
  '你们过得好，我在底下也安心。',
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
    author: '郑念',
    role: '孙辈',
    avatar: '念',
    datetime: '2 天前',
    content:
      '外婆，知夏今天会自己走路了，走三步就蹲下来。我看着她，突然想起你当年也是这样看着我。你带我的时候六十三岁，我才六岁。',
    tags: ['第四代', '带娃'],
    likes: 42,
    reply: { author: '郑舟', datetime: '2 天前', content: '姐，下次回去我开车，带她们一起。' },
  },
  {
    id: 2,
    author: '郑涛',
    role: '孙辈',
    avatar: '涛',
    datetime: '5 天前',
    content:
      '婆婆，予安会喊「太」了。第一个会喊的是这个字。我抱着他站在你照片前面，他伸手去够。',
    tags: ['报喜', '第四代'],
    likes: 56,
  },
  {
    id: 3,
    author: '郑秀云',
    role: '小女儿',
    avatar: '云',
    datetime: '3 小时前',
    content:
      '妈，我昨天又去了灶房。锅还在原位，我没动。你走那天烧的那壶水，我倒了，壶没洗。',
    tags: ['灶台', '老屋'],
    likes: 38,
  },
  {
    id: 4,
    author: '郑秀芳',
    role: '大女儿',
    avatar: '芳',
    datetime: '1 周前',
    content:
      '妈，我小时候你背着三姨去上学，课本上有奶渍。这件事你从来没说过，是二姨告诉我的。你这一辈子，把「大姐」当到了最后。',
    tags: ['大姐', '小时候'],
    likes: 61,
  },
  {
    id: 5,
    author: '隔壁张婶',
    role: '邻居',
    avatar: '张',
    datetime: '1 周前',
    content:
      '你外婆腌的酸菜，我们吃了二十年。坛子还在的话，我来帮你看看，别让它干了沿。她走的前一天还跟我说，今年的苞谷长得好。',
    tags: ['酸菜', '邻居'],
    likes: 29,
  },
  {
    id: 6,
    author: '一个路过的人',
    role: '陌生人',
    avatar: '路',
    datetime: '1 个月前',
    content:
      '从搜索里点进来的。我外婆也走了七年了，她也住在山里，也一个人带大了两个外孙。谢谢这一页，我今晚给她打个电话——打给她的照片。',
    tags: ['陌生人'],
    likes: 88,
  },
]

export const authorRoles = ['大女儿', '小女儿', '孙辈', '邻居', '陌生人']

export const messageFilters = ['全部', '大女儿', '小女儿', '孙辈', '陌生人']

/* ---------------- 日历上的日子 ---------------- */

/** key 为 MM-DD */
export const memoryDays: Record<string, { text: string; mark: string }> = {
  '03-19': { text: '外婆的生日。她从来不过，说「老了，不记这个」。', mark: '生' },
  '02-25': { text: '2026 年这天早上，她在灶房里坐下，就没有再起来。', mark: '祭' },
  '04-20': { text: '插秧的日子。她一天能插八分田，腰弯下去就不直起来。', mark: '秧' },
  '07-15': { text: '掰苞谷。她背一篓下山，肩膀勒出红印子。', mark: '苞' },
  '08-15': { text: '打谷子。晒场上摊开，她拿木耙一遍一遍翻。', mark: '谷' },
  '09-09': { text: '挖红薯。晒三笸箩红薯干，一笸箩留给四个孙辈。', mark: '薯' },
  '11-28': { text: '杀年猪。请半个坳的人吃饭，她自己最后动筷。', mark: '猪' },
  '12-20': { text: '腊肉上灶头熏。她守在灶边添柏树枝，说这样才香。', mark: '熏' },
}

export const themeChoices = [
  { key: 'album', label: '旧相册', icon: 'photo' },
  { key: 'dusk', label: '暮色', icon: 'moon' },
  { key: 'lamp', label: '夜灯', icon: 'sun' },
]
