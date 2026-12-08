<!-- 基础评论 -->
<!-- 默认插槽里再放一个 CgxComment 就是楼中楼，depth 控制缩进与左边线。 -->
<template>
  <div style="max-width: 520px">
    <CgxComment
      author="林小满"
      datetime="3 天前"
      highlighted
      content="底片放在抽屉最里面，边角已经卷了起来。照片里的人笑得很轻，像是怕吵醒午后的蝉。"
    >
      <template #actions>
        <CgxSpace :size="12">
          <CgxButton size="sm" type="text">回复</CgxButton>
          <CgxButton size="sm" type="text">点赞</CgxButton>
        </CgxSpace>
      </template>

      <CgxComment author="周野" datetime="2 天前" :depth="1" size="sm">
        那年夏天很热，风扇转得很慢，时间也过得很慢。
      </CgxComment>

      <CgxComment author="陈迟" datetime="1 天前" :depth="1" size="sm" bordered>
        后来相册被翻了很多次，纸页都软了。
      </CgxComment>
    </CgxComment>

    <CgxComment author="孙可" datetime="刚刚" content="我也想看那张照片。" bordered />
  </div>
</template>
