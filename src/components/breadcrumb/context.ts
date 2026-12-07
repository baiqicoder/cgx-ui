import type { InjectionKey, Ref } from 'vue'

export interface BreadcrumbContext {
  separator: Ref<string>
  /** 注册时记录最后一个，最后一个不加分隔符 */
  register: (uid: number) => void
  unregister: (uid: number) => void
  isLast: (uid: number) => boolean
}

export const BREADCRUMB_KEY: InjectionKey<BreadcrumbContext> = Symbol('cgx-breadcrumb')

let uid = 0
export const nextCrumbUid = () => ++uid
