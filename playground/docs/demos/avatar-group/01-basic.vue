<!-- 头像组 -->
<!-- 超过 max 的会折叠成 +N，expandable 时点一下展开。 -->
<template>
  <CgxAvatarGroup :max="4" :total="9" expandable>
    <CgxAvatar v-for="n in 9" :key="n" :fallback="String(n)" />
  </CgxAvatarGroup>
</template>
