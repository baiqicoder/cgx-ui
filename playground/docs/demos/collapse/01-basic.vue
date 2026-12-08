<!-- 折叠面板 -->
<!-- accordion 一次只展开一个；ghost 去掉外边框。 -->
<script setup lang="ts">
import { ref } from 'vue'

const open = ref(['a'])
</script>

<template>
  <CgxSpace direction="vertical" :size="16" style="width: 100%">
    <CgxCollapse v-model="open">
      <CgxCollapseItem name="a" title="这些底片是怎么保存的？">
        放在干燥的抽屉里，避免阳光直射，最好一张一张隔开。
      </CgxCollapseItem>
      <CgxCollapseItem name="b" title="扫描要注意什么？">
        分辨率 600dpi 起步，色深 24 位，扫完记得备份。
      </CgxCollapseItem>
      <CgxCollapseItem name="c" title="发霉了怎么办？" disabled>
        需要专业处理，别自己擦。
      </CgxCollapseItem>
    </CgxCollapse>

    <CgxCollapse accordion ghost>
      <CgxCollapseItem name="1" title="手风琴模式">一次只展开一个。</CgxCollapseItem>
      <CgxCollapseItem name="2" title="没有外边框">ghost 去掉描边。</CgxCollapseItem>
    </CgxCollapse>
  </CgxSpace>
</template>
