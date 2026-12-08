<!-- 菜单项 -->
<!-- icon 放左侧图标，badge 显示右侧徽标，href 变成链接，disabled 禁用。 -->
<script setup lang="ts">
import { ref } from 'vue'

const active = ref('album')
</script>

<template>
  <CgxMenu v-model="active" style="width: 220px">
    <CgxMenuItem name="album" icon="photo" badge="3">旧相册</CgxMenuItem>
    <CgxMenuItem name="film" icon="film">胶片</CgxMenuItem>
    <CgxMenuItem name="lamp" icon="moon" badge="99+">夜灯</CgxMenuItem>
    <CgxMenuItem name="link" icon="external-link" href="https://cn.vuejs.org">外链</CgxMenuItem>
    <CgxMenuItem name="trash" icon="trash" disabled>回收站</CgxMenuItem>
  </CgxMenu>
</template>
