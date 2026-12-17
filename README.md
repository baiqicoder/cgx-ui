# cgx-ui

一套为「**逝去的美好**」而作的 Vue 3 组件库。

旧相册的泛黄、暮色里的灰蓝、深夜台灯下的暖黄 —— 三个主题，一套组件。
慢一点的动效、暖一点的配色，但性能上一点也不含糊：**零第三方运行时依赖，128 个组件，全量构建 JS 150 KB gzip / CSS 34.7 KB gzip（按需引入按组件算，见下表）**。

```bash
npm install cgx-ui
```

```ts
import { createApp } from 'vue'
import CgxUI from 'cgx-ui'
import 'cgx-ui/style.css'

createApp(App).use(CgxUI).mount('#app')
```

按需引入（推荐，JS 与 CSS 都能摇树）：

```ts
// 组件：具名导入即可，未用到的不会被打包
import { CgxButton, CgxTable, message, useTheme } from 'cgx-ui'

// 样式：公共基础必引，组件样式用哪个引哪个
import 'cgx-ui/styles/base.css'
import 'cgx-ui/components/button.css'
import 'cgx-ui/components/table.css'
```

`components/<组件>.css` 已经自动包含它依赖的其他组件样式（如 `table.css` 内含 `checkbox` / `empty` / `icon` / `skeleton`），不用自己算依赖。组件名就是 `src/components/` 下的目录名，完整清单见 `dist/components/manifest.json`。

省多少（实测，minify 后）：

| 引入方式 | CSS 体积 |
| --- | --- |
| `cgx-ui/style.css`（全量） | 248 KB |
| `base.css` + `button.css` | 15.9 KB |
| `base.css` + `table.css` | 18.5 KB |
| `base.css` + 3 个组件 | 28.2 KB |

懒一点也可以继续整包引：

```ts
import 'cgx-ui/style.css'   // 248 KB，含全部 100 份组件样式的合包
```

---

## 主题

切换主题只需要改 `<html>` 上的一个属性，**不会触发任何组件重渲染** —— 所有颜色、圆角、阴影、动效都是 CSS 变量。

```ts
import { setTheme, initTheme, useTheme } from 'cgx-ui'

initTheme()          // 应用启动时把上次选的主题刷上去
setTheme('lamp')     // 'album' | 'dusk' | 'lamp'
```

| 主题 | `data-cgx-theme` | 气质 |
| --- | --- | --- |
| 旧相册 | `album`（默认） | 泛黄的纸、褪色的朱砂、旧墨绿 |
| 暮色 | `dusk` | 雨后黄昏、灰蓝与旧紫 |
| 夜灯 | `lamp` | 深夜台灯下的暖黄与旧木（深色） |

也可以做局部主题（嵌套作用域）：

```ts
setTheme('lamp', someElement) // 只影响这个元素内部
```

主要设计令牌（全部可在自己的 CSS 里覆盖）：

```css
--cgx-color-bg / --cgx-color-surface / --cgx-color-surface-2
--cgx-color-text / --cgx-color-text-2 / --cgx-color-text-3
--cgx-color-primary / -success / -warning / -danger / -info / -accent
--cgx-color-border / --cgx-color-border-strong
--cgx-radius-sm|md|lg|full
--cgx-control-height-sm|md|lg
--cgx-duration-fast|(default)|slow
--cgx-ease / --cgx-ease-out
--cgx-font-display / --cgx-font-body / --cgx-font-mono
--cgx-shadow-xs|sm|md|lg
```

三个质感工具类：`cgx-grain`（纸颗粒）、`cgx-vignette`（暗角）、`cgx-scroll`（细暖滚动条）。

---

## 组件

**基础**：Icon（50+ 内置线性图标）、Button、Space、Flex（弹性布局：direction / justify / align / gap / wrap）、Divider、Tag（自定义颜色 / 可选中 / 可关闭）、Badge、Avatar、Card、Empty、Alert（三种视觉风格）、Result（含 404 / 403 / 500）

