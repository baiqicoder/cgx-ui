<!-- 图片预览 -->
<!-- preview 打开点击预览；preview-list 支持多图左右切换。 -->
<template>
  <CgxSpace :size="12" wrap>
    <CgxImage
      src="https://picsum.photos/seed/cgx1/320/200"
      width="180"
      height="120"
      alt="照片"
      preview
    />
    <CgxImage
      src="https://picsum.photos/seed/cgx2/320/200"
      width="180"
      height="120"
      preview
      :preview-list="[
        'https://picsum.photos/seed/cgx2/1200/800',
        'https://picsum.photos/seed/cgx3/1200/800',
      ]"
    />
  </CgxSpace>
</template>
