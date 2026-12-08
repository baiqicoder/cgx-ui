<!-- 基础用法 -->
<!-- 每条弹幕从右往左飘过，lane 数不够时内容会自动重复铺满轨道。 -->
<template>
  <CgxBarrage :items="words" :lanes="3" :height="150" />
</template>

<script setup lang="ts">
const words = [
  '出门看天，进门看脸',
  '饭要吃完，碗要放回去',
  '灶里有灰，别急着扒',
  '山路滑，慢点走',
  '冷了就把棉袄穿上',
  '人走了就走，别哭',
]
</script>

<style scoped>
div {
  max-width: 640px;
}
</style>
