<!-- 美化滚动条 -->
<!-- 只接管滚动条样式，内容结构自己写；always 让滚动条常驻，idle-hide 控制停手后隐藏的延迟；drag 打开后按住内容左键就能拖。 -->
<template>
  <CgxSpace :size="16" wrap>
    <CgxScrollbar :height="180" style="width: 240px">
      <div v-for="i in 20" :key="i" style="padding: 8px 12px; font-size: 13px">第 {{ i }} 行</div>
    </CgxScrollbar>

    <CgxScrollbar :height="180" :size="10" always style="width: 240px">
      <div v-for="i in 20" :key="i" style="padding: 8px 12px; font-size: 13px">常驻 · 第 {{ i }} 行</div>
    </CgxScrollbar>

    <CgxScrollbar :max-height="180" :idle-hide="1200" style="width: 240px">
      <div v-for="i in 6" :key="i" style="padding: 8px 12px; font-size: 13px">内容不多时不出现滚动条 · {{ i }}</div>
    </CgxScrollbar>

    <CgxScrollbar :height="180" drag style="width: 240px">
      <div v-for="i in 20" :key="i" style="padding: 8px 12px; font-size: 13px">
        按住拖动 · 第 {{ i }} 行
      </div>
    </CgxScrollbar>
  </CgxSpace>
</template>
