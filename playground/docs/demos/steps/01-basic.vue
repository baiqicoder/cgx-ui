<!-- 步骤条 -->
<!-- active 是当前步；clickable 允许点击切换，配合 @change 用。 -->
<script setup lang="ts">
import { ref } from 'vue'

const active = ref(1)
</script>

<template>
  <CgxSpace direction="vertical" :size="22" style="width: 100%">
    <CgxSteps :active="active" clickable @change="active = $event">
      <CgxStep title="整理底片" description="按年份分好" />
      <CgxStep title="扫描" description="600dpi" />
      <CgxStep title="修色" description="还原当时的颜色" />
      <CgxStep title="归档" description="备份两份" />
    </CgxSteps>

    <CgxSteps :active="2" simple>
      <CgxStep title="整理底片" />
      <CgxStep title="扫描" />
      <CgxStep title="修色" />
      <CgxStep title="归档" />
    </CgxSteps>

    <CgxSteps :active="1" direction="vertical" style="max-width: 260px">
      <CgxStep title="整理底片" description="按年份分好" />
      <CgxStep title="扫描" description="600dpi" />
      <CgxStep title="归档" />
    </CgxSteps>
  </CgxSpace>
</template>
