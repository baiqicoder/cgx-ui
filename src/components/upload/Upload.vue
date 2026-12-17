<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { cx } from '../../utils'
import CgxIcon from '../icon/Icon.vue'
import CgxProgress from '../progress/Progress.vue'
import type { UploadFile, UploadRequestFn, UploadRequestOptions } from './types'

defineOptions({ name: 'CgxUpload' })

const props = withDefaults(
  defineProps<{
    /** 上传地址 */
    action?: string
    /** 表单字段名 */
    name?: string
    headers?: Record<string, string>
    data?: Record<string, string>
    accept?: string
    multiple?: boolean
    /** 最多几个文件 */
    limit?: number
    /** 单文件大小上限（MB） */
    maxSize?: number
    /** 拖拽上传区 */
    drag?: boolean
    disabled?: boolean
    /** 自动上传；false 时只收集文件 */
    autoUpload?: boolean
    /** 已选文件列表（v-model:fileList） */
    fileList?: UploadFile[]
    /** 显示文件列表 */
    showFileList?: boolean
    /** 自定义上传实现（例如换成 axios / 直传 OSS） */
    httpRequest?: UploadRequestFn
    /** 上传前钩子，返回 false 取消 */
    beforeUpload?: (file: File) => boolean | Promise<boolean>
    /** 提示文字 */
    tip?: string
    /** 列表样式 */
    listType?: 'text' | 'card'
  }>(),
  {
    name: 'file',
    multiple: false,
    limit: 0,
    maxSize: 0,
    autoUpload: true,
    showFileList: true,
    listType: 'text',
    tip: '',
  },
)

const emit = defineEmits<{
  (e: 'update:fileList', files: UploadFile[]): void
  (e: 'change', files: UploadFile[]): void
  (e: 'success', response: unknown, file: UploadFile): void
  (e: 'error', error: Error, file: UploadFile): void
  (e: 'progress', percent: number, file: UploadFile): void
  (e: 'remove', file: UploadFile): void
  (e: 'exceed', files: File[]): void
}>()

const { b, e, is, join } = useNamespace('upload')
const { locale } = useLocale()

const inputRef = ref<HTMLInputElement | null>(null)
const dragOver = ref(false)
const controllers = new Map<string, () => void>()

/**
 * 文件列表：本地留一份镜像。
 *
 * 不能写成 `props.fileList !== undefined ? props.fileList : innerFiles` ——
 * 绑了 v-model:file-list 之后，emit('update:fileList') 要等父组件重新渲染，
 * 子组件这次同步流程里读到的 props.fileList 还是上一轮的值。
 * 而 startUpload 紧接着就执行 setFiles([...files.value])，
 * 这时读到的还是旧数组，刚加进去的文件被立即覆盖 —— 列表永远是空的。
 *
 * 所以 setFiles 同步写本地，父组件回传时再用 watch 对齐。
 */
const localFiles = ref<UploadFile[]>([...(props.fileList ?? [])])

const files = computed(() => localFiles.value)

watch(
  () => props.fileList,
  (v) => {
    if (v === undefined) return
    // 父组件回传的往往就是刚 emit 出去的那个数组，不用再写一次
    if (v === localFiles.value) return
    localFiles.value = v
  },
)

const setFiles = (next: UploadFile[]) => {
  localFiles.value = next
  emit('update:fileList', next)
  emit('change', next)
}

let seed = 0
const uid = () => `cgx-upload-${Date.now()}-${++seed}`

const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}

/** 默认用 XHR 上传，能拿到真实进度 */
const defaultRequest: UploadRequestFn = (options: UploadRequestOptions) => {
  const xhr = new XMLHttpRequest()
  const form = new FormData()
  form.append(options.name, options.file)
  if (options.data) {
    for (const [k, v] of Object.entries(options.data)) form.append(k, v)
  }

  xhr.upload.addEventListener('progress', (ev) => {
    if (ev.lengthComputable) options.onProgress(Math.round((ev.loaded / ev.total) * 100))
  })
  xhr.addEventListener('load', () => {
    if (xhr.status >= 200 && xhr.status < 300) {
      let parsed: unknown = xhr.responseText
      try {
        parsed = JSON.parse(xhr.responseText)
      } catch {
        /* 保留原文 */
      }
      options.onSuccess(parsed)
    } else {
      options.onError(new Error(`HTTP ${xhr.status}`))
    }
  })
  xhr.addEventListener('error', () => options.onError(new Error(locale.value.uploadError)))
  xhr.addEventListener('abort', () => options.onError(new Error(locale.value.uploadAborted)))

  if (options.action) {
    xhr.open('POST', options.action)
    if (options.headers) {
      for (const [k, v] of Object.entries(options.headers)) xhr.setRequestHeader(k, v)
    }
    xhr.send(form)
  }
  return { abort: () => xhr.abort() }
}

