<!-- JSON 查看器 -->
<!-- data 传对象或 json 传字符串；deep 控制默认展开层级，highlight 高亮关键字。 -->
<script setup lang="ts">
const payload = {
  id: 'cgx-1024',
  title: '旧相册',
  tags: ['胶片', '夏天', '夜灯'],
  meta: {
    createdAt: '1998-07-12',
    author: { name: '林小满', role: 'admin' },
    stats: { views: 1280, likes: 96, pinned: true },
  },
  photos: [
    { id: 1, name: '院子里的蝉.jpg', size: '2.4MB' },
    { id: 2, name: '午后的风扇.jpg', size: '1.8MB' },
  ],
}
</script>

<template>
  <CgxSpace direction="vertical" :size="16">
    <CgxJsonViewer :data="payload" :deep="2" root-name="response" show-toolbar copyable />

    <CgxJsonViewer
      :data="payload.meta"
      theme="dark"
      :max-height="220"
      highlight="author"
      bordered
      root-name="meta"
    />
  </CgxSpace>
</template>
