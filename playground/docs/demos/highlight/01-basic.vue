<!-- 关键词高亮 -->
<!-- keyword 传一个词或数组；长词优先匹配，不会被短词切碎。 -->
<template>
  <div style="display: flex; flex-direction: column; gap: 12px; line-height: 1.9">
    <CgxHighlight text="底片放在抽屉最里面，边角已经卷了起来。" keyword="抽屉" />

    <CgxHighlight
      text="底片放在抽屉最里面，边角已经卷了起来。"
      :keyword="['底片', '卷了起来']"
      type="primary"
    />

    <CgxHighlight text="Ctrl + S 保存，Ctrl + Z 撤销" :keyword="['ctrl']" case-sensitive />

    <CgxHighlight text="没有命中的关键词时原样显示" keyword="夏天" />
  </div>
</template>
