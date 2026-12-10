<!-- 多色彩 -->
<!-- 开 colorful，每条弹幕按顺序从调色板里取色，整排就是五彩的；也能用 colors 自己指定。 -->
<template>
  <CgxBarrage :items="words" :lanes="3" :height="150" colorful />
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