const startUpload = (file: UploadFile) => {
  if (!file.raw) return
  if (!props.action && !props.httpRequest) {
    // 没有上传地址也没有自定义实现：仅本地登记，交给外部处理
    return
  }

  file.status = 'uploading'
  file.percent = 0
  setFiles([...files.value])

  const request = props.httpRequest ?? defaultRequest
  const controller = request({
    file: file.raw,
    action: props.action,
    name: props.name,
    headers: props.headers,
    data: props.data,
    onProgress: (percent) => {
      file.percent = percent
      setFiles([...files.value])
      emit('progress', percent, file)
    },
    onSuccess: (response) => {
      file.status = 'success'
      file.percent = 100
      file.response = response
      setFiles([...files.value])
      emit('success', response, file)
    },
    onError: (error) => {
      file.status = 'error'
      file.error = error.message
      setFiles([...files.value])
      emit('error', error, file)
    },
  })

  // httpRequest 可能什么都不返回（回调式、不返回句柄是最常见的写法），
  // 这时只是没法取消上传，不能让它把整个流程炸掉
  if (controller && typeof controller.abort === 'function') {
    controllers.set(file.uid, controller.abort)
  }
}

const addFiles = async (rawList: File[]) => {
  if (props.disabled || !rawList.length) return

  let incoming = rawList
  if (props.limit > 0) {
    const remain = props.limit - files.value.length
    if (remain <= 0) {
      emit('exceed', incoming)
      return
    }
    if (incoming.length > remain) {
      emit('exceed', incoming.slice(remain))
      incoming = incoming.slice(0, remain)
    }
  }

  const accepted: UploadFile[] = []
  for (const raw of incoming) {
    if (props.maxSize > 0 && raw.size > props.maxSize * 1024 * 1024) continue
    if (props.beforeUpload) {
      const ok = await props.beforeUpload(raw)
      if (!ok) continue
    }
    accepted.push({
      uid: uid(),
      name: raw.name,
      size: raw.size,
      type: raw.type,
      raw,
      status: 'ready',
      percent: 0,
      url: raw.type.startsWith('image/') ? URL.createObjectURL(raw) : undefined,
    })
  }

  const next = [...files.value, ...accepted]
  setFiles(next)

  if (props.autoUpload) {
    for (const f of accepted) startUpload(f)
  }
}

const onPick = (event: Event) => {
  const input = event.target as HTMLInputElement
  const list = Array.from(input.files ?? [])
  void addFiles(list)
  input.value = ''
}

const onDrop = (event: DragEvent) => {
  event.preventDefault()
  dragOver.value = false
  const list = Array.from(event.dataTransfer?.files ?? [])
  void addFiles(list)
}

const onDragOver = (event: DragEvent) => {
  event.preventDefault()
  if (!props.disabled) dragOver.value = true
}

const onDragLeave = () => {
  dragOver.value = false
}

const openPicker = () => {
  if (props.disabled) return
  inputRef.value?.click()
}

const remove = (file: UploadFile) => {
  controllers.get(file.uid)?.()
  controllers.delete(file.uid)
  if (file.url) URL.revokeObjectURL(file.url)
  setFiles(files.value.filter((f) => f.uid !== file.uid))
  emit('remove', file)
}

const retry = (file: UploadFile) => {
  file.status = 'ready'
  file.error = undefined
  startUpload(file)
}

const classes = computed(() =>
  join(b(), is('drag', props.drag), is('dragover', dragOver.value), is('disabled', props.disabled)),
)

defineExpose({ openPicker, addFiles, remove, submit: () => files.value.filter((f) => f.status === 'ready').forEach(startUpload) })
</script>

