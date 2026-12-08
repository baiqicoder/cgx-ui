<!-- 可选中与可关闭 -->
<!-- checkable 让标签变成可切换的选择态，closable 带关闭按钮。 -->
<script setup lang="ts">
import { ref } from 'vue'
import { message } from '@/index'

const picked = ref(true)
const tags = ref(['旧相册', '暮色', '夜灯', '胶片'])
</script>

<template>
  <CgxSpace direction="vertical" :size="12">
    <CgxTag v-model:checked="picked" type="primary" checkable>点我切换选中</CgxTag>

    <CgxSpace wrap :size="8">
      <CgxTag
        v-for="(t, i) in tags"
        :key="t"
        type="primary"
        plain
        closable
        @close="tags.splice(i, 1); message.info(`删掉了「${t}」`)"
      >
        {{ t }}
      </CgxTag>
    </CgxSpace>
  </CgxSpace>
</template>
