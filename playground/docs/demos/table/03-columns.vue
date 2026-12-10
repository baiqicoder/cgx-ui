<!-- 列设置与列宽缓存 -->
<!-- column-settings 打开右上角「列设置」：勾选显隐、拖动排序、切换冻结；resizable 拖列宽，persist-key 把这三样连同列宽一起记在浏览器里。 -->
<script setup lang="ts">
import { ref } from 'vue'
import type { TableColumn, TableColumnState } from '@/index'

const columns: TableColumn[] = [
  { key: 'title', title: '照片', minWidth: 180, fixed: 'left', hideable: false },
  { key: 'year', title: '年份', width: 96, sortable: true },
  { key: 'place', title: '地点', width: 130 },
  { key: 'film', title: '胶卷', width: 120 },
  { key: 'note', title: '备注', minWidth: 200, ellipsis: true },
  { key: 'state', title: '状态', width: 104, fixed: 'right' },
]

const data = [
  { id: 1, title: '外婆家的院子', year: '1998', place: '苏州', film: 'Kodak 200', note: '门框上还留着我量身高的刻痕', state: '已扫描' },
  { id: 2, title: '雨后的巷口', year: '2001', place: '杭州', film: 'Fuji C200', note: '石板缝里长了青苔', state: '待修' },
  { id: 3, title: '海边的那天', year: '2003', place: '青岛', film: 'Kodak 400', note: '风大，她的头发全吹到脸上', state: '已扫描' },
  { id: 4, title: '灶房门口', year: '2007', place: '杉树坳', film: '手机', note: '锅盖掀开一半，热气糊了镜头', state: '待修' },
  { id: 5, title: '坳口的老杉树', year: '2012', place: '杉树坳', film: 'Canon AE-1', note: '三个人才抱得过来', state: '已扫描' },
  { id: 6, title: '冬天的屋顶', year: '2019', place: '杉树坳', film: '手机', note: '雪压着瓦，她说雨鞋里垫了草', state: '已扫描' },
]

const lastChange = ref<TableColumnState | null>(null)
</script>

<template>
  <div>
    <CgxTable
      row-key="id"
      :columns="columns"
      :data="data"
      :height="320"
      resizable
      column-settings
      persist-key="cgx-demo-table-columns"
      bordered
      @column-change="lastChange = $event"
    />

    <p style="margin: 10px 0 0; font-size: 12px; line-height: 1.7; opacity: 0.6">
      拖表头右边缘改列宽；点右上角「列设置」改显隐 / 顺序 / 冻结（冻结会把列挪到最左 / 最右，冻结列必须连着）。
      这些都会写进 <code>persist-key</code> 对应的 localStorage，刷新页面还在；
      面板里的「重置」可以清掉。当前隐藏
      <strong>{{ lastChange?.hidden.length ?? 0 }}</strong> 列，自定义宽度
      <strong>{{ Object.keys(lastChange?.width ?? {}).length }}</strong> 列。
    </p>
  </div>
</template>
