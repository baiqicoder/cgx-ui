<!-- 气泡卡片 -->
<!-- 比 Tooltip 重一点，能放标题、正文和底部操作。 -->
<script setup lang="ts">
import { ref } from 'vue'

const open = ref(false)
</script>

<template>
  <CgxSpace wrap :size="10">
    <CgxPopover title="拍摄参数" content="Olympus mju-II · Kodak Gold 200 · f/8 1/250s">
      <CgxButton size="sm">hover 触发</CgxButton>
    </CgxPopover>

    <CgxPopover v-model="open" trigger="click" placement="bottom" :width="240">
      <template #reference>
        <CgxButton size="sm" type="primary">click 触发</CgxButton>
      </template>
      <p style="margin: 0 0 10px">把这张照片设成封面？</p>
      <CgxSpace :size="8">
        <CgxButton size="sm" type="primary" @click="open = false">设为封面</CgxButton>
        <CgxButton size="sm" @click="open = false">算了</CgxButton>
      </CgxSpace>
    </CgxPopover>
  </CgxSpace>
</template>
