<script setup lang="ts">
import { computed, ref } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { useFloating, type Placement } from '../../composables/use-floating'
import { useClickOutside } from '../../composables/use-click-outside'
import { useEscapeKey } from '../../composables/use-overlay'
import { addUnit } from '../../utils'
import CgxIcon from '../icon/Icon.vue'
import type { DropdownItem } from './types'

defineOptions({ name: 'CgxDropdown', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    items?: DropdownItem[]
    /** 触发方式 */
    trigger?: 'click' | 'hover'
    placement?: Placement
    disabled?: boolean
    /** 菜单最小宽度 */
    minWidth?: number | string
    /** 选中后是否自动收起 */
    closeOnSelect?: boolean
    to?: string
  }>(),
  {
    items: () => [],
    trigger: 'click',
    placement: 'bottom-end',
    minWidth: 168,
    closeOnSelect: true,
    to: 'body',
  },
)

const emit = defineEmits<{
  (e: 'select', key: string, item: DropdownItem): void
  (e: 'visible-change', visible: boolean): void
}>()

const { b, e, is, join } = useNamespace('dropdown')
const { locale } = useLocale()

const triggerRef = ref<HTMLElement | null>(null)
const menuRef = ref<HTMLElement | null>(null)
const open = ref(false)

const setOpen = (next: boolean) => {
  if (props.disabled || open.value === next) return
  open.value = next
  emit('visible-change', next)
}

const toggle = () => setOpen(!open.value)

useClickOutside([triggerRef, menuRef], () => setOpen(false), () => open.value)
useEscapeKey(() => setOpen(false), () => open.value)

const floating = useFloating({
  reference: triggerRef,
  floating: menuRef,
  placement: computed(() => props.placement),
  visible: () => open.value,
  offset: 6,
})

const menuStyle = computed(() => ({
  ...floating.floatingStyle.value,
  minWidth: addUnit(props.minWidth),
}))

const onSelect = (item: DropdownItem) => {
  if (item.disabled || item.divider) return
  emit('select', item.key, item)
  if (props.closeOnSelect) setOpen(false)
}

const onTriggerEnter = () => {
  if (props.trigger === 'hover') setOpen(true)
}
const onTriggerLeave = () => {
  if (props.trigger === 'hover') setOpen(false)
}

const classes = computed(() => join(b(), is('open', open.value), is('disabled', props.disabled)))
</script>

<template>
  <div
    v-bind="$attrs"
    ref="triggerRef"
    :class="classes"
    @click="trigger === 'click' && toggle()"
    @mouseenter="onTriggerEnter"
    @mouseleave="onTriggerLeave"
  >
    <slot name="trigger">
      <button type="button" :class="b('default-trigger')" :disabled="disabled">
        <slot>{{ locale.more }}</slot>
        <CgxIcon :class="e('caret')" name="chevron-down" :size="13" :stroke-width="2" />
      </button>
    </slot>
  </div>

  <Teleport :to="to">
    <transition name="cgx-zoom">
      <div
        v-if="open"
        ref="menuRef"
        :class="e('menu')"
        :style="menuStyle"
        role="menu"
        @mouseenter="trigger === 'hover' && setOpen(true)"
        @mouseleave="trigger === 'hover' && setOpen(false)"
      >
        <slot name="header" />
        <template v-for="item in items" :key="item.key">
          <div v-if="item.divider" :class="e('divider')" role="separator" />
          <button
            v-else
            type="button"
            :class="join(e('item'), is('danger', item.danger), is('disabled', item.disabled))"
            role="menuitem"
            :disabled="item.disabled"
            @click="onSelect(item)"
          >
            <CgxIcon v-if="item.icon" :class="e('item-icon')" :name="item.icon" :size="14" />
            <span :class="e('item-label')">{{ item.label }}</span>
            <span v-if="item.shortcut" :class="e('item-shortcut')">{{ item.shortcut }}</span>
          </button>
        </template>
        <slot name="default" />
        <slot name="footer" />
      </div>
    </transition>
  </Teleport>
</template>

<style>
.cgx-dropdown {
  display: inline-flex;
}

.cgx-dropdown.cgx-is-disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.cgx-dropdown__default-trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: var(--cgx-control-height-md);
  padding: 0 14px;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-md);
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  cursor: pointer;
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-dropdown__default-trigger:hover {
  background: var(--cgx-color-surface-hover);
  border-color: var(--cgx-color-border-strong);
}

.cgx-dropdown__caret {
  color: var(--cgx-color-text-3);
  transition: transform var(--cgx-duration) var(--cgx-ease);
}

.cgx-dropdown.cgx-is-open .cgx-dropdown__caret {
  transform: rotate(180deg);
}

.cgx-dropdown__menu {
  z-index: var(--cgx-z-dropdown);
  padding: 5px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-md);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  box-shadow: var(--cgx-shadow-lg);
  max-height: 60vh;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.cgx-dropdown__item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: 34px;
  padding: 6px 10px;
  margin: 0;
  font-family: inherit;
  font-size: inherit;
  color: var(--cgx-color-text);
  text-align: left;
  background: transparent;
  border: 0;
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease),
    color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-dropdown__item:hover:not(:disabled) {
  background: var(--cgx-color-surface-hover);
}

.cgx-dropdown__item.cgx-is-danger {
  color: var(--cgx-color-danger);
}

.cgx-dropdown__item.cgx-is-danger:hover:not(:disabled) {
  background: var(--cgx-color-danger-soft);
}

.cgx-dropdown__item.cgx-is-disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.cgx-dropdown__item-icon {
  flex: none;
  color: var(--cgx-color-text-3);
}

.cgx-dropdown__item.cgx-is-danger .cgx-dropdown__item-icon {
  color: currentColor;
}

.cgx-dropdown__item-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cgx-dropdown__item-shortcut {
  flex: none;
  font-family: var(--cgx-font-mono);
  font-size: 11px;
  color: var(--cgx-color-text-3);
}

.cgx-dropdown__divider {
  height: 1px;
  margin: 5px 2px;
  background: var(--cgx-color-border);
}
</style>
