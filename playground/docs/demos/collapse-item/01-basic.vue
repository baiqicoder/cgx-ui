<!-- 折叠项 -->
<!-- icon-position 换展开箭头位置，extra 在标题右侧放附加文字，disabled 禁止展开。 -->
<script setup lang="ts">
import { ref } from 'vue'

const open = ref(['a'])
</script>

<template>
  <CgxSpace direction="vertical" :size="18" style="width: 100%">
    <CgxCollapse v-model="open">
      <CgxCollapseItem name="a" title="默认箭头在右侧" extra="展开中">
        内容区：放在干燥的抽屉里，避免阳光直射。
      </CgxCollapseItem>
      <CgxCollapseItem name="b" title="箭头在左侧" icon-position="left">
        内容区：分辨率 600dpi 起步，扫完记得备份。
      </CgxCollapseItem>
      <CgxCollapseItem name="c" title="禁用项" extra="不可展开" disabled>
        需要专业处理。
      </CgxCollapseItem>
    </CgxCollapse>
  </CgxSpace>
</template>
