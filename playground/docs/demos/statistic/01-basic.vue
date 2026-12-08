<!-- 统计数值 -->
<!-- count-up 让数字滚动起来，precision 控制小数，prefix/suffix 加单位。 -->
<template>
  <CgxSpace :size="36" wrap>
    <CgxStatistic title="照片总数" :value="12846" separator />
    <CgxStatistic title="容量" :value="72.7" :precision="1" suffix="MB" />
    <CgxStatistic title="好评率" :value="98.6" :precision="1" suffix="%" color="var(--cgx-color-success)" />
    <CgxStatistic title="平均分" :value="4.8" :precision="1" size="lg" />
  </CgxSpace>
</template>
