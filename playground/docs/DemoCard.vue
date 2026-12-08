<script setup lang="ts">
import { ref } from 'vue'
import { CgxIcon, message } from '../../src/index'

const props = defineProps<{
  title: string
  desc?: string
  code?: string
}>()

const open = ref(false)

async function copy() {
  if (!props.code) return
  try {
    await navigator.clipboard.writeText(props.code)
    message.success('代码已复制')
  } catch {
    message.error('当前环境不支持复制')
  }
}
</script>

<template>
  <section class="demo-card">
    <header class="demo-card-head">
      <h3 class="demo-card-title">{{ title }}</h3>
      <p v-if="desc" class="demo-card-desc">{{ desc }}</p>
    </header>

    <div class="demo-card-body">
      <slot />
    </div>

    <div v-if="code" class="demo-card-tools">
      <CgxSpace :size="8">
        <button type="button" class="demo-link" @click="copy">
          <CgxIcon name="copy" :size="13" /> 复制
        </button>
        <button type="button" class="demo-link" @click="open = !open">
          {{ open ? '收起源码' : '查看源码' }}
        </button>
      </CgxSpace>
    </div>

    <pre v-if="code && open" class="demo-code">{{ code }}</pre>
  </section>
</template>

<style scoped>
.demo-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-full);
  background: transparent;
  color: var(--cgx-color-text-2);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
  transition: all var(--cgx-duration-fast) var(--cgx-ease);
}

.demo-link:hover {
  border-color: var(--cgx-color-primary);
  color: var(--cgx-color-primary);
}
</style>