**表单**：Input（textarea / autosize / 密码可见 / 字数统计）、InputNumber（长按连续加减 / 精度）、Switch、Checkbox / CheckboxGroup、Radio / RadioGroup（含按钮组）、Select（多选 / 搜索 / 分组 / 虚拟滚动）、Autocomplete（本地 + 远程防抖联想）、DatePicker、TimePicker（时分秒 / 步长 / 范围限制 / 可直接键盘输入）、ColorPicker（HSV 面板 / 预设 / 色调阶 / 吸管取色）、Cascader（多列级联 / 搜索 / 任意层级提交）、Transfer（穿梭框 / 搜索 / 虚拟滚动）、Slider（单值 / 区间 / 竖向 / 刻度 / 气泡）、Rate（半星 / 分档文字）、Segmented、Upload（拖拽 / 进度 / 重试）、Form / FormItem（规则校验）、RichTextEditor（contenteditable 富文本：工具栏 / 撤销重做（快照栈，所有操作都能撤）/ 标题列表 / 引用 / 行内代码 / 代码块（行号 + 语法高亮 + Tab 缩进，头部自绘语言下拉 / 复制 / 删除）/ 字体颜色（色板 + 自选 HSV 面板）/ 行高（以 1 倍为基准）/ 链接 / 图片音视频上传 / 表格（贴在表格上的增删行列操作条）/ 字数统计）

**数据展示**：Table（虚拟滚动 / 排序 / 自定义单元格 / 固定列 / 拖拽列宽）、Tree（勾选联动 / 半选 / 虚拟滚动 / 懒加载）、VirtualList（定高虚拟列表 + 无限加载）、Pagination、Progress（线型 / 环形 / 不确定态 / 条纹动画）、Skeleton、Spin（四种指示器 / 包裹遮罩 / 全屏）、Timeline / TimelineItem、Statistic（数字滚动动画）、CountTo（数字滚动：逐位滚动 / 补间 / 翻牌，多种缓动）、Countdown（目标时间 / 剩余时长）、Calendar、Carousel / CarouselItem（slide / fade）、Image（缩放 / 旋转 / 多图预览）、Descriptions / DescriptionsItem、Watermark（canvas 生成，纯 CSS 平铺）

**导航**：Tabs / TabPane（line / card / segment，四个方向）、Menu / SubMenu / MenuItem（纵向 / 横向 / 折叠 / 手风琴）、Anchor（滚动高亮 / 吸顶）、Collapse / CollapseItem（手风琴）、Steps / Step（横向 / 纵向 / 可点击）、Breadcrumb / BreadcrumbItem、Affix（固钉）、Backtop（带滚动进度环）

**布局 / 交互**：Splitter / SplitterPanel（可拖拽分栏，水平 / 垂直）、Scrollbar（自绘滚动条，原生滚动兜底）、ScrollView（可滚动视图：上下边缘渐隐 / 滚动进度 / 到底加载 / 编程式滚动）、Tour（聚光灯引导）、CommandPalette（⌘K 命令面板，模糊匹配 + 虚拟滚动）

**其他**：QRCode（内置编码器，SVG 渲染 / 中心 logo / 失效遮罩 / 导出 PNG）、Barcode（内置 Code128 / Code39 / EAN-13 / EAN-8 / UPC-A / ITF-14 编码器，条宽可调 / 保护条自动加长 / 导出 PNG）、PinInput（验证码分段输入，自动跳格 / 粘贴分发 / 密码遮罩 / 分组分隔符）、JsonViewer（JSON 树，折叠 / 搜索高亮 / 复制路径 / 深浅主题，行数过多自动虚拟滚动）、Signature（Canvas 手写签名，撤销 / 清空 / 导出自动裁白边）、ImageCropper（拖拽裁剪，遮罩上拖动平移图片 / 框内拖动移动裁剪框 / 八向手柄改大小 / 缩放锚定光标 / 双指捏合 / 实时预览缩略图 / 固定比例 / 圆形 / 自定义导出尺寸）、Marquee（无缝滚动公告）、Kbd（键帽样式的按键提示，组合键自动用 + 连接）、CodeBlock（零依赖极简语法高亮 / 行号 / 文件名 / 一键复制 / 高亮行）
**图表**：Chart（canvas 自绘，直接吃 ECharts 的 option 结构，series[].type 决定画什么）、LineChart（折线 / 阶梯 / 平滑 / 堆叠）、AreaChart（面积填充）、BarChart（并排 / 堆叠柱状，圆角可调）、PieChart（饼图 / 环形 / 南丁格尔玫瑰，带引线标签）、RoseChart（玫瑰图）、ScatterChart（散点）、RadarChart（雷达）、GaugeChart（仪表盘）、FunnelChart（漏斗）。都支持 DPR 高清、入场动画、tooltip、图例点击切换显隐，颜色自动跟随三套主题。


