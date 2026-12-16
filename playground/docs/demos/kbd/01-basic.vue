<!-- 基础键帽 -->
<!-- 单个按键用默认插槽，组合键传 keys 数组，自动用 + 连接。 -->
<template>
  <div style="display: flex; flex-direction: column; gap: 14px">
    <div style="display: flex; align-items: center; gap: 8px">
      <CgxKbd>Esc</CgxKbd>
      <CgxKbd>Enter</CgxKbd>
      <CgxKbd>⌘</CgxKbd>
    </div>

    <div style="display: flex; align-items: center; gap: 12px">
      <CgxKbd :keys="['Ctrl', 'Shift', 'K']" />
      <CgxKbd :keys="['⌘', 'K']" />
      <CgxKbd :keys="['Ctrl', 'S']" separator=" / " />
    </div>

    <div style="display: flex; align-items: center; gap: 10px">
      <CgxKbd size="sm">sm</CgxKbd>
      <CgxKbd size="md">md</CgxKbd>
      <CgxKbd size="lg">lg</CgxKbd>
    </div>

    <div style="display: flex; align-items: center; gap: 6px; font-size: 13px">
      按 <CgxKbd wide>Space</CgxKbd> 暂停，按 <CgxKbd :keys="['Ctrl', 'S']" /> 保存
    </div>
  </div>
</template>
