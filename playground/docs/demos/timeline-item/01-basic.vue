<!-- 时间线节点 -->
<!-- time 显示时间，color 换颜色，hollow 空心，icon 换成内置图标，hide-line 断开连线。 -->
<template>
  <CgxTimeline>
    <CgxTimelineItem time="1998" color="primary">拍下第一张照片</CgxTimelineItem>
    <CgxTimelineItem time="2001" color="success" icon="check">底片装了两箱</CgxTimelineItem>
    <CgxTimelineItem time="2003" color="warning" hollow>相机摔了一次</CgxTimelineItem>
    <CgxTimelineItem time="2024" color="#8a6db1" :size="14">扫进了硬盘</CgxTimelineItem>
    <CgxTimelineItem time="现在" hide-line>
      这一段没有连接线
      <template #dot>
        <span style="width: 8px; height: 8px; border-radius: 50%; background: var(--cgx-color-danger)" />
      </template>
    </CgxTimelineItem>
  </CgxTimeline>
</template>
