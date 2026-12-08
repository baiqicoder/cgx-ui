<!-- 文本省略 -->
<!-- rows 大于 1 是多行省略；expandable 可以展开收起。 -->
<template>
  <CgxSpace direction="vertical" :size="14" style="max-width: 420px">
    <CgxEllipsis text="底片放在抽屉最里面，边角已经卷了起来，照片里的人笑得很轻。" :rows="1" />
    <CgxEllipsis
      text="底片放在抽屉最里面，边角已经卷了起来，照片里的人笑得很轻，像是怕吵醒午后的蝉。后来那张照片被压在相册最底下，很多年没有翻到。"
      :rows="2"
      expandable
    />
  </CgxSpace>
</template>
