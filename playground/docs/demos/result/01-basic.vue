<!-- 结果页 -->
<!-- status 内置 success / error / warning / info / 404 / 403 / 500。 -->
<template>
  <CgxSpace direction="vertical" :size="20" style="width: 100%">
    <CgxCard>
      <CgxResult status="success" title="保存成功" subtitle="照片已经放进「旧相册」。">
        <template #default>
          <CgxButton type="primary" size="sm">回到相册</CgxButton>
        </template>
      </CgxResult>
    </CgxCard>
    <CgxCard>
      <CgxResult status="404" title="页面不见了" subtitle="可能是搬家的时候弄丢的。" compact />
    </CgxCard>
  </CgxSpace>
</template>