**弹层**：Modal、Drawer（四个方向）、Tooltip（自动翻转）、Popover（hover / click / focus）、Popconfirm、Dropdown、Tour、CommandPalette

**命令式 API**：message、notification（四角弹出）、dialog（confirm / alert / prompt，返回 Promise）、loading（全屏 / 自动关闭）；message / notification 鼠标悬停时自动暂停倒计时，`message.config({ maxCount: 3, duration: 4000 })` 可改同屏条数与默认时长

### 几个常用片段

```vue
<!-- 表格：2000 行只渲染可视区的十几行，带多选列 -->
<CgxTable
  :columns="columns"
  :data="rows"
  row-key="id"
  :height="420"
  stripe
  selectable
  @selection-change="onSelectionChange"
  @row-click="onRowClick"
>
  <template #cell-year="{ value }">
    <CgxTag size="sm" plain>{{ value }}</CgxTag>
  </template>
</CgxTable>
```

```vue
<!-- 表单校验 -->
<CgxForm ref="formRef" :model="form" :rules="rules" label-width="88">
  <CgxFormItem label="邮箱" prop="mail">
    <CgxInput v-model="form.mail" />
  </CgxFormItem>
</CgxForm>

<script setup>
const rules = {
  mail: [
    { required: true, message: '留个邮箱吧' },
    { type: 'email', message: '邮箱格式不太对' },
  ],
}
const ok = await formRef.value.validate()
</script>
```

```vue
<!-- 数字滚动：指标数字从 0 滚到 3123 -->
<CgxCountTo :value="3123" effect="roll" suffix=" 人" :duration="1600" />

<!-- 三位小数 + 千分位 + 减速收尾（easeOutExpo） -->
<CgxCountTo :value="128456.78" effect="count" :decimals="2" prefix="¥" easing="easeOutExpo" />

<!-- 翻牌：数字变化时 3D 翻转 -->
<CgxCountTo :value="96.4" effect="flip" :decimals="1" suffix="%" easing="easeOutBack" />
```

`CgxCountTo` 主要属性：`value`（目标值）、`from`（起点）、`duration` / `delay`、`effect`（`roll` 逐位滚动 / `count` 补间 / `flip` 翻牌）、`easing`（linear / easeIn / easeOut / easeInOut / easeOutCubic / easeOutExpo / easeOutBack / easeOutElastic）、`decimals`、`separator`、`decimal`、`prefix` / `suffix`、`autoplay`、`step`（flip 刷新间隔）、`fontSize`、`color`、`mono`；事件 `start` / `change` / `finish`；实例方法 `start()` / `pause()` / `reset()` / `finish()`。值变化时会从当前值自动继续滚。

```ts
// 命令式消息：第二个参数可以是毫秒数，也可以是选项对象
message.success('保存成功')
message.info('正在整理…', 4000)
message({ message: '可以手动关闭这条', type: 'info', duration: 0, closable: true })
message.closeAll()

// 通知：可指定四个角落，支持标题 + 正文
notification.success({
  title: '收藏成功',
  description: '放进了「旧相册」这个文件夹。',
  position: 'topRight', // topRight | topLeft | bottomRight | bottomLeft
})
notification({ title: '普通通知', type: 'info', duration: 0, onClick: () => {} })
notification.closeAll()

// 对话框：返回 Promise，可以直接 await
if (await dialog.confirm({ title: '真的要清空吗？', content: '清空之后就找不回来了。' })) {
  message.success('已经清空')
}

await dialog.alert('只是一个提示')

const name = await dialog.prompt({
  title: '给这张照片起个名字',
  input: {
    defaultValue: '外婆家门口',
    validator: (v) => (v.trim() ? true : '名字不能是空的'), // 返回字符串即显示错误
  },
})
if (name === null) {
  // 用户点了取消
}

// 异步确认：beforeConfirm 返回 Promise 期间确认按钮自动 loading，返回 false 不关闭
await dialog.confirm({ title: '提交？', beforeConfirm: () => api.submit() })
```

