import {
  computed,
  inject,
  provide,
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
  return config
}

/** 应用级配置（app.use(CgxUI, { size, locale }) 时走这里） */
export function applyGlobalConfig(app: App, options: ConfigProviderOptions = {}): ComputedRef<GlobalConfig> {
  const config = computed(() => normalizeConfig(options))
  app.provide(CONFIG_PROVIDER_KEY, config)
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
    locale: computed<CgxLocale>(() => injected?.value.locale ?? zhCN),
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
