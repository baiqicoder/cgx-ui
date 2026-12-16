import type { InjectionKey, Ref } from 'vue'

export interface CarouselContext {
  /** 当前激活下标 */
  active: Ref<number>
  /** 注册一项，返回它的下标 */
  register: (uid: number) => number
  unregister: (uid: number) => void
  /** 方向 */
  vertical: Ref<boolean>
  /** 总项数 */
  count: Ref<number>
}

export const CAROUSEL_CONTEXT_KEY: InjectionKey<CarouselContext> = Symbol('cgx-carousel')

let itemSeed = 0
export const nextCarouselUid = () => ++itemSeed
