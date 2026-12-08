<!-- 条形码 -->
<!-- format 支持 CODE128 / CODE39 / EAN13 / EAN8 / UPCA / ITF14；商品码会自动补校验位。 -->
<template>
  <CgxSpace direction="vertical" :size="18">
    <CgxSpace :size="24" wrap align="end">
      <CgxBarcode value="CGX-UI-2024" format="CODE128" :height="64" show-text />
      <CgxBarcode value="690123456789" format="EAN13" :height="64" show-text />
      <CgxBarcode value="12345678901" format="UPCA" :height="64" show-text />
    </CgxSpace>

    <CgxSpace :size="24" wrap align="end">
      <CgxBarcode value="CGX123" format="CODE39" :width="2" :height="48" />
      <CgxBarcode value="1234567890" format="ITF14" :width="2" :height="48" show-text />
      <CgxBarcode value="1234567" format="EAN8" :width="2" :height="48" show-text />
    </CgxSpace>
  </CgxSpace>
</template>
