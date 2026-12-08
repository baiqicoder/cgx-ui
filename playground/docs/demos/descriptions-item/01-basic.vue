<!-- 描述项 -->
<!-- span 让这一项占多列，label-width 单独调整标签列宽，#label 插槽可放自定义标签。 -->
<template>
  <CgxSpace direction="vertical" :size="18" style="width: 100%">
    <CgxDescriptions :column="3" bordered>
      <CgxDescriptionsItem label="拍摄时间">1998 年 7 月</CgxDescriptionsItem>
      <CgxDescriptionsItem label="地点">苏州 · 外婆家</CgxDescriptionsItem>
      <CgxDescriptionsItem label="相机">Olympus mju-II</CgxDescriptionsItem>
      <CgxDescriptionsItem label="备注" :span="2">底片边缘有轻微划痕</CgxDescriptionsItem>
      <CgxDescriptionsItem label="状态">已扫描</CgxDescriptionsItem>
    </CgxDescriptions>

    <CgxDescriptions :column="2">
      <CgxDescriptionsItem :label-width="110" label="很长的标签名">
        <template #label>自定义标签 <CgxTag size="sm" plain>新</CgxTag></template>
        标签列宽 110px
      </CgxDescriptionsItem>
      <CgxDescriptionsItem label="普通项">普通内容</CgxDescriptionsItem>
    </CgxDescriptions>
  </CgxSpace>
</template>