```vue
<!-- 滑块 / 评分 / 数字输入 -->
<CgxSlider v-model="volume" :marks="{ 0: '静', 50: '中', 100: '满' }" />
<CgxSlider v-model="span" range show-stops />
<CgxRate v-model="score" allow-half show-text :texts="['差', '一般', '还行', '不错', '很好']" />
<CgxInputNumber v-model="count" :min="1" :max="99" suffix="张" />

<!-- 气泡确认：danger 红色确认按钮 + 异步 loading -->
<CgxPopconfirm
  title="要丢掉这张照片吗？"
  description="丢掉之后就真的没有了。"
  type="danger"
  :loading="deleting"
  @confirm="remove"
>
  <template #reference>
    <CgxButton type="danger" plain>删除</CgxButton>
  </template>
</CgxPopconfirm>
```

```vue
<!-- 树：父子联动勾选，2000 节点自动虚拟滚动 -->
<CgxTree
  :data="tree"
  checkable
  :height="320"
  v-model:expanded-keys="expanded"
  v-model:checked-keys="checked"
  v-model:selected-key="selected"
  @check="(keys, node, isChecked) => {}"
/>
```

```vue
<!-- 虚拟列表：10000 条只渲染视口内十几行，滚到底自动 load-more -->
<CgxVirtualList
  :items="rows"
  :item-height="56"
  :height="360"
  :has-more="hasMore"
  @load-more="fetchNextPage"
>
  <template #default="{ item, index }">
    {{ index }} · {{ item.title }}
  </template>
</CgxVirtualList>
```

```ts
// 全屏加载：拿 handle 手动关，或者用 duration 自动关
const l = loading('正在冲洗底片…')
await developFilm()
l.close()

loading.auto(1200, { tip: '保存中', variant: 'dots' })
loading.closeAll()
```

```vue
<!-- 日期 + 联想：都是浮层，都支持键盘与清空 -->
<CgxDatePicker v-model="day" format="YYYY 年 MM 月 DD 日" :max-date="new Date()" />
<CgxCalendar v-model="day" :first-day-of-week="1" :disabled-date="(d) => d.getDay() === 0" />

<CgxAutocomplete v-model="kw" :options="history" placeholder="本地联想" />
<CgxAutocomplete :fetch="searchApi" placeholder="远程联想（防抖 260ms，自动丢弃过期响应）" />
```

```vue
<!-- 上传：不传 action 就只收集文件，交给外部处理 -->
<CgxUpload
  drag
  multiple
  :limit="5"
  :max-size="10"
  accept="image/*"
  action="/api/upload"
  :headers="{ Authorization: token }"
  @change="onChange"
  @success="(res, file) => {}"
  @error="(err, file) => {}"
/>
```

```vue
<!-- 级联：一层层往下选，也可以直接搜「夏天」跳到叶子 -->
<CgxCascader v-model="path" :options="yearOptions" filterable change-on-select />

<!-- 穿梭：两边各自有搜索框，超过 40 条自动虚拟滚动 -->
<CgxTransfer
  v-model="picked"
  :data="items"
  :titles="['还没带走', '已经带走']"
  filterable
  :height="260"
  @change="(keys, direction) => console.log(direction, keys)"
/>
```

