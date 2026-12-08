<!-- 固钉 -->
<!-- 滚动到 offset-top 以内时元素吸顶；向下滚动本页即可看到效果。 -->
<template>
  <div>
    <CgxAffix :offset-top="12">
      <CgxCard shadow="always" style="width: 320px">
        <div style="font-size: 13px">我是固钉：往下滚动页面，我会停在顶部 12px 处。</div>
      </CgxCard>
    </CgxAffix>

    <div style="height: 600px" />
  </div>
</template>
