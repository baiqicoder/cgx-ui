<!-- 锚点导航 -->
<!-- items 里的 href 是目标元素的 id；滚动到对应区块会自动高亮。 -->
<script setup lang="ts">
import type { AnchorItem } from '@/index'

const items: AnchorItem[] = [
  { href: 'anchor-a', title: '第一节' },
  { href: 'anchor-b', title: '第二节' },
  { href: 'anchor-c', title: '第三节' },
]
</script>

<template>
  <CgxFlex gap="lg" align="start">
    <div style="flex: 1; max-height: 220px; overflow: auto; padding-right: 12px">
      <section id="anchor-a" style="height: 120px">
        <h4 style="margin: 0 0 8px">第一节</h4>
        <p style="margin: 0; color: var(--cgx-color-text-2)">滚动这一块，右侧锚点会跟着亮。</p>
      </section>
      <section id="anchor-b" style="height: 120px">
        <h4 style="margin: 0 0 8px">第二节</h4>
        <p style="margin: 0; color: var(--cgx-color-text-2)">点锚点也会滚过去。</p>
      </section>
      <section id="anchor-c" style="height: 120px">
        <h4 style="margin: 0 0 8px">第三节</h4>
        <p style="margin: 0; color: var(--cgx-color-text-2)">到这儿就结束了。</p>
      </section>
    </div>
    <CgxAnchor :items="items" :affix="false" :offset="12" />
  </CgxFlex>
</template>
