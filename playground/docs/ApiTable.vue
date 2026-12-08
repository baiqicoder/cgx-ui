<script setup lang="ts">
import type { ApiCol, ApiRow } from './types'

defineProps<{
  title: string
  cols: ApiCol[]
  rows: ApiRow[]
}>()
</script>

<template>
  <div v-if="rows.length" class="doc-section api-block">
    <h3>{{ title }}</h3>
    <div class="api-table-wrap">
      <table class="api-table">
        <thead>
          <tr>
            <th v-for="c in cols" :key="c.key">{{ c.label }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.name">
            <td v-for="c in cols" :key="c.key">
              <template v-if="c.key === 'name'">
                <span class="api-name">{{ row.name }}</span>
                <span v-if="row.required" class="api-tag">必填</span>
              </template>
              <span v-else-if="c.key === 'type'" class="api-type">{{ row.type || '—' }}</span>
              <span v-else-if="c.key === 'def'" class="api-default">{{ row.def || '—' }}</span>
              <span v-else class="api-desc">{{ row.desc || '—' }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.api-block {
  margin-top: 22px;
}

.api-block > h3 {
  margin-top: 0;
}
</style>
