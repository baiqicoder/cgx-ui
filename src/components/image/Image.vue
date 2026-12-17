<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { useScrollLock, useFocusReturn, useFocusTrap } from '../../composables/use-overlay'
import { addUnit } from '../../utils'
import CgxIcon from '../icon/Icon.vue'

defineOptions({ name: 'CgxImage', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    src: string
    alt?: string
    /** 尺寸，数字按 px */
    width?: number | string
    height?: number | string
    fit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down'
    /** 圆角 */
    radius?: number | string
    /** 开启点击预览 */
    preview?: boolean
    /** 预览时的多图列表（点开后可左右切换） */
    previewList?: string[]
    /** 懒加载 */
    lazy?: boolean
    /** 加载失败占位文字 */
    fallbackText?: string
    /** 占位底色 */
    placeholder?: string
  }>(),
  { fit: 'cover', preview: false, lazy: true, radius: 8 },
)

const emit = defineEmits<{
  (e: 'load', event: Event): void
  (e: 'error', event: Event): void
  (e: 'click', event: MouseEvent): void
}>()

const { b, e, is, join } = useNamespace('image')
const { locale } = useLocale()
/** 加载失败占位文字没传时用文案包里的 */
const fallbackText = computed(() => props.fallbackText ?? locale.value.imageMissing)

const loaded = ref(false)
const failed = ref(false)

const viewerOpen = ref(false)
const viewerIndex = ref(0)
const scale = ref(1)
const rotate = ref(0)
/** 放大后的拖动位移 */
const tx = ref(0)
const ty = ref(0)
const viewerRef = ref<HTMLDivElement | null>(null)

const sources = computed(() => props.previewList?.length ? props.previewList : [props.src])
const currentSrc = computed(() => sources.value[viewerIndex.value] ?? props.src)

useScrollLock(viewerOpen)
useFocusReturn(viewerOpen)
useFocusTrap(viewerOpen, viewerRef)

const style = computed(() => ({
  width: addUnit(props.width),
  height: addUnit(props.height),
  borderRadius: addUnit(props.radius),
}))

const classes = computed(() =>
  join(b(), is('loaded', loaded.value), is('error', failed.value), is('preview', props.preview)),
)

const onLoad = (event: Event) => {
  loaded.value = true
  emit('load', event)
}
const onError = (event: Event) => {
  failed.value = true
  emit('error', event)
}

const onClick = (event: MouseEvent) => {
  emit('click', event)
  if (props.preview && !failed.value) openViewer()
}

const openViewer = () => {
  const idx = sources.value.indexOf(props.src)
  viewerIndex.value = idx > -1 ? idx : 0
  scale.value = 1
  rotate.value = 0
  tx.value = 0
  ty.value = 0
  viewerOpen.value = true
}

const closeViewer = () => {
  viewerOpen.value = false
  endPan()
}

const zoom = (delta: number) => {
  const next = Math.min(Math.max(0.25, scale.value + delta), 5)
  scale.value = next
  // 缩回 1 倍时把位移也归零，不然图会“飞”到旁边
  if (next <= 1) {
    tx.value = 0
    ty.value = 0
  }
}

const reset = () => {
  scale.value = 1
  rotate.value = 0
  tx.value = 0
  ty.value = 0
}

/* ---------------- 预览器：滚轮缩放 + 放大后拖动 ---------------- */

let pan: { id: number; x: number; y: number; tx: number; ty: number } | null = null

function onPanMove(event: PointerEvent) {
  if (!pan || event.pointerId !== pan.id) return
  tx.value = pan.tx + event.clientX - pan.x
  ty.value = pan.ty + event.clientY - pan.y
}

function endPan() {
  pan = null
  if (typeof window === 'undefined') return
  window.removeEventListener('pointermove', onPanMove)
  window.removeEventListener('pointerup', endPan)
  window.removeEventListener('pointercancel', endPan)
}

