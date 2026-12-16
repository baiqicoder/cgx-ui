<!-- 高亮行 / 限高 / 换行 -->
<!-- highlight-lines 标出重点行；max-height 超出滚动；wrap 让长行折行。 -->
<script setup lang="ts">
const json = `{
  "name": "cgx-ui",
  "version": "0.1.0",
  "features": ["零依赖", "三套主题", "虚拟滚动"],
  "size": { "js": "72.7 KB", "css": "21.8 KB" }
}`

const longLine = `const message = '这一行很长很长很长很长很长很长很长很长很长很长很长很长很长很长很长很长'`
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 14px">
    <CgxCodeBlock
      :code="json"
      language="json"
      filename="package.json"
      :highlight-lines="[3]"
      :max-height="150"
    />

    <CgxCodeBlock :code="longLine" language="ts" :show-line-numbers="false" wrap />
  </div>
</template>
