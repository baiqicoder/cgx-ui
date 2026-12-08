<!-- 常用图标 -->
<!-- 图标名都是内置的，颜色与大小跟随 currentColor。 -->
<template>
  <CgxSpace wrap :size="18" align="center">
    <CgxIcon
      v-for="n in ['search', 'heart', 'star', 'clock', 'calendar', 'mail', 'camera', 'photo', 'moon', 'sun', 'folder', 'settings', 'trash', 'edit']"
      :key="n"
      :name="n"
      :size="20"
    />
  </CgxSpace>
</template>