const onPanStart = (event: PointerEvent) => {
  if (scale.value <= 1) return
  if (event.pointerType === 'mouse' && event.button !== 0) return
  event.preventDefault()
  pan = { id: event.pointerId, x: event.clientX, y: event.clientY, tx: tx.value, ty: ty.value }
  if (typeof window === 'undefined') return
  window.addEventListener('pointermove', onPanMove)
  window.addEventListener('pointerup', endPan)
  window.addEventListener('pointercancel', endPan)
}

const onViewerWheel = (event: WheelEvent) => {
  if (!viewerOpen.value) return
  // 预览器是全屏遮罩，滚轮就归它了
  event.preventDefault()
  zoom(event.deltaY > 0 ? -0.2 : 0.2)
}

const step = (delta: number) => {
  if (sources.value.length < 2) return
  const total = sources.value.length
  viewerIndex.value = (viewerIndex.value + delta + total) % total
  reset()
}

const onKeydown = (event: KeyboardEvent) => {
  if (!viewerOpen.value) return
  if (event.key === 'Escape') closeViewer()
  else if (event.key === 'ArrowLeft') step(-1)
  else if (event.key === 'ArrowRight') step(1)
  else if (event.key === '=' || event.key === '+') zoom(0.25)
  else if (event.key === '-') zoom(-0.25)
  else if (event.key === '0') reset()
}

if (typeof document !== 'undefined') {
  onBeforeUnmount(() => {
    document.removeEventListener('keydown', onKeydown)
    endPan()
  })
}

watch(viewerOpen, (v) => {
  if (v) reset()
  // 只在预览器打开时才挂键盘监听，避免每张图都留一个全局 listener
  if (typeof document === 'undefined') return
  if (v) document.addEventListener('keydown', onKeydown)
  else document.removeEventListener('keydown', onKeydown)
})

const imageStyle = computed(() => ({
  transform: `translate(${tx.value}px, ${ty.value}px) scale(${scale.value}) rotate(${rotate.value}deg)`,
  transition: pan ? 'none' : 'transform 200ms cubic-bezier(0.16,1,0.3,1)',
}))
</script>

<template>
  <div v-bind="$attrs" :class="classes" :style="style" @click="onClick">
    <img
      v-if="!failed"
      :src="src"
      :alt="alt ?? ''"
      :loading="lazy ? 'lazy' : 'eager'"
      decoding="async"
      :style="{ objectFit: fit }"
      :class="e('inner')"
      @load="onLoad"
      @error="onError"
    />
    <div v-else :class="e('fallback')">
      <CgxIcon name="photo" :size="22" :stroke-width="1.3" />
      <span>{{ fallbackText }}</span>
    </div>

    <div v-if="preview && !failed" :class="e('mask')">
      <CgxIcon name="eye" :size="20" />
    </div>

    <slot />
  </div>

  <Teleport to="body">
    <transition name="cgx-fade">
      <div
        v-if="viewerOpen"
        ref="viewerRef"
        :class="b('viewer')"
        role="dialog"
        aria-modal="true"
        :aria-label="locale.imagePreview"
        tabindex="-1"
        @click.self="closeViewer"
        @wheel="onViewerWheel"
      >
        <div :class="b('viewer-toolbar')">
          <button type="button" :aria-label="locale.imageZoomOut" @click="zoom(-0.25)">
            <CgxIcon name="minus" :size="16" />
          </button>
          <span :class="b('viewer-scale')">{{ Math.round(scale * 100) }}%</span>
          <button type="button" :aria-label="locale.imageZoomIn" @click="zoom(0.25)">
            <CgxIcon name="plus" :size="16" />
          </button>
          <button type="button" :aria-label="locale.imageRotate" @click="rotate += 90">
            <CgxIcon name="refresh" :size="16" />
          </button>
          <button type="button" :aria-label="locale.reset" @click="reset">
            <CgxIcon name="photo" :size="16" />
          </button>
          <button type="button" :aria-label="locale.close" @click="closeViewer">
            <CgxIcon name="close" :size="16" />
          </button>
        </div>

        <img
          :src="currentSrc"
          :alt="alt ?? ''"
          :class="[b('viewer-img'), is('grabbable', scale > 1)]"
          :style="imageStyle"
          draggable="false"
          @click.stop
          @pointerdown="onPanStart"
        />

        <button
          v-if="sources.length > 1"
          type="button"
          :class="[b('viewer-arrow'), b('viewer-arrow--prev')]"
          :aria-label="locale.carouselPrev"
          @click.stop="step(-1)"
        >
          <CgxIcon name="chevron-left" :size="22" />
        </button>
        <button
          v-if="sources.length > 1"
          type="button"
          :class="[b('viewer-arrow'), b('viewer-arrow--next')]"
          :aria-label="locale.carouselNext"
          @click.stop="step(1)"
        >
          <CgxIcon name="chevron-right" :size="22" />
        </button>

        <div v-if="sources.length > 1" :class="b('viewer-counter')">
          {{ viewerIndex + 1 }} / {{ sources.length }}
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<style>
.cgx-image {
  position: relative;
  display: inline-block;
  overflow: hidden;
  background: var(--cgx-color-surface-2);
  vertical-align: middle;
}

