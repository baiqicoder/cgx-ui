<!-- 步骤项 -->
<!-- title / description 是主文案，status 覆盖自动状态，icon 把序号换成图标。 -->
<template>
  <CgxSpace direction="vertical" :size="22" style="width: 100%">
    <CgxSteps :active="2">
      <CgxStep title="整理底片" description="按年份分好" />
      <CgxStep title="扫描" description="600dpi" icon="camera" />
      <CgxStep title="修色" description="还原当时的颜色" status="error" />
      <CgxStep title="归档" description="备份两份" />
    </CgxSteps>

    <CgxSteps :active="1" direction="vertical" style="max-width: 260px">
      <CgxStep title="整理底片" description="按年份分好" status="finish" />
      <CgxStep title="扫描" description="600dpi" status="process" />
      <CgxStep title="归档" status="wait" />
    </CgxSteps>
  </CgxSpace>
</template>
