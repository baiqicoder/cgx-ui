<!-- 基础菜单 -->
<!-- v-model 绑定选中项的 name；SubMenu 负责分组，collapsed 收起成图标。 -->
<script setup lang="ts">
import { ref } from 'vue'

const active = ref('album')
const collapsed = ref(false)
</script>

<template>
  <CgxSpace :size="20" align="start" wrap>
    <CgxMenu v-model="active" style="width: 220px" @update:model-value="() => {}">
      <CgxMenuItem name="album" icon="photo">旧相册</CgxMenuItem>
      <CgxMenuItem name="film" icon="film">胶片</CgxMenuItem>
      <CgxSubMenu name="more" title="更多" icon="folder">
        <CgxMenuItem name="dusk">暮色</CgxMenuItem>
        <CgxMenuItem name="lamp">夜灯</CgxMenuItem>
      </CgxSubMenu>
      <CgxMenuItem name="trash" icon="trash" disabled>回收站</CgxMenuItem>
    </CgxMenu>

    <div>
      <CgxButton size="sm" @click="collapsed = !collapsed">
        {{ collapsed ? '展开' : '收起' }}
      </CgxButton>
      <CgxMenu v-model="active" :collapsed="collapsed" style="width: 220px; margin-top: 10px">
        <CgxMenuItem name="album" icon="photo">旧相册</CgxMenuItem>
        <CgxMenuItem name="film" icon="film">胶片</CgxMenuItem>
        <CgxMenuItem name="lamp" icon="moon">夜灯</CgxMenuItem>
      </CgxMenu>
    </div>
  </CgxSpace>
</template>