```vue
<!-- 时间 / 颜色：都是零依赖手写，不引 dayjs / color 库 -->
<CgxTimePicker v-model="time" format="HH:mm:ss" :minute-step="5" min-time="08:00" max-time="22:00" />
<CgxColorPicker v-model="brand" :presets="palette" show-alpha eyedropper />

<!-- 标签：自定义颜色（自动选深浅文字）+ 可点击选中 -->
<CgxTag color="#8a6b4f">自定义色</CgxTag>
<CgxTag v-model:checked="picked" checkable type="primary">可选中</CgxTag>

<!-- 分栏：拖动中间细条，最小 12%，比例通过 v-model 拿 -->
<CgxSplitter v-model="sizes" :height="320" :min-size="12">
  <CgxSplitterPanel>左</CgxSplitterPanel>
  <CgxSplitterPanel>中</CgxSplitterPanel>
  <CgxSplitterPanel>右</CgxSplitterPanel>
</CgxSplitter>

<!-- 自绘滚动条：原生滚动仍然在，只是把滚动条换成可以拖的细条 -->
<CgxScrollbar :height="260" always>
  <div v-for="n in 200" :key="n">第 {{ n }} 行</div>
</CgxScrollbar>

<!-- 可滚动视图：上下边缘渐隐 + 滚动进度 + 到底自动加载 -->
<CgxScrollView :height="240" fade @scroll="onScroll" @reach-bottom="loadMore">
  <div v-for="n in 200" :key="n">第 {{ n }} 行</div>
</CgxScrollView>
```

```vue
<!-- 引导：target 传 CSS 选择器，没有 target 的步骤居中显示 -->
<CgxTour v-model="tourOpen" :steps="steps" :padding="8" @finish="onDone" />

<!-- 命令面板：Ctrl/⌘ + K 唤起，子序列模糊匹配 -->
<CgxCommandPalette v-model="paletteOpen" :items="commands" @select="run" />
```

```ts
import { useClipboard, hexToHsv, hsvToHex, toneScale } from 'cgx-ui'

const { copy, copied } = useClipboard()
await copy('1993 年的夏天')   // copied 会自动在 1.6s 后复位

toneScale('#8c4a3f', 6)      // 同色相生成 6 级明暗阶，可用于主题派生
```

```vue
<!-- 二维码：内置编码器（无第三方依赖），SVG 渲染，节点数只有几十个 -->
<CgxQRCode value="https://cgx-ui.dev" :size="160" level="H" icon="/logo.png">
  扫码访问
</CgxQRCode>

<!-- 需要图片时：拿到组件实例调 toDataURL / download -->
<CgxQRCode ref="qr" value="https://cgx-ui.dev" @error="onTooLong" />
```

```vue
<!-- 条形码：Code128 / Code39 / EAN-13 / EAN-8 / UPC-A / ITF-14，内置编码器零依赖；SVG 渲染，缩放不糊 -->
<CgxBarcode value="CGX-1994-0812" :height="64" />
<CgxBarcode value="6901234567892" format="EAN13" :width="2.4" bordered />
<CgxBarcode value="036000291452" format="UPCA" :height="64" bordered />
<CgxBarcode value="12345678901231" format="ITF14" :height="64" bordered />

<!-- 商品码少一位会自动补校验位；位数够时会校验最后一位，不对就抛 error -->
<CgxBarcode value="690123456789" format="EAN13" show-text @error="onBadCode" />

```

```vue
<!-- 验证码输入：粘贴一整段会自动分发到各格，退格回退，满位触发 complete -->
<CgxPinInput v-model="code" :length="4" @complete="verify" />
<CgxPinInput v-model="pwd" :length="6" type="number" mask size="lg" />
<!-- 6 位分两组显示，填满自动失焦 -->
<CgxPinInput v-model="sms" :length="6" :group-size="3" separator="-" auto-blur />
```

```vue
<!-- JSON 查看器：可折叠 / 搜索高亮 / 点键名复制路径，零依赖 -->
<CgxJsonViewer :data="payload" :deep="2" :max-height="360" @copy="onCopyPath" />
<CgxJsonViewer :json="rawText" theme="dark" highlight="summer" @error="onBadJson" />
<!-- 实例方法：viewerRef.value.expandAll() / collapseAll() / setExpanded('root.list', true) -->
<!-- 键盘：Tab 到折叠箭头，Enter / 空格展开或折叠 -->
```

```vue
<!-- 手写签名：Canvas 手写，撤销 / 清空，导出自动裁掉空白 -->
<CgxSignature v-model="signature" :width="420" :height="180" bg-color="#fffdf8" />
<!-- 实例方法：signRef.value.toDataURL() / undo() / clear() -->
```

