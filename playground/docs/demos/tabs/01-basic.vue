<!-- 标签页 -->
<!-- type 切换 line / card / segment；每个 TabPane 的 name 就是 v-model 的值。 -->
<script setup lang="ts">
import { ref } from 'vue'

const active = ref('album')
</script>

<template>
  <CgxTabs v-model="active">
    <CgxTabPane name="album" label="旧相册">
      <p style="margin: 0">泛黄的纸、褪色的朱砂、旧墨绿。</p>
    </CgxTabPane>
    <CgxTabPane name="dusk" label="暮色">
      <p style="margin: 0">雨后黄昏、灰蓝与旧紫。</p>
    </CgxTabPane>
    <CgxTabPane name="lamp" label="夜灯">
      <p style="margin: 0">深夜台灯下的暖黄与旧木。</p>
    </CgxTabPane>
    <CgxTabPane name="more" label="更多" disabled>
      <p style="margin: 0">这一页还在整理。</p>
    </CgxTabPane>
  </CgxTabs>

  <CgxTabs v-model="active" type="card" style="margin-top: 18px">
    <CgxTabPane name="album" label="旧相册">卡片式标签页</CgxTabPane>
    <CgxTabPane name="dusk" label="暮色">卡片式标签页</CgxTabPane>
    <CgxTabPane name="lamp" label="夜灯">卡片式标签页</CgxTabPane>
  </CgxTabs>
</template>
