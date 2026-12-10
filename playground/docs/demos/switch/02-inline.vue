<!-- 文字开关的排版 -->
<!-- inline-prompt 时文字待在滑块的对侧并自动居中；文字过长会省略，不会把开关撑爆。 -->
<script setup lang="ts">
import { ref } from 'vue'

const small = ref(true)
const middle = ref(false)
const large = ref(true)
const long = ref(true)
</script>

<template>
  <CgxSpace direction="vertical" :size="16">
    <CgxSpace :size="16" align="center">
      <CgxSwitch
        v-model="small"
        size="sm"
        active-text="开"
        inactive-text="关"
        inline-prompt
        aria-label="小号文字开关"
      />
      <CgxSwitch
        v-model="middle"
        active-text="开"
        inactive-text="关"
        inline-prompt
        aria-label="中号文字开关"
      />
      <CgxSwitch
        v-model="large"
        size="lg"
        active-text="开"
        inactive-text="关"
        inline-prompt
        aria-label="大号文字开关"
      />
    </CgxSpace>

    <CgxSpace :size="16" align="center" wrap>
      <CgxSwitch
        v-model="long"
        active-text="正在自动保存草稿到云端"
        inactive-text="已暂停自动保存草稿"
        inline-prompt
        aria-label="自动保存"
      />
      <CgxText size="sm" type="secondary">文字过长时自动省略</CgxText>
    </CgxSpace>
  </CgxSpace>
</template>