```vue
<!-- 图片裁剪：拖框移动、拖角缩放、滚轮缩放，支持固定比例 / 圆形 / 自定义导出尺寸 -->
<CgxImageCropper :src="file.url" :aspect-ratio="1" :height="280" :output-width="480" @change="onCrop" />
<!-- 实例方法：cropperRef.value.crop() 返回 dataURL -->
<!-- 键盘：Tab 聚焦裁剪框，方向键移动，Alt + 方向键改大小，Shift 加速 -->
```

```vue
<!-- 键帽：单个用插槽，组合键传 keys 数组（自动用 + 连接） -->
<CgxKbd>Esc</CgxKbd>
<CgxKbd :keys="['Ctrl', 'Shift', 'K']" />
按 <CgxKbd wide>Space</CgxKbd> 暂停

<!-- 代码块：零依赖极简高亮，带行号 / 文件名 / 一键复制 / 高亮行 -->
<CgxCodeBlock :code="source" language="ts" filename="main.ts" :highlight-lines="[2, 3]" :max-height="260" />
<!-- 长行折行：wrap；不要行号：:show-line-numbers="false" -->
```

---

```vue
<!-- 弹性布局：justify / align 支持简写 between、around、evenly -->
<CgxFlex justify="between" align="center" :gap="[16, 8]" wrap>
  <CgxButton>左</CgxButton>
  <CgxButton>右</CgxButton>
</CgxFlex>

<!-- 竖向排列 + 撑满宽度 -->
<CgxFlex direction="vertical" gap="sm" block>
  <CgxCard>一</CgxCard>
  <CgxCard>二</CgxCard>
</CgxFlex>

<!-- 作为父级 flex 容器时，子项可以自己声明 flex 值 -->
<CgxFlex gap="md" block>
  <CgxFlex flex="0 0 200px">固定 200px</CgxFlex>
  <CgxFlex flex="1">自适应剩余宽度</CgxFlex>
</CgxFlex>
```

## 性能是怎么做的

1. **固定行高虚拟滚动**（`useVirtualList`）：可见区间 O(1) 算出来，不做二分、不累计前缀和；`Table`、`Select`、`Tree`、`VirtualList` 共用同一套逻辑。
2. **rAF 合帧**（`rafThrottle`）：滚动 / resize 回调一帧最多执行一次。
3. **不读 offsetHeight**：容器高度用 `ResizeObserver` 观察，避免强制同步布局。
4. **CSS 变量换肤**：切主题只改一个 attribute，不碰组件树。
5. **零运行时依赖**：浮层定位（`useFloating`）自己实现，没有 popper.js / floating-ui。
6. **虚拟滚动默认值合理**：`Table` 超过 60 行、`Select` 超过 40 条、`Tree` 超过 80 节点才启用，小数据量走普通渲染，没有额外开销。
7. **`prefers-reduced-motion`**：所有动效在系统要求减少动效时自动退化为 1ms。
8. **Scrollbar 不重排**：自绘滚动条只读一次 `scrollTop / clientHeight`，然后用 `transform` 移动滑块，拖动过程中不触发重排。
9. **CommandPalette 模糊搜索不卡顿**：子序列打分是 O(关键词长度 × 文本长度)，且只对 `label + description + keywords` 拼好的字符串跑一次；结果超过 30 条自动切虚拟滚动。
10. **Transfer 两边共用一套虚拟滚动**：左、右列表各一份 `useVirtualList`，但共用同一份 `itemHeight` 与超阈逻辑，数据多时也不卡。
11. **Splitter 拖拽只改 flex-basis**：百分比直接算，不测量每个面板的实际宽度；`pointermove` 期间只写 `sizes`，不读布局。
12. **ScrollView 只在跨边界时抛事件**：一次 `scroll` 回调读完 `scrollTop / scrollHeight / clientHeight`，`reach-top / reach-bottom` 只在状态翻转时触发，不会连发；边缘渐隐是 `mask-image` + CSS 变量，滚动过程不改 DOM 结构。
13. **JsonViewer 大 JSON 不卡**：展开后的行拍平一次，行数超过 `virtualThreshold`（默认 300）且给了 `maxHeight` 时切虚拟滚动，只渲染可视区的十几行；行高由 `itemHeight` getter 提供，`compact` 切换时自动重算，不用重建组件。
14. **message / notification 不泄漏定时器**：自动关闭统一走 `createTimerPool()`，鼠标悬停时暂停（记剩余时间），移开从剩余时间继续，手动关闭 / `closeAll()` 会同步清掉定时器。

