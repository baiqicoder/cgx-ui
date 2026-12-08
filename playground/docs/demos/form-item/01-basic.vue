<!-- 表单项 -->
<!-- prop 对应 model 字段（支持 a.b.c）；rules 可写在这里，也能用 required / help 快速标注。 -->
<script setup lang="ts">
import { reactive } from 'vue'

const model = reactive({ name: '', age: '', note: '' })
</script>

<template>
  <CgxForm :model="model" label-width="72px" style="max-width: 420px">
    <CgxFormItem label="昵称" prop="name" :rules="{ required: true, message: '写个名字吧' }">
      <CgxInput v-model="model.name" placeholder="必填" />
    </CgxFormItem>

    <CgxFormItem label="年龄" prop="age" help="填错了也没关系，只是一个示例">
      <CgxInput v-model="model.age" placeholder="带帮助文字" />
    </CgxFormItem>

    <CgxFormItem label="备注" required :label-width="60">
      <CgxInput v-model="model.note" placeholder="单独覆盖 label 宽度 + 强制必填星号" />
    </CgxFormItem>

    <CgxFormItem label="只读" prop="age" :show-message="false">
      <CgxInput :model-value="'不显示校验提示'" readonly />
    </CgxFormItem>
  </CgxForm>
</template>
