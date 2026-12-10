<!-- 字数限制 -->
<!-- 单行计数占在输入框右侧，多行计数沉到右下角；format-count 可以换成自己的文案。 -->
<script setup lang="ts">
import { ref } from 'vue'

const title = ref('惜字如金。')
const note = ref('')
const brief = ref('')
const capped = ref('')

/** 超过 99 字折成 99+，输入框不会因为数字变长而抖动 */
const fold99 = (count: number) => (count > 99 ? '99+' : String(count))

/** 换成中文单位 */
const asChars = (count: number) => `${count} 字`
</script>

<template>
  <CgxSpace direction="vertical" :size="12" style="width: 100%; max-width: 360px">
    <CgxInput
      v-model="title"
      :maxlength="30"
      show-count
      clearable
      placeholder="单行：计数在右侧"
    />
    <CgxInput
      v-model="note"
      type="textarea"
      :rows="2"
      :maxlength="30"
      show-count
      placeholder="多行：计数在右下角"
    />
    <CgxInput v-model="brief" show-count :format-count="asChars" placeholder="自定义文案" />
    <CgxInput
      v-model="capped"
      show-count
      :format-count="fold99"
      placeholder="超过 99 字显示 99+"
    />
  </CgxSpace>
</template>
