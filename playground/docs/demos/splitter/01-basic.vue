<!-- 左右分栏 -->
<!-- v-model 是各块占比（%），拖动分割条时实时更新；min-size 限制最小占比。 -->
<script setup lang="ts">
import { ref } from 'vue'

const sizes = ref([30, 70])
</script>

<template>
  <CgxSpace direction="vertical" :size="12">
    <CgxSplitter v-model="sizes" :height="220" :min-size="15">
      <CgxSplitterPanel>
        <div style="padding: 12px; font-size: 13px">左侧 {{ Math.round(sizes[0]) }}%</div>
      </CgxSplitterPanel>
      <CgxSplitterPanel>
        <div style="padding: 12px; font-size: 13px">右侧 {{ Math.round(sizes[1]) }}%</div>
      </CgxSplitterPanel>
    </CgxSplitter>
    <p style="margin: 0; font-size: 13px; opacity: 0.65">拖动中间的分割条调整比例</p>
  </CgxSpace>
</template>
