<!-- 子菜单 -->
<!-- 里面继续放 MenuItem 形成二级菜单；横向或折叠时 placement 控制弹层方向。 -->
<script setup lang="ts">
import { ref } from 'vue'

const active = ref('dusk')
</script>

<template>
  <CgxSpace :size="20" wrap align="start">
    <CgxMenu v-model="active" style="width: 220px">
      <CgxMenuItem name="album" icon="photo">旧相册</CgxMenuItem>
      <CgxSubMenu name="more" title="更多" icon="folder">
        <CgxMenuItem name="dusk">暮色</CgxMenuItem>
        <CgxMenuItem name="lamp">夜灯</CgxMenuItem>
        <CgxSubMenu name="deep" title="更深一层">
          <CgxMenuItem name="film">胶片</CgxMenuItem>
        </CgxSubMenu>
      </CgxSubMenu>
      <CgxSubMenu name="off" title="禁用分组" icon="lock" disabled>
        <CgxMenuItem name="x">打不开</CgxMenuItem>
      </CgxSubMenu>
    </CgxMenu>

    <CgxMenu v-model="active" mode="horizontal" style="width: 320px">
      <CgxSubMenu name="more" title="更多" placement="bottom">
        <CgxMenuItem name="dusk">暮色</CgxMenuItem>
        <CgxMenuItem name="lamp">夜灯</CgxMenuItem>
      </CgxSubMenu>
      <CgxMenuItem name="album">旧相册</CgxMenuItem>
    </CgxMenu>
  </CgxSpace>
</template>
