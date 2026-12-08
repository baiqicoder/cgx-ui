<!-- 描述列表 -->
<!-- column 控制每行几项，bordered 加边框，direction 切换标签位置。 -->
<template>
  <CgxSpace direction="vertical" :size="18" style="width: 100%">
    <CgxDescriptions title="照片信息" :column="3">
      <CgxDescriptionsItem label="拍摄时间">1998 年 7 月</CgxDescriptionsItem>
      <CgxDescriptionsItem label="地点">苏州 · 外婆家</CgxDescriptionsItem>
      <CgxDescriptionsItem label="相机">Olympus mju-II</CgxDescriptionsItem>
      <CgxDescriptionsItem label="胶片">Kodak Gold 200</CgxDescriptionsItem>
      <CgxDescriptionsItem label="备注" :span="2">底片边缘有轻微划痕</CgxDescriptionsItem>
    </CgxDescriptions>

    <CgxDescriptions :column="2" bordered size="sm">
      <CgxDescriptionsItem label="状态">已扫描</CgxDescriptionsItem>
      <CgxDescriptionsItem label="分辨率">600dpi</CgxDescriptionsItem>
      <CgxDescriptionsItem label="备份">两份</CgxDescriptionsItem>
      <CgxDescriptionsItem label="归档时间">2024-05-01</CgxDescriptionsItem>
    </CgxDescriptions>
  </CgxSpace>
</template>
