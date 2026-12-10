<!-- 卡片模式 -->
<!-- card-mode 把每条数据渲染成一张卡片；card-mode="auto" 在容器变窄时自动切过去，卡片字段来自 columns（cardTitle 定标题、cardBody 占满一行、cardVisible=false 不显示），也可以用 #card 插槽整张自己画。 -->
<script setup lang="ts">
import type { TableColumn } from '@/index'

const columns: TableColumn[] = [
  { key: 'title', title: '照片', cardTitle: true },
  { key: 'year', title: '年份', width: 96, sortable: true },
  { key: 'place', title: '地点', width: 130 },
  { key: 'note', title: '备注', cardBody: true },
  { key: 'owner', title: '谁收着', cardVisible: false },
]

const data = [
  { id: 1, title: '外婆家的院子', year: '1998', place: '苏州', note: '门框上还留着我量身高的刻痕', owner: '大女儿' },
  { id: 2, title: '雨后的巷口', year: '2001', place: '杭州', note: '石板缝里长了青苔', owner: '郑念' },
  { id: 3, title: '海边的那天', year: '2003', place: '青岛', note: '风大，她的头发全吹到脸上', owner: '小女儿' },
  { id: 4, title: '灶房门口', year: '2007', place: '杉树坳', note: '锅盖掀开一半，热气糊了镜头', owner: '郑波' },
]
</script>

<template>
  <CgxSpace :size="20" wrap align="start">
    <div style="width: 340px">
      <p style="margin: 0 0 8px; font-size: 12px; opacity: 0.6">
        card-mode="auto"：容器窄到 640px 以下自动变卡片
      </p>
      <CgxTable
        row-key="id"
        :columns="columns"
        :data="data"
        card-mode="auto"
        bordered
        selectable
      />
    </div>

    <div style="width: 340px">
      <p style="margin: 0 0 8px; font-size: 12px; opacity: 0.6">
        #card 插槽：整张卡片自己排版
      </p>
      <CgxTable row-key="id" :columns="columns" :data="data" card-mode bordered>
        <template #card="{ row }">
          <div style="display: flex; gap: 10px; align-items: flex-start">
            <CgxAvatar size="md">
              <template #fallback>{{ String(row.year).slice(2) }}</template>
            </CgxAvatar>
            <div style="min-width: 0">
              <div style="font-weight: 600">{{ row.title }}</div>
              <div style="margin-top: 2px; font-size: 12px; opacity: 0.6">
                {{ row.place }} · {{ row.year }}
              </div>
              <p style="margin: 6px 0 0; font-size: 13px; line-height: 1.7">
                {{ row.note }}
              </p>
            </div>
          </div>
        </template>
      </CgxTable>
    </div>
  </CgxSpace>
</template>
