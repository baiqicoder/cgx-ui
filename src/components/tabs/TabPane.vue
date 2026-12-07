<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { TABS_CONTEXT_KEY, nextPaneUid, type TabPaneContext } from './context'

defineOptions({ name: 'CgxTabPane' })

const props = withDefaults(
  defineProps<{
    /** 唯一标识，不传则用 label */
    name?: string
    label?: string
    disabled?: boolean
    closable?: boolean
    /** 未激活时是否保留 DOM（默认保留，切回来不丢状态） */
    lazy?: boolean
  }>(),
  { label: '', lazy: false },
)

const { b, is, join } = useNamespace('tab-pane')
const tabs = inject(TABS_CONTEXT_KEY, null)

let uid = 0

const paneName = computed(() => props.name ?? props.label)

const active = computed(() => tabs?.active.value === paneName.value)

const mounted = computed(() => !props.lazy || active.value)

const context: TabPaneContext = {
  uid: 0,
  name: '',
  label: '',
  disabled: false,
  closable: false,
}

onMounted(() => {
  if (!tabs) return
  uid = nextPaneUid()
  context.uid = uid
  context.name = paneName.value
  context.label = props.label
  context.disabled = !!props.disabled
  context.closable = !!props.closable
  tabs.register(context)
})

onBeforeUnmount(() => {
  if (tabs && uid) tabs.unregister(uid)
})
</script>

<template>
  <div
    v-if="mounted"
    v-show="active"
    :class="join(b(), is('active', active))"
    role="tabpanel"
    :aria-hidden="!active"
  >
    <slot />
  </div>
</template>

<style>
.cgx-tab-pane {
  outline: none;
}
</style>
