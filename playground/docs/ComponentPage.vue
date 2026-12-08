<script setup lang="ts">
import { computed } from 'vue'
import { API } from './api.generated'
import ApiTable from './ApiTable.vue'
import type { ApiCol, ApiRow } from './types'
import DemoCard from './DemoCard.vue'
import { GROUP_OF, findEntry } from './catalog'
import { demosOf } from './demos'
import { go } from './router'

const props = defineProps<{ id: string }>()

const entry = computed(() => findEntry(props.id))
const api = computed(() => API[props.id])
const demos = computed(() => demosOf(props.id))
const groupTitle = computed(() => GROUP_OF.get(props.id) ?? '')

const importCode = computed(() =>
  entry.value?.name
    ? `import { ${entry.value.name} } from 'cgx-ui'\n` +
      `\n` +
      `// 样式二选一：\n` +
      `// 1) 全量，省事\n` +
      `import 'cgx-ui/style.css'\n` +
      `// 2) 按需，体积小很多（组件样式会自动带上依赖）\n` +
      `// import 'cgx-ui/styles/base.css'\n` +
      `// import 'cgx-ui/components/<组件目录>.css'`
    : '',
)

const tagName = computed(() => entry.value?.name ?? '')

const propCols: ApiCol[] = [
  { key: 'name', label: '属性' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '类型' },
  { key: 'def', label: '默认值' },
]

const eventCols: ApiCol[] = [
  { key: 'name', label: '事件' },
  { key: 'desc', label: '说明' },
  { key: 'type', label: '回调参数' },
]

const slotCols: ApiCol[] = [
  { key: 'name', label: '插槽' },
  { key: 'desc', label: '说明' },
]

const methodCols: ApiCol[] = [{ key: 'name', label: '方法' }]

const propRows = computed<ApiRow[]>(() =>
  (api.value?.props ?? []).map((p) => ({
    name: p.name,
    type: p.type,
    def: p.default || (p.required ? '' : 'undefined'),
    desc: p.description,
    required: p.required && !p.default,
  })),
)

const eventRows = computed<ApiRow[]>(() =>
  (api.value?.events ?? []).map((e) => ({ name: e.name, type: e.params, desc: e.description })),
)

const slotRows = computed<ApiRow[]>(() =>
  (api.value?.slots ?? []).map((s) => ({ name: s.name, desc: '' })),
)

const methodRows = computed<ApiRow[]>(() =>
  (api.value?.methods ?? []).map((m) => ({ name: m })),
)

const hasApi = computed(
  () =>
    propRows.value.length + eventRows.value.length + slotRows.value.length + methodRows.value.length >
    0,
)
</script>

<template>
  <article v-if="entry" class="doc-inner">
    <div class="doc-crumb">
      <a class="crumb-link" @click="go('')">文档</a>
      <span>/</span>
      <span>{{ groupTitle }}</span>
      <span>/</span>
      <span>{{ entry.title }}</span>
    </div>

    <h1 class="doc-title">{{ entry.title }}</h1>
    <p class="doc-subtitle">{{ entry.desc }}</p>

    <div v-if="importCode" class="doc-section">
      <h2>引入</h2>
      <pre class="doc-code">{{ importCode }}</pre>
      <pre v-if="tagName" class="doc-code" style="margin-top: 8px">&lt;{{ tagName }} /&gt;</pre>
    </div>

    <div class="doc-section">
      <h2>代码演示</h2>
      <DemoCard
        v-for="demo in demos"
        :key="demo.slug"
        :title="demo.title"
        :desc="demo.desc"
        :code="demo.code"
      >
        <component :is="demo.comp" />
      </DemoCard>

      <p v-if="!demos.length" class="demo-empty">
        这个组件的示例还在整理。可以先看
        <code>完整示例</code>，或者往
        <code>playground/docs/demos/{{ entry.id }}/01-basic.vue</code> 里加一个示例文件，页面会自动出现。
      </p>
    </div>

    <div class="doc-section">
      <h2>API</h2>

      <template v-if="hasApi">
        <ApiTable title="属性 Props" :cols="propCols" :rows="propRows" />
        <ApiTable title="事件 Events" :cols="eventCols" :rows="eventRows" />
        <ApiTable title="插槽 Slots" :cols="slotCols" :rows="slotRows" />
        <ApiTable title="方法 Exposes" :cols="methodCols" :rows="methodRows" />
      </template>

      <p v-else-if="entry.api" class="demo-empty">
        这是一个命令式 API，没有组件属性表，用法见上方示例。
      </p>

      <p v-else class="demo-empty">
        没解析到 API —— 可能属性定义在外部类型里。源码位置：<code>{{ api?.file ?? '—' }}</code>
      </p>

      <p v-if="api?.file" class="doc-source">
        源码：<code>{{ api.file }}</code>
      </p>
    </div>
  </article>

  <p v-else class="demo-empty">没有找到「{{ id }}」这个组件，检查一下 playground/docs/catalog.ts。</p>
</template>

<style scoped>
.crumb-link {
  cursor: pointer;
  color: var(--cgx-color-text-2);
}

.crumb-link:hover {
  color: var(--cgx-color-primary);
}

.doc-source {
  margin: 14px 0 0;
  color: var(--cgx-color-text-3);
  font-size: 12px;
}

.doc-source code {
  font-family: var(--cgx-font-mono);
}
</style>
