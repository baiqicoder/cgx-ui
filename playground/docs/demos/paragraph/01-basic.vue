<!-- 基础段落 -->
<!-- indent 首行缩进两字，lineHeight 调行高倍率，ellipsis 折叠多行。 -->
<template>
  <div style="max-width: 520px">
    <CgxParagraph indent>
      底片放在抽屉最里面，边角已经卷了起来。照片里的人笑得很轻，像是怕吵醒午后的蝉。
      那年夏天很热，风扇转得很慢，时间也过得很慢。
    </CgxParagraph>

    <CgxParagraph :line-height="2" type="secondary">
      第二段用更大的行高，颜色也更淡一些，适合放补充说明。
    </CgxParagraph>

    <CgxParagraph :ellipsis="2">
      这段会被折叠成两行：底片放在抽屉最里面，边角已经卷了起来。照片里的人笑得很轻，像是怕吵醒午后的蝉。
      那年夏天很热，风扇转得很慢，时间也过得很慢。后来相册被翻了很多次，纸页都软了。
    </CgxParagraph>
  </div>
</template>
