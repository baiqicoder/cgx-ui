<!-- 五个级别 -->
<!-- level 决定字号与标签（h1-h5），mark 在左侧加一条装饰竖条。 -->
<template>
  <div style="display: flex; flex-direction: column; gap: 10px">
    <CgxTitle :level="1" mark>一级标题</CgxTitle>
    <CgxTitle :level="2">二级标题</CgxTitle>
    <CgxTitle :level="3">三级标题</CgxTitle>
    <CgxTitle :level="4">四级标题</CgxTitle>
    <CgxTitle :level="5">五级标题</CgxTitle>
  </div>
</template>
