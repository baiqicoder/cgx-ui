<script setup lang="ts">
import { ref } from 'vue'
import {
  CgxAffix,
  CgxAlert,
  CgxBreadcrumb,
  CgxBreadcrumbItem,
  CgxButton,
  CgxCard,
  CgxDescriptions,
  CgxDescriptionsItem,
  CgxForm,
  CgxFormItem,
  CgxInput,
  CgxInputNumber,
  CgxPopconfirm,
  CgxPopover,
  CgxRate,
  CgxResult,
  CgxSegmented,
  CgxSelect,
  CgxSlider,
  CgxStatistic,
  CgxStep,
  CgxSteps,
  CgxTable,
  CgxWatermark,
  type SliderValue,
} from '../src/index'

const seg = ref('a')
const num = ref<number | null>(3)
const single = ref<SliderValue>(40)
const range = ref<SliderValue>([20, 80])
const rate = ref(3.5)
const step = ref(1)
const form = ref({ name: '', city: '' })

const columns = [
  { key: 'name', title: '名字', sortable: true },
  { key: 'year', title: '年份', width: 100 },
]
const data = Array.from({ length: 200 }, (_, i) => ({ name: `照片 ${i}`, year: 1990 + (i % 30) }))
</script>

<template>
  <div class="smoke">
    <CgxAlert type="success" title="标题" description="描述" closable />
    <CgxAlert type="danger" effect="soft" description="只有描述" />
    <CgxResult status="404" title="找不到" subtitle="副标题" />
    <CgxStatistic title="统计" :value="1234" separator suffix="张" />
    <CgxSegmented
      v-model="seg"
      :options="[
        { label: '甲', value: 'a' },
        { label: '乙', value: 'b' },
      ]"
      block
    />
    <CgxSteps :active="step" clickable>
      <CgxStep title="第一步" description="描述一" />
      <CgxStep title="第二步" description="描述二" />
      <CgxStep title="第三步" />
    </CgxSteps>
    <CgxBreadcrumb>
      <CgxBreadcrumbItem href="#">一级</CgxBreadcrumbItem>
      <CgxBreadcrumbItem>二级</CgxBreadcrumbItem>
    </CgxBreadcrumb>
    <CgxDescriptions title="详情" :column="2" bordered>
      <CgxDescriptionsItem label="甲">一</CgxDescriptionsItem>
      <CgxDescriptionsItem label="乙" :span="2">二</CgxDescriptionsItem>
    </CgxDescriptions>
    <CgxInputNumber v-model="num" :min="1" :max="99" suffix="张" />
    <CgxSlider v-model="single" :marks="{ 0: '低', 50: '中', 100: '高' }" />
    <CgxSlider v-model="range" range show-stops />
    <CgxRate v-model="rate" allow-half show-text />
    <CgxPopover title="气泡标题" content="气泡内容" placement="bottom">
      <CgxButton>触发</CgxButton>
    </CgxPopover>
    <CgxPopconfirm title="确认？" description="说明" @confirm="() => {}">
      <template #reference>
        <CgxButton>删除</CgxButton>
      </template>
    </CgxPopconfirm>
    <CgxWatermark content="水印">
      <CgxCard title="卡片">内容</CgxCard>
    </CgxWatermark>
    <CgxAffix :offset-top="0">
      <CgxButton>固钉</CgxButton>
    </CgxAffix>
    <CgxForm :model="form">
      <CgxFormItem label="名字" prop="name">
        <CgxInput v-model="form.name" />
      </CgxFormItem>
      <CgxFormItem label="城市" prop="city">
        <CgxSelect
          v-model="form.city"
          :options="[
            { label: '杭州', value: 'hz' },
            { label: '成都', value: 'cd' },
          ]"
        />
      </CgxFormItem>
    </CgxForm>
    <CgxTable :columns="columns" :data="data" :height="300" row-key="name" stripe />
  </div>
</template>
