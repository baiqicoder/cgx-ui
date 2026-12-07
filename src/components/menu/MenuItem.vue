<script setup lang="ts">
import { computed, inject } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import CgxIcon from '../icon/Icon.vue'
import { MENU_CONTEXT_KEY } from './context'

defineOptions({ name: 'CgxMenuItem' })

const props = withDefaults(
  defineProps<{
    /** 唯一 key */
    name: string
    icon?: string
    disabled?: boolean
    /** 右侧徽标数字 */
    badge?: number | string
    href?: string
  }>(),
  {},
)

const emit = defineEmits<{ (e: 'click', key: string): void }>()

const { b, e, is, join } = useNamespace('menu-item')
const menu = inject(MENU_CONTEXT_KEY, null)

const active = computed(() => menu?.active.value === props.name)
const collapsed = computed(() => !!menu?.collapsed.value && menu?.mode.value === 'vertical')

const classes = computed(() =>
  join(b(), is('active', active.value), is('disabled', props.disabled), is('collapsed', collapsed.value)),
)

const onClick = (event: MouseEvent) => {
  if (props.disabled) {
    event.preventDefault()
    return
  }
  menu?.select(props.name)
  emit('click', props.name)
}
</script>

<template>
  <component
    :is="href ? 'a' : 'button'"
    :href="href"
    :type="href ? undefined : 'button'"
    :class="classes"
    :disabled="href ? undefined : disabled"
    :aria-current="active ? 'page' : undefined"
    :title="collapsed ? undefined : undefined"
    role="menuitem"
    @click="onClick"
  >
    <span :class="e('indicator')" aria-hidden="true" />
    <CgxIcon v-if="icon" :name="icon" :size="16" :class="e('icon')" />
    <span v-if="$slots.default" :class="e('label')"><slot /></span>
    <span v-if="badge !== undefined" :class="e('badge')">{{ badge }}</span>
  </component>
</template>

<style>
.cgx-menu-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  min-height: var(--cgx-menu-item-height);
  padding: 0 12px;
  margin: 0;
  font-family: inherit;
  font-size: inherit;
  color: var(--cgx-color-text-2);
  text-align: left;
  text-decoration: none;
  background: transparent;
  border: 0;
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-menu--horizontal .cgx-menu-item {
  width: auto;
}

.cgx-menu-item:hover:not(.cgx-is-disabled) {
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface-hover);
}

.cgx-menu-item.cgx-is-active {
  color: var(--cgx-color-primary);
  background: var(--cgx-color-primary-soft);
  font-weight: 600;
}

.cgx-menu-item.cgx-is-disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.cgx-menu-item:focus-visible {
  outline: none;
  box-shadow: inset 0 0 0 2px var(--cgx-color-primary-soft);
}

.cgx-menu-item__indicator {
  position: absolute;
  left: 0;
  top: 50%;
  width: 3px;
  height: 0;
  background: var(--cgx-color-primary);
  border-radius: 0 2px 2px 0;
  transform: translateY(-50%);
  transition: height var(--cgx-duration) var(--cgx-ease-out);
}

.cgx-menu-item.cgx-is-active .cgx-menu-item__indicator {
  height: 60%;
}

.cgx-menu--horizontal .cgx-menu-item__indicator {
  display: none;
}

.cgx-menu-item__icon {
  flex: none;
  color: currentColor;
  opacity: 0.82;
}

.cgx-menu-item__label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cgx-menu-item__badge {
  flex: none;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  font-family: var(--cgx-font-mono);
  font-size: 10px;
  line-height: 18px;
  color: var(--cgx-color-text-inverse);
  text-align: center;
  background: var(--cgx-color-danger);
  border-radius: var(--cgx-radius-full);
}

/* 折叠态：只留图标 */
.cgx-menu-item.cgx-is-collapsed {
  justify-content: center;
  padding: 0;
}

.cgx-menu-item.cgx-is-collapsed .cgx-menu-item__label,
.cgx-menu-item.cgx-is-collapsed .cgx-menu-item__badge {
  display: none;
}
</style>