## 可访问性

- 键盘可达：`Select` 支持 ↑ ↓ Enter Esc Backspace，`Tabs` 用 `role="tablist"` + `aria-selected`，`Table` 表头有 `aria-sort`，`JsonViewer` 是 `role="tree"` + `aria-expanded`（Enter / 空格折叠），`ImageCropper` 的裁剪框可聚焦：方向键移动、Alt + 方向键改大小、Shift 加速、+ / - 缩放、0 重置、Enter 裁剪。
- 弹层：打开时锁定页面滚动（并补滚动条宽度避免跳动）、Esc 关闭、关闭后焦点归还给触发元素；`Tooltip` 的气泡带 `id`，触发元素用 `aria-describedby` 指过去，读屏能念出内容。
- 焦点环只在 `:focus-visible` 时出现，鼠标点击不打扰。

---

## 国际化（中 / 英）

内置文案集中在 `src/components/config-provider/locales.ts`，提供 `zhCN` / `enUS` 两套，组件里不再硬编码中文。

```ts
// 全局切换（应用入口）
import { createApp } from 'vue'
import CgxUI, { enUS } from 'cgx-ui'
import 'cgx-ui/style.css'

createApp(App).use(CgxUI, { locale: enUS }).mount('#app')
```

```vue
<!-- 局部切换；只覆盖某几个字段也行 -->
<CgxConfigProvider :locale="enUS">
  <CgxPagination :total="120" show-size-changer />
</CgxConfigProvider>

<CgxConfigProvider :locale="{ confirm: 'Yes', cancel: 'No' }">
  <CgxPopconfirm title="Delete this row?">…</CgxPopconfirm>
</CgxConfigProvider>
```

组件内部统一用 `useLocale()`：

```ts
import { useLocale } from 'cgx-ui'

const { locale, t } = useLocale()
locale.value.confirm // 当前语言的文案
t(locale.value.paginationTotal, { total: 120 }) // 带 {占位符} 的文案插值
t(locale.value.commandCount, { count: 1 }) // {count|item|items} → "1 item"
```

需要按数量变词形的文案用 `{count|item|items}` 写法：数量为 1 取第一种，其余取第二种；给三种时数量为 0 取第三种（`{count|item|items|no items}`）。中文没有复数，写 `{count}` 就行。

- 命令式 API（`dialog` / `message` / `notification`）在组件树外渲染，读的是 `applyGlobalConfig` / `ConfigProvider` 写下的全局语言快照，调用那一刻生效。
- 已覆盖：空态、分页、表格（列设置 / 冻结列）、表单校验、上传、穿梭框、日期时间与日历、时钟（含文字钟的英文读法）、图片预览与裁剪、JSON 查看器、二维码 / 条形码、富文本工具栏、图表（系列名与大数单位）等。
- 组件自带的文案（含条形码 / 二维码编码器抛出的 `Error`、图表默认标签、代码块语言名、文字钟的读法词表）都从文案包取；文案包缺键时的兜底指向 `zhCN`，不在组件里另写一份中文。
- 新增文案键时请同时补 `zhCN` 与 `enUS`：`CgxLocale` 是强类型接口，漏一个会编译报错。
- 演示站头部有「中 / EN」开关，可以直接对照两套文案。

---

## 本地开发

```bash
npm install
npm run dev                # 演示站 http://localhost:5173
npm run typecheck          # vue-tsc 类型检查
npm run build              # 构建库到 dist/
npm run build:playground   # 构建演示站到 dist-playground/
npm run smoke              # SSR 渲染冒烟测试（全部组件跑一遍 renderToString）
```

目录结构：

