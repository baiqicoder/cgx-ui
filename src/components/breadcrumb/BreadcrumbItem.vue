<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { BREADCRUMB_KEY, nextCrumbUid } from './context'

defineOptions({ name: 'CgxBreadcrumbItem' })

const props = withDefaults(
  defineProps<{
    /** 链接地址 */
    href?: string
    /** router-link 的 to */
    to?: string | Record<string, unknown>
    /** 是否替换历史记录（配合 router） */
    replace?: boolean
    /** 内置图标名 */
    icon?: string
    /** 禁用当前项点击 */
    disabled?: boolean
  }>(),
  {},
)

const emit = defineEmits<{ (e: 'click', event: MouseEvent): void }>()

const { b, e, is, join } = useNamespace('breadcrumb-item')
const crumb = inject(BREADCRUMB_KEY, null)

const uid = nextCrumbUid()
const mounted = ref(false)

onMounted(() => {
  crumb?.register(uid)
  mounted.value = true
})
onBeforeUnmount(() => crumb?.unregister(uid))

const isLast = computed(() => (mounted.value ? (crumb?.isLast(uid) ?? false) : false))
const separator = computed(() => crumb?.separator.value ?? '/')

const classes = computed(() =>
  join(b(), is('last', isLast.value), is('link', !!(props.href || props.to)), is('disabled', props.disabled)),
)

const onClick = (event: MouseEvent) => {
  if (props.disabled) {
    event.preventDefault()
    return
  }
  emit('click', event)
}
</script>

<template>
  <li :class="classes">
    <a
      v-if="href"
      :class="e('inner')"
      :href="href"
      :aria-current="isLast ? 'page' : undefined"
      @click="onClick"
    >
      <slot />
    </a>
    <span
      v-else
      :class="e('inner')"
      :aria-current="isLast ? 'page' : undefined"
      @click="onClick"
    >
      <slot />
    </span>
    <span v-if="!isLast" :class="e('separator')" aria-hidden="true">{{ separator }}</span>
  </li>
</template>

<style>
.cgx-breadcrumb-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.cgx-breadcrumb-item__inner {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--cgx-color-text-3);
  text-decoration: none;
  border-radius: var(--cgx-radius-sm);
  transition: color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-breadcrumb-item.cgx-is-link .cgx-breadcrumb-item__inner {
  color: var(--cgx-color-text-2);
  cursor: pointer;
}

.cgx-breadcrumb-item.cgx-is-link .cgx-breadcrumb-item__inner:hover {
  color: var(--cgx-color-primary);
}

.cgx-breadcrumb-item.cgx-is-last .cgx-breadcrumb-item__inner {
  color: var(--cgx-color-text);
  font-weight: 500;
  cursor: default;
}

.cgx-breadcrumb-item.cgx-is-disabled .cgx-breadcrumb-item__inner {
  opacity: 0.5;
  cursor: not-allowed;
}

.cgx-breadcrumb-item__inner:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px var(--cgx-color-primary-soft);
}

.cgx-breadcrumb-item__separator {
  color: var(--cgx-color-text-3);
  opacity: 0.6;
  user-select: none;
}
</style>
