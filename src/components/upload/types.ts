export type UploadStatus = 'ready' | 'uploading' | 'success' | 'error'

export interface UploadFile {
  /** 唯一 id */
  uid: string
  name: string
  size: number
  type: string
  /** 原始 File 对象（未真实上传时用） */
  raw?: File
  status: UploadStatus
  /** 0-100 */
  percent: number
  /** 服务端返回 */
  response?: unknown
  /** 预览地址 */
  url?: string
  error?: string
}

export interface UploadRequestOptions {
  file: File
  /** 上传地址 */
  action?: string
  name: string
  headers?: Record<string, string>
  data?: Record<string, string>
  onProgress: (percent: number) => void
  onSuccess: (response: unknown) => void
  onError: (error: Error) => void
}

export type UploadRequestFn = (options: UploadRequestOptions) => { abort: () => void }
