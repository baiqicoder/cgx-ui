import type { App, Plugin } from 'vue'

export type SFCWithInstall<T> = T & Plugin

/** 给组件挂上 install，支持 app.use(CgxButton) 单组件按需引入 */
export function withInstall<T extends { name?: string }>(comp: T, name: string): SFCWithInstall<T> {
  const c = comp as unknown as SFCWithInstall<T>
  c.install = (app: App) => {
    app.component(name, comp as never)
  }
  return c
}
