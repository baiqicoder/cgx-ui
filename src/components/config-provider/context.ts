import {
  computed,
  getCurrentScope,
  inject,
  onScopeDispose,
  provide,
  shallowRef,
  watch,
  type App,
  type ComputedRef,
  type InjectionKey,
} from 'vue'
import { zhCN, type CgxLocale } from './locales'

export type ComponentSize = 'sm' | 'md' | 'lg'

/** 生效后的全局配置（所有字段都补齐） */
export interface GlobalConfig {
  /** 全局组件尺寸，组件自身传了 size 时以自身为准 */
  size?: ComponentSize
  /** 全局禁用，组件自身 disabled 优先（false 也不覆盖） */
  disabled: boolean
  locale: CgxLocale
  /** 弹层起始 z-index */
  zIndex?: number
}

/** 用户可传的配置，locale 支持只覆盖部分字段 */
export interface ConfigProviderOptions {
  size?: ComponentSize
  disabled?: boolean
  locale?: Partial<CgxLocale>
  zIndex?: number
}

export const CONFIG_PROVIDER_KEY: InjectionKey<ComputedRef<GlobalConfig>> = Symbol('cgx-config')

/**
 * 当前生效的文案包（模块级）。
 * 命令式 API（dialog / message / notification）在组件树外渲染，拿不到 inject，
 * 只能读这份全局快照；applyGlobalConfig / provideGlobalConfig 会更新它。
 */
export const currentLocale = shallowRef<CgxLocale>(zhCN)

/**
 * 命令式 API 取文案包：调用那一刻的全局语言
 */
export const getCurrentLocale = (): CgxLocale => currentLocale.value

/**
 * 要不要写模块级快照。
 * SSR 下一个进程会同时渲染多个请求，各请求的语言不同，
 * 写全局快照会互相覆盖（后渲染的那个把前一个的语言改掉）；
 * 而且命令式 API（dialog / message）本来就要 DOM，服务端不会调。
 * 所以只在浏览器端同步这份快照。
 */
const SYNC_GLOBAL_LOCALE = typeof window !== 'undefined'

export const normalizeConfig = (options: ConfigProviderOptions = {}): GlobalConfig => ({
  size: options.size,
  disabled: options.disabled ?? false,
  locale: { ...zhCN, ...options.locale },
  zIndex: options.zIndex,
})

/**
 * 在 setup 里向下提供配置：会继承上层 ConfigProvider，只覆盖自己传了的字段。
 */
export function provideGlobalConfig(
  getOptions: () => ConfigProviderOptions = () => ({}),
): ComputedRef<GlobalConfig> {
  const parent = inject(CONFIG_PROVIDER_KEY, null)
  const config = computed<GlobalConfig>(() => {
    const options = getOptions()
    const base = parent?.value
    return normalizeConfig({
      size: options.size ?? base?.size,
      disabled: options.disabled ?? base?.disabled,
      zIndex: options.zIndex ?? base?.zIndex,
      locale: { ...(base?.locale ?? zhCN), ...options.locale },
    })
  })
  provide(CONFIG_PROVIDER_KEY, config)

  // locale 可能是响应式的（<CgxConfigProvider :locale="ref">），
  // 只在这里读一次 config.value.locale 的话，切语言后命令式 API 拿到的还是旧文案。
  const prev = currentLocale.value
  if (SYNC_GLOBAL_LOCALE) {
    watch(
      () => config.value.locale,
      (locale) => {
        currentLocale.value = locale
      },
      { immediate: true, flush: 'sync' },
    )
    // 卸载时还原：嵌套的 ConfigProvider 关掉之后，
    // 弹窗 / 提示不该还停在那套语言上。
    // 判断一次是为了不误伤「别人已经改过全局语言」的情况。
    if (getCurrentScope()) {
      onScopeDispose(() => {
        if (currentLocale.value === config.value.locale) currentLocale.value = prev
      })
    }
  }
  return config
}

/** 应用级配置（app.use(CgxUI, { size, locale }) 时走这里） */
export function applyGlobalConfig(app: App, options: ConfigProviderOptions = {}): ComputedRef<GlobalConfig> {
  const config = computed(() => normalizeConfig(options))
  app.provide(CONFIG_PROVIDER_KEY, config)
  if (SYNC_GLOBAL_LOCALE) currentLocale.value = config.value.locale
  return config
}

/**
 * 任意组件里读取全局配置。没有 ConfigProvider 时返回默认值，
 * 所以组件可以无条件调用。
 */
export function useGlobalConfig() {
  const injected = inject(CONFIG_PROVIDER_KEY, null)
  return {
    size: computed<ComponentSize | undefined>(() => injected?.value.size),
    disabled: computed<boolean>(() => injected?.value.disabled ?? false),
    locale: computed<CgxLocale>(() => injected?.value.locale ?? currentLocale.value),
    zIndex: computed<number | undefined>(() => injected?.value.zIndex),
  }
}

/** 组件内部统一用它算最终尺寸：props.size > 全局 size > 默认值 */
export function useMergedSize(size: () => ComponentSize | undefined, fallback: ComponentSize = 'md') {
  const config = useGlobalConfig()
  return computed<ComponentSize>(() => size() ?? config.size.value ?? fallback)
}

/** 组件内部统一用它算最终禁用态：props.disabled 为 true 时禁用，否则跟随全局 */
export function useMergedDisabled(disabled: () => boolean | undefined) {
  const config = useGlobalConfig()
  return computed<boolean>(() => Boolean(disabled()) || config.disabled.value)
}