```
src/
├─ index.ts                 库入口：组件、composables、message / notification / dialog / loading、install
├─ styles/
│  ├─ tokens.css            设计令牌 + 三套主题
│  ├─ base.css              归一化、颗粒 / 暗角 / 滚动条
│  └─ transitions.css       所有过渡动画
├─ composables/
│  ├─ use-namespace.ts      BEM class 助手
│  ├─ use-virtual-list.ts   定高虚拟滚动
│  ├─ use-floating.ts       浮层定位 + 自动翻转
│  ├─ use-overlay.ts        滚动锁定 / Esc / 焦点归还
│  ├─ use-click-outside.ts
│  ├─ use-event-listener.ts
│  ├─ use-resize-observer.ts
│  └─ use-theme.ts          主题切换与持久化
├─ utils/                   cx / addUnit / rafThrottle / withInstall
└─ components/              每个组件一个目录
playground/                 演示站
scripts/                    SSR 冒烟测试（smoke.ts + SmokeApp.vue）
```

## 已知限制

- 用到 CSS `color-mix()`，Safari < 16.2 会掉色。
- 虚拟滚动要求固定行高；`Table` 只在给了 `height` / `maxHeight` 时启用（否则量不到可视区高度），`Tree` 只在给了 `height` 时启用。
- `Table` 固定列（`fixed: 'left' | 'right'`）需要给该列 `width`，否则用 `minWidth` / `minColumnWidth` 兜底；列宽拖拽需显式开启 `resizable`。多选列用 `selectable` 开启（建议同时给 `row-key`），支持 `v-model:selected-keys` 受控、`selection-change(keys, rows)` 事件和 `clearSelection()` 方法；单行禁用选择用 `rowSelectable(row, index) => boolean`，返回 `false` 的行复选框置灰且全选不会选中它。
- `DatePicker` 只做单选日期，未实现日期区间与时间选择；`Upload` 需要外部提供 `action` 或 `httpRequest`。
- `Cascader` 没有做父子关联（父级勾选不会带上子级），也没有开启列虚拟滚动；单列超过 200 条时建议先过滤。键盘支持 ↑ ↓ 移动、→ 展开子列、← 退回、Enter 确认、Home / End 跳首尾。
- `ColorPicker` 默认只支持 `#rrggbb`；加 `show-alpha` 后值为 `#rrggbbaa`（面板里多一条透明度滑块）。吸管取色需要浏览器支持 `EyeDropper` API（Chromium 95+），加 `eyedropper` 开启，不支持时按钮不渲染。
- `Splitter` 只支持相邻两块之间的拖拽，没有嵌套 `Splitter` 的自动计算。
- `Tour` 默认不锁页面滚动，切换步骤时会自动把目标元素滚进视口（`scroll-into-view` 可关）；需要旧行为就加 `lock-scroll`。
- `TimePicker` 是“列选择 + 确定”式，但输入框可以直接敲（`9:5`、`0930`、`09:05:30` 都认），回车或失焦提交，解析不了就回滚到原值；`editable="false"` 关掉。
- `Barcode` 只支持 Code128 / Code39 / EAN-13 / EAN-8 / UPC-A / ITF-14；PDF417、DataMatrix 之类二维码没有实现（二维码用 `QRCode`）。
- `JsonViewer` 给了 `maxHeight` 且可见行数超过 `virtualThreshold`（默认 300）时自动切虚拟滚动，更大的 JSON 也只需 `deep` 控制默认展开层数；复制优先用 `navigator.clipboard`，非安全上下文（http）下自动回退到 `textarea`。
- `Signature` / `ImageCropper` 依赖 Canvas，SSR 时只渲染容器，真实绘制要等客户端 `onMounted`；`ImageCropper` 不支持旋转 / 翻转，需要 canvas 导出时请给 `crossorigin="anonymous"` 且图片服务器带 CORS 头。
- `ImageCropper` 的滚轮缩放默认 `wheel-zoom="auto"`：**点过裁剪区（获得焦点）或按住 Ctrl / ⌘ 时**才接管滚轮，否则让页面正常滚动；不想要这个行为就传 `always` / `never`。触屏上两指捏合直接缩放。
- 演示站会加载 Google Fonts 的 Noto Serif SC，离线时回退到系统衬线字体。

## License

MIT
