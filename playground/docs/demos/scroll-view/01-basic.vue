<!-- 固定高度滚动 -->
<!-- height 固定滚动区，fade 在上下边缘做渐隐，暗示还有内容；scrollbar 控制滚动条显现时机；drag 默认开，按住内容左键拖动即可滚动。 -->
<template>
  <CgxSpace :size="16" wrap>
    <CgxScrollView :height="200" fade :scrollbar="'hover'" style="width: 240px">
      <div v-for="i in 20" :key="i" style="padding: 8px 12px; font-size: 13px">
        第 {{ i }} 行内容
      </div>
    </CgxScrollView>

    <CgxScrollView :height="200" :scrollbar="'always'" :scrollbar-size="8" style="width: 240px">
      <div v-for="i in 20" :key="i" style="padding: 8px 12px; font-size: 13px">
        常驻滚动条 · 第 {{ i }} 行
      </div>
    </CgxScrollView>

    <CgxScrollView direction="horizontal" :height="120" :scrollbar="'hover'" style="width: 240px">
      <div style="display: flex; gap: 10px; padding: 12px">
        <div
          v-for="i in 10"
          :key="i"
          style="
            flex: 0 0 90px;
            height: 80px;
            border-radius: 8px;
            background: var(--cgx-color-primary-soft);
            display: grid;
            place-items: center;
            font-size: 13px;
          "
        >
          {{ i }}
        </div>
      </div>
    </CgxScrollView>
  </CgxSpace>
</template>
