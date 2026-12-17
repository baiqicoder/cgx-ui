import { createApp, h, reactive, type VNode } from 'vue'
import CgxModal from '../modal/Modal.vue'
import type { DialogOptions } from './types'
import { getCurrentLocale } from '../config-provider/context'

type DialogMode = 'alert' | 'confirm' | 'prompt'

interface DialogResult {
  confirmed: boolean
  value: string | null
}

/** 默认标题：按调用那一刻的全局语言取 */
const defaultTitle = (mode: DialogMode): string => {
  const L = getCurrentLocale()
  return mode === 'alert' ? L.dialogAlert : mode === 'confirm' ? L.dialogConfirm : L.dialogPrompt
}

const BTN = 'cgx-modal__btn'
const BTN_PRIMARY = 'cgx-modal__btn cgx-modal__btn--primary'

/**
 * 命令式对话框。
 * 每次调用创建一个独立 app 挂到 body，关闭后延迟卸载（等退场动画跑完）。
 */
function mount(options: DialogOptions, mode: DialogMode): Promise<DialogResult> {
  return new Promise<DialogResult>((resolve) => {
    if (typeof document === 'undefined') {
      resolve({ confirmed: false, value: null })
      return
    }

    const host = document.createElement('div')
    host.className = 'cgx-dialog-host'
    document.body.appendChild(host)

    const state = reactive({
      visible: true,
      loading: false,
      value: options.input?.defaultValue ?? '',
      error: '',
    })

    let settled = false
    let app: ReturnType<typeof createApp> | null = null
    let inputEl: HTMLInputElement | null = null

    const cleanup = () => {
      // 等 Modal 退场动画结束后再卸载
      window.setTimeout(() => {
        app?.unmount()
        host.remove()
        app = null
      }, 320)
    }

    const settle = (confirmed: boolean) => {
      if (settled) return
      settled = true
      state.visible = false
      resolve({ confirmed, value: confirmed ? state.value : null })
      cleanup()
    }

    const validateInput = (): boolean => {
      if (!options.input) return true
      const result = options.input.validator?.(state.value)
      if (typeof result === 'string' && result) {
        state.error = result
        return false
      }
      if (result === false) {
        state.error = getCurrentLocale().dialogInvalid
        return false
      }
      state.error = ''
      return true
    }

    const onConfirm = async () => {
      if (state.loading) return
      if (!validateInput()) return

      state.loading = true
      try {
        const ok = await options.beforeConfirm?.()
        if (ok === false) return
        settle(true)
      } finally {
        state.loading = false
      }
    }

    app = createApp({
      name: 'CgxDialogRoot',
      render() {
        const body: ReturnType<typeof h>[] = []

        if (options.content) {
          body.push(h('p', { class: 'cgx-dialog__text' }, options.content))
        }

        if (options.input) {
          body.push(
            h('input', {
              class: ['cgx-dialog__input', state.error ? 'cgx-dialog__input--error' : ''],
              value: state.value,
              placeholder: options.input.placeholder ?? '',
              ref: (el: unknown) => {
                inputEl = (el as HTMLInputElement) ?? null
              },
              onInput: (event: Event) => {
                state.value = (event.target as HTMLInputElement).value
                state.error = ''
              },
              onKeydown: (event: KeyboardEvent) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  void onConfirm()
                }
              },
            }),
          )
        }

        if (state.error) {
          body.push(h('p', { class: 'cgx-dialog__error' }, state.error))
        }

        const footerChildren: VNode[] = []
        if (options.showCancel !== false) {
          footerChildren.push(
            h('button', { type: 'button', class: BTN, onClick: () => settle(false) }, options.cancelText ?? getCurrentLocale().cancel),
          )
        }
        footerChildren.push(
          h(
            'button',
            {
              type: 'button',
              class: BTN_PRIMARY,
              disabled: state.loading,
              onClick: () => void onConfirm(),
            },
            options.confirmText ?? getCurrentLocale().confirm,
          ),
        )

        return h(
          CgxModal,
          {
            modelValue: state.visible,
            title: options.title ?? defaultTitle(mode),
            width: options.width ?? 420,
            centered: options.centered ?? true,
            maskClosable: options.maskClosable ?? false,
            confirmLoading: state.loading,
            'onUpdate:modelValue': (value: boolean) => {
              if (!value) settle(false)
            },
          },
          {
            default: () => h('div', { class: 'cgx-dialog' }, body),
            footer: () => h('div', { class: 'cgx-dialog__actions' }, footerChildren),
          },
        )
      },
    })

    app.mount(host)

    // 输入框自动聚焦
    window.setTimeout(() => {
      inputEl?.focus()
      inputEl?.select()
    }, 60)
  })
}

export interface DialogApi {
  /** 确认框：返回是否点了确认 */
  confirm: (options?: DialogOptions | string) => Promise<boolean>
  /** 提示框：只有一个确认按钮 */
  alert: (options?: DialogOptions | string) => Promise<void>
  /** 输入框：返回输入内容，取消返回 null */
  prompt: (options?: DialogOptions | string) => Promise<string | null>
}

const normalize = (options?: DialogOptions | string): DialogOptions =>
  typeof options === 'string' ? { content: options } : (options ?? {})

export const dialog: DialogApi = {
  confirm: async (options) => {
    const result = await mount(normalize(options), 'confirm')
    return result.confirmed
  },
  alert: async (options) => {
    await mount({ showCancel: false, ...normalize(options) }, 'alert')
  },
  prompt: async (options) => {
    const opts = normalize(options)
    const result = await mount({ input: {}, ...opts }, 'prompt')
    return result.confirmed ? result.value : null
  },
}

export type { DialogOptions, DialogHandle } from './types'
