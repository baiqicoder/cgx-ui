<!-- 三种风格 -->
<!-- effect 控制视觉：light 实底、soft 柔和、outline 描边；banner 贴边无圆角。 -->
<template>
  <CgxSpace direction="vertical" :size="12" style="width: 100%">
    <CgxAlert type="success" title="保存成功" description="照片已经收进「旧相册」。" />
    <CgxAlert type="info" title="提示" description="这批底片还没有扫描。" effect="soft" />
    <CgxAlert type="warning" title="注意" description="色彩已经有些偏了。" effect="outline" />
    <CgxAlert type="danger" title="删除失败" description="文件正在被占用，请稍后再试。" closable />
    <CgxAlert type="info" banner title="这是一条通栏通知" />
  </CgxSpace>
</template>
