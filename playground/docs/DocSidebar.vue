<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { GROUPS } from './catalog'
import { go, route } from './router'

const props = defineProps<{ keyword: string }>()
const emit = defineEmits<{ (e: 'navigate'): void }>()

const kw = computed(() => props.keyword.trim().toLowerCase())

const collapsed = ref<string[]>([])

function toggle(title: string) {
  collapsed.value = collapsed.value.includes(title)
    ? collapsed.value.filter((t) => t !== title)
    : [...collapsed.value, title]
}

const filtered = computed(() => {
  if (!kw.value) return GROUPS
  return GROUPS.map((g) => ({
    ...g,
    items: g.items.filter((it) =>
      `${it.title} ${it.id} ${it.desc}`.toLowerCase().includes(kw.value),
    ),
  })).filter((g) => g.items.length > 0)
})

const searching = computed(() => !!kw.value)
const isCollapsed = (title: string) => !searching.value && collapsed.value.includes(title)

const activeId = computed(() => (route.value.name === 'component' ? route.value.id : ''))

function pick(id: string) {
  go(id)
  emit('navigate')
}

// 搜索时自动展开所有分组
watch(kw, () => {
  if (!kw.value) collapsed.value = []
})
</script>

<template>
  <nav class="doc-aside-inner">
    <div class="doc-nav-group">
      <button class="doc-nav-group-head" type="button" @click="toggle('__guide')">
        <i class="doc-nav-caret" />
        指南
      </button>
      <div v-show="!isCollapsed('__guide')" class="doc-nav-list">
        <a class="doc-nav-item" :class="{ 'is-active': route.name === 'home' }" @click="pick('')">
          总览
        </a>
        <a class="doc-nav-item" :class="{ 'is-active': route.name === 'legacy' }" @click="pick('all')">
          完整示例
        </a>
        <a
          class="doc-nav-item"
          :class="{ 'is-active': route.name === 'memorial' }"
          @click="pick('memorial')"
        >
          回忆页 · 枇杷坳
        </a>
      </div>
    </div>

    <div
      v-for="group in filtered"
      :key="group.title"
      class="doc-nav-group"
      :class="{ 'is-collapsed': isCollapsed(group.title) }"
    >
      <button class="doc-nav-group-head" type="button" @click="toggle(group.title)">
        <i class="doc-nav-caret" />
        {{ group.title }}
        <span class="doc-nav-count">{{ group.items.length }}</span>
      </button>
      <div class="doc-nav-list">
        <a
          v-for="item in group.items"
          :key="item.id"
          class="doc-nav-item"
          :class="{ 'is-active': activeId === item.id }"
          :title="item.desc"
          @click="pick(item.id)"
        >
          {{ item.title }}
        </a>
      </div>
    </div>

    <p v-if="!filtered.length" class="doc-nav-empty">没有匹配的组件</p>
  </nav>
</template>
