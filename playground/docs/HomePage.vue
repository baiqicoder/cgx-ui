<script setup lang="ts">
import { computed } from 'vue'
import { ALL_ENTRIES, GROUPS } from './catalog'
import { demoCount } from './demos'
import { go } from './router'

const total = ALL_ENTRIES.length
const withDemo = computed(() => demoCount)

const quickStart = `npm install cgx-ui

// main.ts
import { createApp } from 'vue'
import CgxUI from 'cgx-ui'
import 'cgx-ui/style.css'

createApp(App).use(CgxUI).mount('#app')`
</script>

<template>
  <div class="doc-inner">
    <header class="home-hero">
      <h1>cgx-ui 组件文档</h1>
      <p>
        一套为「逝去的美好」而作的 Vue 3 组件库。左侧按分类列出全部 {{ total }} 个组件与命令式
        API，点开任意一项即可看到用法示例、属性、事件、插槽与实例方法。目前
        {{ withDemo }} 个组件带可运行示例，其余的先看「完整示例（旧版）」。
      </p>
    </header>

    <div class="doc-section">
      <h2>快速开始</h2>
      <pre class="doc-code">{{ quickStart }}</pre>
    </div>

    <div v-for="group in GROUPS" :key="group.title" class="doc-section">
      <h2>{{ group.title }}</h2>
      <div class="home-grid">
        <button
          v-for="item in group.items"
          :key="item.id"
          type="button"
          class="home-tile"
          @click="go(item.id)"
        >
          <strong>{{ item.title }}</strong>
          <span>{{ item.desc }}</span>
        </button>
      </div>
    </div>
  </div>
</template>
