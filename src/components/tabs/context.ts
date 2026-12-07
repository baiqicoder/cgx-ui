import type { InjectionKey, Ref } from 'vue'

export interface TabPaneContext {
  uid: number
  name: string
  label: string
  disabled: boolean
  closable: boolean
  icon?: string
}

export interface TabsContext {
  active: Ref<string>
  panes: Ref<TabPaneContext[]>
  register: (pane: TabPaneContext) => void
  unregister: (uid: number) => void
  select: (name: string) => void
}

export const TABS_CONTEXT_KEY: InjectionKey<TabsContext> = Symbol('cgx-tabs')

let paneSeed = 0
export const nextPaneUid = () => ++paneSeed
