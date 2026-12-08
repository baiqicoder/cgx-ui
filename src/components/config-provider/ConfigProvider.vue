<script setup lang="ts">
import { useNamespace } from '../../composables/use-namespace'
import { provideGlobalConfig, type ComponentSize } from './context'
import type { CgxLocale } from './locales'

defineOptions({ name: 'CgxConfigProvider' })

const props = withDefaults(
  defineProps<{
    /** 全局组件尺寸：组件自己传了 size 时以组件为准 */
    size?: ComponentSize
    /** 全局禁用（表单类组件、Button 等生效） */
    disabled?: boolean
    /** 文案包，可只覆盖部分字段 */
    locale?: Partial<CgxLocale>
    /** 弹层起始 z-index */
    zIndex?: number
    /** 根元素标签；传 'template' 不额外包一层 DOM */
    tag?: string
  }>(),
  { tag: 'div' },
)

const { b } = useNamespace('config-provider')

provideGlobalConfig(() => ({
  size: props.size,
  disabled: props.disabled,
  locale: props.locale,
  zIndex: props.zIndex,
}))
</script>

<template>
  <component :is="tag" v-if="tag !== 'template'" :class="b()">
    <slot />
  </component>
  <slot v-else />
</template>

<style>
.cgx-config-provider {
  display: contents;
}
</style>
