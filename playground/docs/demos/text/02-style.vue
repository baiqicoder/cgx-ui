<!-- 文本样式 -->
<!-- strong / italic / underline / delete 可叠加；code 与 keyboard 会换成等宽样式。 -->
<template>
  <div style="display: flex; flex-direction: column; gap: 12px">
    <CgxSpace :size="14" wrap>
      <CgxText strong>加粗</CgxText>
      <CgxText italic>斜体</CgxText>
      <CgxText underline>下划线</CgxText>
      <CgxText delete>删除线</CgxText>
      <CgxText code>npm run build</CgxText>
      <CgxText keyboard>Ctrl</CgxText>
      <CgxText copyable>可复制文本</CgxText>
    </CgxSpace>

    <CgxText :ellipsis="2" style="max-width: 260px">
      多行省略：底片放在抽屉最里面，边角已经卷了起来。照片里的人笑得很轻，像是怕吵醒午后的蝉。
      那年夏天很热，风扇转得很慢，时间也过得很慢。
    </CgxText>
  </div>
</template>
