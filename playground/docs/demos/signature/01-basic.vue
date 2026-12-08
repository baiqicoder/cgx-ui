<!-- 手写签名 -->
<!-- v-model 是导出图的 dataURL；trim 裁掉四周空白，show-toolbar 带撤销 / 清空。 -->
<script setup lang="ts">
import { ref } from 'vue'
import { message } from '@/index'

const sign = ref('')

function save() {
  if (!sign.value) return message.warning('还没有签名')
  message.success(`已导出 ${Math.round(sign.value.length / 1024)} KB 的图片`)
}
</script>

<template>
  <CgxSpace direction="vertical" :size="14">
    <CgxSignature
      v-model="sign"
      :width="420"
      :height="180"
      color="#1f1f1f"
      :line-width="3"
      bg-color="#fdfcf8"
      trim
      smooth
      placeholder="在这里签名"
    />

    <CgxSpace :size="10">
      <CgxButton type="primary" size="sm" @click="save">保存</CgxButton>
      <CgxButton size="sm" @click="sign = ''">清空</CgxButton>
      <CgxText size="sm" type="secondary">{{ sign ? '已有签名' : '还没写' }}</CgxText>
    </CgxSpace>
  </CgxSpace>
</template>
