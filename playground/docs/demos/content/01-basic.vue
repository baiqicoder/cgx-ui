<!-- 布局内容区 -->
<!-- padding 控制内边距，max-width 限制正文宽度并居中，card 给内容铺一层卡片底。 -->
<template>
  <CgxSpace direction="vertical" :size="14" style="width: 100%">
    <CgxLayout style="border: 1px solid var(--cgx-color-border); border-radius: 10px; overflow: hidden">
      <CgxContent padding="16" :max-width="360">
        <p style="margin: 0; font-size: 13px">padding 16 + max-width 360（居中）</p>
      </CgxContent>
    </CgxLayout>

    <CgxLayout style="border: 1px solid var(--cgx-color-border); border-radius: 10px; overflow: hidden">
      <CgxContent padding="20" card style="background: var(--cgx-color-bg-soft)">
        <p style="margin: 0; font-size: 13px">card 模式：内容铺在卡片上</p>
      </CgxContent>
    </CgxLayout>
  </CgxSpace>
</template>
