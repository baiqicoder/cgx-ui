<!-- 抽屉 -->
<!-- placement 四向；footer 打开底部按钮区。 -->
<script setup lang="ts">
import { ref } from 'vue'

const open = ref(false)
const side = ref<'right' | 'left' | 'top' | 'bottom'>('right')
</script>

<template>
  <CgxSpace :size="10" wrap>
    <CgxButton
      v-for="p in (['right', 'left', 'top', 'bottom'] as const)"
      :key="p"
      @click="side = p; open = true"
    >
      从{{ p }}滑出
    </CgxButton>

    <CgxDrawer v-model="open" :placement="side" title="照片详情" footer>
      <p style="margin: 0 0 10px">这里放照片的详细信息、EXIF、备注等等。</p>
      <CgxDescriptions :column="1" size="sm">
        <CgxDescriptionsItem label="相机">Olympus mju-II</CgxDescriptionsItem>
        <CgxDescriptionsItem label="胶片">Kodak Gold 200</CgxDescriptionsItem>
      </CgxDescriptions>
      <template #footer>
        <CgxSpace :size="8">
          <CgxButton size="sm" type="primary" @click="open = false">好的</CgxButton>
          <CgxButton size="sm" @click="open = false">关闭</CgxButton>
        </CgxSpace>
      </template>
    </CgxDrawer>
  </CgxSpace>
</template>
