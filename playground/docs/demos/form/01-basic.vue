<!-- 表单校验 -->
<!-- rules 挂在 Form 上按 prop 匹配；submit 前调用 validate()，失败会滚动到第一个错误。 -->
<script setup lang="ts">
import { reactive, ref } from 'vue'
import { message, type FormRule } from '@/index'

const formRef = ref<{
  validate: () => Promise<void>
  clearValidate: () => void
} | null>(null)

const model = reactive({ name: '', email: '', theme: 'album' })

const rules: Record<string, FormRule | FormRule[]> = {
  name: [{ required: true, message: '写个名字吧' }, { max: 12, message: '别超过 12 个字' }],
  email: [
    { required: true, message: '邮箱不能为空' },
    { type: 'email', message: '邮箱格式好像不对' },
  ],
}

async function submit() {
  try {
    await formRef.value?.validate()
    message.success('校验通过')
  } catch {
    message.warning('还有没填好的地方')
  }
}
</script>

<template>
  <CgxForm ref="formRef" :model="model" :rules="rules" label-width="76px" style="max-width: 420px">
    <CgxFormItem label="昵称" prop="name">
      <CgxInput v-model="model.name" placeholder="你的名字" />
    </CgxFormItem>

    <CgxFormItem label="邮箱" prop="email">
      <CgxInput v-model="model.email" placeholder="you@example.com" />
    </CgxFormItem>

    <CgxFormItem label="主题">
      <CgxRadioGroup v-model="model.theme">
        <CgxRadio value="album">旧相册</CgxRadio>
        <CgxRadio value="dusk">暮色</CgxRadio>
        <CgxRadio value="lamp">夜灯</CgxRadio>
      </CgxRadioGroup>
    </CgxFormItem>

    <CgxFormItem>
      <CgxSpace :size="10">
        <CgxButton type="primary" @click="submit">提交</CgxButton>
        <CgxButton @click="formRef?.clearValidate?.()">清空校验</CgxButton>
      </CgxSpace>
    </CgxFormItem>
  </CgxForm>
</template>
