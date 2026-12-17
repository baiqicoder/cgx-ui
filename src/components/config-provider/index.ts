export { default as CgxConfigProvider } from './ConfigProvider.vue'
export {
  CONFIG_PROVIDER_KEY,
  applyGlobalConfig,
  currentLocale,
  getCurrentLocale,
  normalizeConfig,
  provideGlobalConfig,
  useGlobalConfig,
  useMergedDisabled,
  useMergedSize,
} from './context'
export type { ComponentSize, ConfigProviderOptions, GlobalConfig } from './context'
export { zhCN, enUS, LOCALES, getLocale } from './locales'
export type { CgxLocale } from './locales'
