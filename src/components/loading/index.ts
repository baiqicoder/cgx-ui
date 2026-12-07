import { defineComponent, h, ref, render, type PropType } from 'vue'
import Spin from '../spin/Spin.vue'

export interface LoadingOptions {
  tip?: string
  /** 自动关闭时长（ms），0 = 需要手动 close */
  duration?: number
  size?: 'sm' | 'md' | 'lg'
  variant?: 'ring' | 'dots' | 'pulse' | 'bars'
  /** 是否全屏（默认 true） */
  fullscreen?: boolean
}

export interface LoadingHandle {
  close: () => void
}

const instances = new Set<LoadingHandle>()

/**
 * 内部根组件：持有一个 show ref，关闭时置 false 触发卸载。
 * 用 expose 把 close 抛出来，避免外部持有内部状态。
 */
const LoadingRoot = defineComponent({
  name: 'CgxLoadingRoot',
  props: {
    tip: { type: String, default: '' },
    size: { type: String as PropType<'sm' | 'md' | 'lg'>, default: 'lg' },
    variant: {
      type: String as PropType<'ring' | 'dots' | 'pulse' | 'bars'>,
      default: 'ring',
    },
    fullscreen: { type: Boolean, default: true },
  },
  setup(props, { expose }) {
    const show = ref(true)
    expose({ close: () => (show.value = false) })
    return () =>
      show.value
        ? h(Spin, {
            spinning: true,
            fullscreen: props.fullscreen,
            tip: props.tip || undefined,
            size: props.size,
            variant: props.variant,
          })
        : null
  },
})

/**
 * 全屏 / 局部加载。
 * 用 render() 直接挂一个根组件，不注册全局组件、不引入全局响应式状态。
 *
 * ```ts
 * const l = loading('正在读取旧照片…')
 * await doSomething()
 * l.close()
 *
 * // 或者自动关闭
 * loading.auto(1200, { tip: '保存中' })
 * ```
 */
export function loading(options: LoadingOptions | string = {}): LoadingHandle {
  const opts: LoadingOptions = typeof options === 'string' ? { tip: options } : options

  if (typeof document === 'undefined') return { close: () => {} }

  const el = document.createElement('div')
  el.className = 'cgx-loading-host'
  document.body.appendChild(el)

  const vnode = h(LoadingRoot, {
    tip: opts.tip,
    size: opts.size ?? 'lg',
    variant: opts.variant ?? 'ring',
    fullscreen: opts.fullscreen ?? true,
  })

  render(vnode, el)

  let timer: ReturnType<typeof setTimeout> | null = null

  const close = () => {
    if (timer) {
      clearTimeout(timer)
      timer = null
    }
    const exposed = vnode.component?.exposed as { close?: () => void } | undefined
    exposed?.close?.()
    instances.delete(handle)

    // 等一帧让卸载动画走完再移除节点
    requestAnimationFrame(() => {
      render(null, el)
      el.remove()
    })
  }

  const handle: LoadingHandle = { close }
  instances.add(handle)

  if (opts.duration && opts.duration > 0) {
    timer = setTimeout(close, opts.duration)
  }

  return handle
}

/** 关闭所有 loading */
loading.closeAll = () => {
  for (const h of [...instances]) h.close()
}

/** 显示一段时间后自动关闭 */
loading.auto = (duration = 1500, options: LoadingOptions = {}) =>
  loading({ ...options, duration })

export default loading
