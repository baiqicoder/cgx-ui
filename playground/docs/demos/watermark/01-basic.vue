<!-- 水印 -->
<!-- 用 canvas 生成一张图再平铺，不阻塞渲染；content 可以是多行数组。 -->
<template>
  <CgxWatermark :content="['cgx-ui', '逝去的美好']" :gap="[120, 120]" style="height: 200px">
    <CgxCard title="抽屉里的底片" subtitle="水印铺在内容上面">
      这张卡片被水印盖住了，但它不会挡住鼠标事件。
    </CgxCard>
  </CgxWatermark>
</template>
