<!-- 标签页内容 -->
<!-- name 就是 v-model 的值，closable 显示关闭按钮，lazy 让未激活的面板不渲染。 -->
<script setup lang="ts">
import { ref } from 'vue'

const active = ref('album')
const tabs = ref([
  { name: 'album', label: '旧相册' },
  { name: 'dusk', label: '暮色' },
  { name: 'lamp', label: '夜灯' },
])

function onClose(name: string) {
  tabs.value = tabs.value.filter((t) => t.name !== name)
  if (active.value === name) active.value = tabs.value[0]?.name ?? ''
}
</script>

<template>
  <CgxSpace direction="vertical" :size="18" style="width: 100%">
    <CgxTabs v-model="active" @close="onClose">
      <CgxTabPane v-for="t in tabs" :key="t.name" :name="t.name" :label="t.label" closable lazy>
        <p style="margin: 0; font-size: 13px">{{ t.label }} 的内容</p>
      </CgxTabPane>
    </CgxTabs>

    <CgxTabs v-model="active">
      <CgxTabPane name="album" label="禁用项" disabled>打不开</CgxTabPane>
      <CgxTabPane name="dusk" label="正常项">这一项可以打开</CgxTabPane>
    </CgxTabs>
  </CgxSpace>
</template>
