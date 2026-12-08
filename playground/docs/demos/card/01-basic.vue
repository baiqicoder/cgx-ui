<!-- 基础卡片 -->
<!-- title + subtitle 是页头，extra 放操作，footer 放底部；shadow="hover" 是默认的悬浮阴影。 -->
<template>
  <CgxCard title="1998 年的夏天" subtitle="摄于外婆家的院子" shadow="always">
    <template #extra>
      <CgxButton type="text" size="sm">编辑</CgxButton>
    </template>
    <p style="margin: 0; line-height: 1.8">
      底片放在抽屉最里面，边角已经卷了起来。照片里的人笑得很轻，像是怕吵醒午后的蝉。
    </p>
    <template #footer>
      <CgxSpace :size="8">
        <CgxTag size="sm" plain>胶片</CgxTag>
        <CgxTag size="sm" plain>夏天</CgxTag>
      </CgxSpace>
    </template>
  </CgxCard>
</template>
