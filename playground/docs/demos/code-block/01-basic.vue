<!-- 基础用法 -->
<!-- 传 code 与 language，自带行号、文件名与一键复制，颜色跟随主题。 -->
<script setup lang="ts">
const demo = `import { ref } from 'vue'

// 一个很小的计数器
const count = ref(0)

function add(step = 1) {
  count.value += step
}

export { count, add }
`
</script>

<template>
  <CgxCodeBlock :code="demo" language="ts" filename="counter.ts" />
</template>
