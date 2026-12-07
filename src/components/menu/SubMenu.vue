<script setup lang="ts">
import { computed, inject, provide, ref, type ComputedRef } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import CgxIcon from '../icon/Icon.vue'
import { MENU_CONTEXT_KEY, type MenuMode } from './context'

defineOptions({ name: 'CgxSubMenu' })

const props = withDefaults(
  defineProps<{
    /** 唯一 key */
    name: string
    title?: string
    icon?: string
    disabled?: boolean
    /** 弹层方向（横向菜单或折叠时使用） */
    placement?: 'right' | 'bottom'
  }>(),
  { placement: 'right' },
)

const { b, e, is, join } = useNamespace('sub-menu')
const parent = inject(MENU_CONTEXT_KEY, null)

const level = computed(() => (parent?.level.value ?? 0) + 1)
const open = computed(() => parent?.isOpen(props.name) ?? false)

/** 子菜单是「弹层」模式：横向根级 / 折叠态 / 三级以上 */
const isPopup = computed(() => {
  if (!parent) return false
  if (parent.mode.value === 'horizontal') return true
  return parent.collapsed.value || level.value >= 2
})

const collapsed = computed(() => !!parent?.collapsed.value && parent?.mode.value === 'vertical')

/** 子级共享同一份上下文，但层级 +1；没有父级时给安全的兑底值 */
const fallbackActive = ref('')
const fallbackOpen = ref<string[]>([])
const fallbackMode: ComputedRef<MenuMode> = computed(() => 'vertical')
const fallbackFalse = computed(() => false)

provide(MENU_CONTEXT_KEY, {
  mode: parent?.mode ?? fallbackMode,
  active: parent?.active ?? fallbackActive,
  openKeys: parent?.openKeys ?? fallbackOpen,
  collapsed: parent?.collapsed ?? fallbackFalse,
  accordion: parent?.accordion ?? fallbackFalse,
  level,
  select: (k: string) => parent?.select(k),
  toggleOpen: (k: string) => parent?.toggleOpen(k),
  isOpen: (k: string) => parent?.isOpen(k) ?? false,
})

const onClick = () => {
  if (props.disabled) return
  parent?.toggleOpen(props.name)
}

const classes = computed(() =>
  join(
    b(),
    is('open', open.value),
    is('disabled', props.disabled),
    is('popup', isPopup.value),
    is('collapsed', collapsed.value),
  ),
)
</script>

<template>
  <div :class="classes">
    <button
      type="button"
      :class="e('title')"
      :disabled="disabled"
      :aria-expanded="open"
      role="menuitem"
      aria-haspopup="true"
      @click="onClick"
    >
      <CgxIcon v-if="icon" :name="icon" :size="16" :class="e('icon')" />
      <span v-if="title || $slots.title" :class="e('label')">
        <slot name="title">{{ title }}</slot>
      </span>
      <CgxIcon
        :class="e('arrow')"
        :name="isPopup ? 'chevron-right' : 'chevron-down'"
        :size="12"
        :stroke-width="2"
      />
    </button>

    <transition :name="isPopup ? 'cgx-zoom' : 'cgx-fade'">
      <div v-show="open" :class="e('children')" role="menu">
        <slot />
      </div>
    </transition>
  </div>
</template>

<style>
.cgx-sub-menu {
  position: relative;
  width: 100%;
}

.cgx-menu--horizontal .cgx-sub-menu {
  width: auto;
}

.cgx-sub-menu__title {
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
  background: transparent;
  border: 0;
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-sub-menu__title:hover:not(:disabled) {
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface-hover);
}

.cgx-sub-menu.cgx-is-open > .cgx-sub-menu__title {
  color: var(--cgx-color-text);
}

.cgx-sub-menu__title:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.cgx-sub-menu__icon {
  flex: none;
  opacity: 0.82;
}

.cgx-sub-menu__label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cgx-sub-menu__arrow {
  flex: none;
  color: var(--cgx-color-text-3);
  transition: transform var(--cgx-duration) var(--cgx-ease-out);
}

.cgx-sub-menu.cgx-is-open > .cgx-sub-menu__title > .cgx-sub-menu__arrow {
  transform: rotate(180deg);
}

.cgx-sub-menu.cgx-is-popup > .cgx-sub-menu__title > .cgx-sub-menu__arrow {
  transform: none;
}

/* 内嵌子级：左侧一条细线 */
.cgx-sub-menu__children {
  padding-left: 10px;
  margin-left: 14px;
  border-left: 1px solid var(--cgx-color-border);
  overflow: hidden;
}

.cgx-menu--horizontal .cgx-sub-menu__children {
  padding: 5px;
  margin: 4px 0 0;
  border-left: 0;
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  box-shadow: var(--cgx-shadow-lg);
}

/* 弹层模式：绝对定位浮出 */
.cgx-sub-menu.cgx-is-popup > .cgx-sub-menu__children {
  position: absolute;
  z-index: var(--cgx-z-dropdown);
  top: 0;
  left: calc(100% + 6px);
  min-width: 180px;
  padding: 5px;
  margin: 0;
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  box-shadow: var(--cgx-shadow-lg);
}

.cgx-menu--horizontal .cgx-sub-menu.cgx-is-popup > .cgx-sub-menu__children {
  top: calc(100% + 6px);
  left: 0;
}

/* 折叠态：标题只留图标 */
.cgx-sub-menu.cgx-is-collapsed > .cgx-sub-menu__title {
  justify-content: center;
  padding: 0;
}

.cgx-sub-menu.cgx-is-collapsed > .cgx-sub-menu__title > .cgx-sub-menu__label,
.cgx-sub-menu.cgx-is-collapsed > .cgx-sub-menu__title > .cgx-sub-menu__arrow {
  display: none;
}
</style>