<template>
  <div :class="classes">
    <div
      v-if="drag"
      :class="e('dropzone')"
      role="button"
      :tabindex="disabled ? -1 : 0"
      :aria-disabled="disabled || undefined"
      @click="openPicker"
      @keydown.enter.prevent="openPicker"
      @dragover="onDragOver"
      @dragleave="onDragLeave"
      @drop="onDrop"
    >
      <CgxIcon name="upload" :size="26" :stroke-width="1.3" :class="e('dropzone-icon')" />
      <p :class="e('dropzone-text')">
        {{ locale.uploadDrop }} <span :class="e('link')">{{ locale.uploadChoose }}</span>
      </p>
      <p v-if="tip" :class="e('tip')">{{ tip }}</p>
    </div>

    <button
      v-else
      type="button"
      :class="e('trigger')"
      :disabled="disabled"
      @click="openPicker"
    >
      <slot>
        <CgxIcon name="paperclip" :size="15" />
        {{ locale.uploadButton }}
      </slot>
    </button>

    <p v-if="!drag && tip" :class="e('tip')">{{ tip }}</p>

    <input
      ref="inputRef"
      type="file"
      :class="e('input')"
      :accept="accept"
      :multiple="multiple"
      :disabled="disabled"
      @change="onPick"
    />

    <ul v-if="showFileList && files.length" :class="e('list')">
      <li v-for="file in files" :key="file.uid" :class="join(e('file'), e(`file--${listType}`))">
        <img v-if="file.url && listType === 'card'" :src="file.url" :alt="file.name" :class="e('thumb')" />
        <CgxIcon
          v-else
          :name="file.status === 'success' ? 'success' : file.status === 'error' ? 'error' : 'paperclip'"
          :size="15"
          :class="e('file-icon')"
        />

        <div :class="e('file-body')">
          <div :class="e('file-row')">
            <span :class="e('file-name')" :title="file.name">{{ file.name }}</span>
            <span :class="e('file-size')">{{ formatSize(file.size) }}</span>
          </div>

          <CgxProgress
            v-if="file.status === 'uploading'"
            :percentage="file.percent"
            :stroke-width="3"
            :show-text="false"
          />
          <p v-if="file.status === 'error'" :class="e('file-error')">{{ file.error }}</p>
        </div>

        <button
          v-if="file.status === 'error'"
          type="button"
          :class="e('action')"
          :aria-label="locale.retry"
          @click="retry(file)"
        >
          <CgxIcon name="refresh" :size="13" />
        </button>
        <button
          type="button"
          :class="cx(e('action'), e('action--remove'))"
          :aria-label="locale.remove"
          @click="remove(file)"
        >
          <CgxIcon name="close" :size="13" />
        </button>
      </li>
    </ul>
  </div>
</template>

<style>
.cgx-upload {
  width: 100%;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-sm);
}

.cgx-upload__input {
  display: none;
}

.cgx-upload__trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: var(--cgx-control-height-md);
  padding: 0 16px;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-md);
  letter-spacing: 0.04em;
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface);
  border: 1px dashed var(--cgx-color-border-strong);
  border-radius: var(--cgx-radius-md);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-upload__trigger:hover:not(:disabled) {
  color: var(--cgx-color-primary);
  background: var(--cgx-color-primary-soft);
  border-color: var(--cgx-color-primary);
}

.cgx-upload__trigger:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.cgx-upload__dropzone {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: var(--cgx-space-6) var(--cgx-space-4);
  text-align: center;
  background: var(--cgx-color-surface-2);
  border: 1.5px dashed var(--cgx-color-border-strong);
  border-radius: var(--cgx-radius-lg);
  cursor: pointer;
  transition: border-color var(--cgx-duration) var(--cgx-ease),
    background-color var(--cgx-duration) var(--cgx-ease),
    transform var(--cgx-duration) var(--cgx-ease);
}

.cgx-upload__dropzone:hover,
.cgx-upload.cgx-is-dragover .cgx-upload__dropzone {
  background: var(--cgx-color-primary-soft);
  border-color: var(--cgx-color-primary);
}

.cgx-upload.cgx-is-dragover .cgx-upload__dropzone {
  transform: scale(1.006);
}

.cgx-upload__dropzone-icon {
  color: var(--cgx-color-text-3);
}

.cgx-upload__dropzone-text {
  margin: 0;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-md);
  color: var(--cgx-color-text-2);
  letter-spacing: 0.03em;
}

.cgx-upload__link {
  color: var(--cgx-color-primary);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.cgx-upload__tip {
  margin: 6px 0 0;
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
}

.cgx-upload__list {
  list-style: none;
  margin: var(--cgx-space-3) 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.cgx-upload__file {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 10px;
  background: var(--cgx-color-surface-2);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  transition: border-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-upload__file:hover {
  border-color: var(--cgx-color-border-strong);
}

.cgx-upload__thumb {
  flex: none;
  width: 38px;
  height: 38px;
  object-fit: cover;
  border-radius: var(--cgx-radius-sm);
}

.cgx-upload__file-icon {
  flex: none;
  color: var(--cgx-color-text-3);
}

.cgx-upload__file-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.cgx-upload__file-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
}

.cgx-upload__file-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--cgx-color-text);
}

.cgx-upload__file-size {
  flex: none;
  font-family: var(--cgx-font-mono);
  font-size: 10px;
  color: var(--cgx-color-text-3);
}

.cgx-upload__file-error {
  margin: 0;
  font-size: 11px;
  color: var(--cgx-color-danger);
}

.cgx-upload__action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 22px;
  height: 22px;
  padding: 0;
  color: var(--cgx-color-text-3);
  background: transparent;
  border: 0;
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-upload__action:hover {
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface-active);
}

.cgx-upload__action--remove:hover {
  color: var(--cgx-color-danger);
  background: var(--cgx-color-danger-soft);
}
</style>