.cgx-image__inner {
  display: block;
  width: 100%;
  height: 100%;
  opacity: 0;
  transition: opacity var(--cgx-duration-slow) var(--cgx-ease),
    transform var(--cgx-duration-slow) var(--cgx-ease);
}

.cgx-image.cgx-is-loaded .cgx-image__inner {
  opacity: 1;
}

.cgx-image.cgx-is-preview {
  cursor: zoom-in;
}

.cgx-image.cgx-is-preview:hover .cgx-image__inner {
  transform: scale(1.02);
}

.cgx-image__fallback {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  height: 100%;
  min-height: 72px;
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
  background: var(--cgx-color-surface-2);
}

.cgx-image__mask {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  background: color-mix(in srgb, var(--cgx-color-text) 34%, transparent);
  opacity: 0;
  transition: opacity var(--cgx-duration) var(--cgx-ease);
}

.cgx-image.cgx-is-preview:hover .cgx-image__mask {
  opacity: 1;
}

/* ---- 预览器 ---- */
.cgx-image__viewer {
  position: fixed;
  inset: 0;
  z-index: var(--cgx-z-message);
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(12, 10, 8, 0.88);
  backdrop-filter: blur(6px);
}

.cgx-image__viewer-img {
  max-width: 88vw;
  max-height: 82vh;
  border-radius: var(--cgx-radius-md);
  box-shadow: 0 30px 80px -20px rgba(0, 0, 0, 0.8);
  user-select: none;
}

.cgx-image__viewer-img.cgx-is-grabbable {
  cursor: grab;
  touch-action: none;
}

.cgx-image__viewer-img.cgx-is-grabbable:active {
  cursor: grabbing;
}

.cgx-image__viewer-toolbar {
  position: absolute;
  top: 20px;
  left: 50%;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 5px 8px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: var(--cgx-radius-full);
  backdrop-filter: blur(10px);
  transform: translateX(-50%);
}

.cgx-image__viewer-toolbar button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  padding: 0;
  color: rgba(255, 255, 255, 0.82);
  background: transparent;
  border: 0;
  border-radius: 50%;
  cursor: pointer;
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease),
    color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-image__viewer-toolbar button:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.16);
}

.cgx-image__viewer-scale {
  min-width: 46px;
  font-family: var(--cgx-font-mono);
  font-size: 11px;
  color: rgba(255, 255, 255, 0.7);
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.cgx-image__viewer-arrow {
  position: absolute;
  top: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  color: rgba(255, 255, 255, 0.8);
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 50%;
  cursor: pointer;
  transform: translateY(-50%);
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-image__viewer-arrow:hover {
  background: rgba(255, 255, 255, 0.2);
}

.cgx-image__viewer-arrow--prev {
  left: 24px;
}
.cgx-image__viewer-arrow--next {
  right: 24px;
}

.cgx-image__viewer-counter {
  position: absolute;
  bottom: 24px;
  left: 50%;
  padding: 4px 12px;
  font-family: var(--cgx-font-mono);
  font-size: var(--cgx-font-size-xs);
  color: rgba(255, 255, 255, 0.8);
  background: rgba(255, 255, 255, 0.1);
  border-radius: var(--cgx-radius-full);
  transform: translateX(-50%);
}
</style>
