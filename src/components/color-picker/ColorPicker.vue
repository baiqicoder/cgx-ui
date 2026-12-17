<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { useFloating } from '../../composables/use-floating'
import { useClickOutside } from '../../composables/use-click-outside'
import { useEscapeKey } from '../../composables/use-overlay'
import CgxIcon from '../icon/Icon.vue'
import {
  alphaToHex,
  hexToAlpha,
  hexToHsv,
  hexToRgb,
  hsvToHex,
  isLightColor,
  toneScale,
  withAlpha,
  type Hsv,
} from './color-utils'

defineOptions({ name: 'CgxColorPicker', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** #rrggbb */
    modelValue?: string
    placeholder?: string
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    clearable?: boolean
    /** 预设色板 */
    presets?: string[]
    /** 面板里显示 HEX 输入框 */
    showInput?: boolean
    /** 支持透明度：值为 #rrggbbaa */
    showAlpha?: boolean
    /** 是否显示清空 */
    showAlphaHint?: boolean
    /** 面板里显示吸管按钮（需要浏览器支持 EyeDropper API） */
    eyedropper?: boolean
    status?: 'default' | 'error'
    name?: string
  }>(),
  {
    modelValue: '',
    placeholder: undefined,
    size: 'md',
    clearable: true,
    presets: () => [
      '#8c4a3f',
      '#b23a2b',
      '#b1842f',
      '#55705a',
      '#55658c',
      '#6b8299',
      '#8e7bb5',
      '#c9a227',
      '#d19a6a',
      '#3a332c',
    ],
    showInput: true,
    showAlpha: false,
    eyedropper: false,
    status: 'default',
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'change', value: string): void
  (e: 'clear'): void
}>()

const { b, e, m, is, join } = useNamespace('color-picker')
const { locale } = useLocale()
/** 占位符没传时用文案包里的 */
const placeholder = computed(() => props.placeholder ?? locale.value.colorPlaceholder)

const triggerRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const svRef = ref<HTMLElement | null>(null)

const open = ref(false)
const focused = ref(false)
const draft = ref<Hsv>({ h: 20, s: 0.55, v: 0.55 })
/** 透明度 0-1，仅在 showAlpha 时参与输出 */
const alpha = ref(1)
const hexInput = ref('')

/** 浏览器是否支持 EyeDropper（Chromium 95+ 才有） */
const eyedropperSupported = ref(false)
onMounted(() => {
  eyedropperSupported.value = typeof window !== 'undefined' && 'EyeDropper' in window
})

const setOpen = (next: boolean) => {
  if (props.disabled || open.value === next) return
  open.value = next
  if (next) {
    const hsv = hexToHsv(props.modelValue) ?? { h: 20, s: 0.55, v: 0.55 }
    draft.value = hsv
    alpha.value = hexToAlpha(props.modelValue)
    hexInput.value = props.modelValue || draftValue.value
    nextTick(() => floating.update())
  }
}

const floating = useFloating({
  reference: triggerRef,
  floating: panelRef,
  placement: 'bottom-start',
  visible: () => open.value,
  offset: 6,
})

const panelStyle = computed(() => floating.floatingStyle.value)

useClickOutside([triggerRef, panelRef], () => setOpen(false), () => open.value)
useEscapeKey(() => setOpen(false), () => open.value)

const draftHex = computed(() => hsvToHex(draft.value))

/** 实际输出的颜色：开了 showAlpha 就是 #rrggbbaa */
const draftValue = computed(() =>
  props.showAlpha ? withAlpha(draftHex.value, alpha.value) : draftHex.value,
)

/** 拖动 SV 面板 */
let dragging = false

const updateSV = (event: PointerEvent) => {
  const el = svRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const s = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
  const v = 1 - Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
  draft.value = { ...draft.value, s, v }
  hexInput.value = draftValue.value
}

const onSvDown = (event: PointerEvent) => {
  event.preventDefault()
  dragging = true
  updateSV(event)
  window.addEventListener('pointermove', onSvMove)
  window.addEventListener('pointerup', onSvUp, { once: true })
}

const onSvMove = (event: PointerEvent) => {
  if (dragging) updateSV(event)
}

const onSvUp = () => {
  dragging = false
  window.removeEventListener('pointermove', onSvMove)
}

const onHueInput = (event: Event) => {
  const h = Number((event.target as HTMLInputElement).value)
  draft.value = { ...draft.value, h }
  hexInput.value = draftValue.value
}

const onAlphaInput = (event: Event) => {
  alpha.value = Number((event.target as HTMLInputElement).value) / 100
  hexInput.value = draftValue.value
}

const pickPreset = (hex: string) => {
  const hsv = hexToHsv(hex)
  if (hsv) draft.value = hsv
  const value = props.showAlpha ? withAlpha(hex, alpha.value) : hex
  hexInput.value = value
  commit(value)
}

const commit = (hex?: string, closePanel = true) => {
  const value = hex ?? draftValue.value
  emit('update:modelValue', value)
  emit('change', value)
  if (closePanel) setOpen(false)
}

/** 吸管取色：调用浏览器 EyeDropper，用户取消时静默返回 */
const pickWithEyedropper = async () => {
  const ctor = (
    window as unknown as {
      EyeDropper?: new () => { open: () => Promise<{ sRGBHex?: string }> }
    }
  ).EyeDropper
  if (!ctor) return
  try {
    const result = await new ctor().open()
    const hex = result?.sRGBHex
    const hsv = hex ? hexToHsv(hex) : null
    if (!hex || !hsv) return
    draft.value = hsv
    const value = props.showAlpha ? withAlpha(hex, alpha.value) : hex
    hexInput.value = value
    emit('update:modelValue', value)
    emit('change', value)
  } catch {
    /* 用户按 Esc 取消取色 */
  }
}

const onHexInput = (event: Event) => {
  hexInput.value = (event.target as HTMLInputElement).value
}

const onHexCommit = () => {
  let v = hexInput.value.trim()
  if (!v.startsWith('#')) v = `#${v}`
  const hsv = hexToHsv(v)
  if (hsv) {
    draft.value = hsv
    if (props.showAlpha) {
      alpha.value = hexToAlpha(v)
      hexInput.value = withAlpha(hsvToHex(hsv), alpha.value)
    } else {
      hexInput.value = hsvToHex(hsv)
    }
  } else {
    hexInput.value = draftValue.value
  }
}

const clear = (event?: MouseEvent) => {
  event?.stopPropagation()
  emit('update:modelValue', '')
  emit('change', '')
  emit('clear')
}

const classes = computed(() =>
  join(
    b(),
    m(props.size),
    m(`status-${props.status}`),
    is('open', open.value),
    is('focused', focused.value),
    is('disabled', props.disabled),
    is('placeholder', !props.modelValue),
  ),
)

const svStyle = computed(() => ({
  background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, ${hsvToHex({ h: draft.value.h, s: 1, v: 1 })})`,
}))

const cursorStyle = computed(() => ({
  left: `${draft.value.s * 100}%`,
  top: `${(1 - draft.value.v) * 100}%`,
  background: draftHex.value,
  borderColor: isLightColor(draftHex.value) ? 'rgba(0,0,0,.45)' : 'rgba(255,255,255,.85)',
}))

const swatchStyle = computed(() =>
  props.modelValue
    ? { background: props.modelValue }
    : {
        background:
          'repeating-conic-gradient(var(--cgx-color-border) 0% 25%, transparent 0% 50%) 50% / 8px 8px',
      },
)

/** 透明度滑块的轨道：底层棋盘格 + 上层从透明到当前色 */
const alphaTrackStyle = computed(() => ({
  backgroundImage: `linear-gradient(to right, transparent, ${draftHex.value}), repeating-conic-gradient(var(--cgx-color-border) 0% 25%, transparent 0% 50%)`,
  backgroundSize: 'auto, 8px 8px',
}))

/** HEX 预览小方块：有透明度时也铺棋盘格 */
const hexPreviewStyle = computed(() => {
  if (!props.showAlpha) return { background: draftHex.value }
  const rgb = hexToRgb(draftHex.value)
  const solid = rgb
    ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha.value})`
    : draftHex.value
  return {
    backgroundImage: `linear-gradient(${solid}, ${solid}), repeating-conic-gradient(var(--cgx-color-border) 0% 25%, transparent 0% 50%)`,
    backgroundSize: 'auto, 8px 8px',
  }
})

/** 吸管按钮是否可用 */
const canUseEyedropper = computed(() => props.eyedropper && eyedropperSupported.value)

const onFocus = () => {
  focused.value = true
}
const onBlur = () => {
  focused.value = false
}

watch(
  () => props.modelValue,
  (v) => {
    if (!open.value) hexInput.value = v ?? ''
  },
)

defineExpose({ open: () => setOpen(true), close: () => setOpen(false) })
</script>

<template>
  <div
    v-bind="$attrs"
    ref="triggerRef"
    :class="classes"
    role="combobox"
    :aria-expanded="open"
    :aria-disabled="disabled || undefined"
    :tabindex="disabled ? -1 : 0"
    @click="setOpen(!open)"
    @focus="onFocus"
    @blur="onBlur"
    @keydown.enter.prevent="setOpen(!open)"
    @keydown.esc="setOpen(false)"
  >
    <span :class="e('swatch')" :style="swatchStyle" aria-hidden="true" />
    <span :class="e('value')">{{ modelValue || placeholder }}</span>

    <button
      v-if="clearable && modelValue && !disabled"
      type="button"
      :class="e('clear')"
      :aria-label="locale.clear"
      tabindex="-1"
      @mousedown.prevent
      @click="clear"
    >
      <CgxIcon name="close" :size="11" :stroke-width="2.4" />
    </button>

    <input v-if="name" type="hidden" :name="name" :value="modelValue" />
  </div>

  <Teleport to="body">
    <transition name="cgx-zoom">
      <div v-if="open" ref="panelRef" :class="b('panel')" :style="panelStyle" @click.stop>
        <div
          ref="svRef"
          :class="b('sv')"
          :style="svStyle"
          @pointerdown="onSvDown"
        >
          <span :class="b('cursor')" :style="cursorStyle" />
        </div>

        <div :class="b('hue')">
          <input
            type="range"
            min="0"
            max="359"
            :value="Math.round(draft.h)"
            :class="b('hue-input')"
            :aria-label="locale.hue"
            @input="onHueInput"
          />
        </div>

        <div v-if="showAlpha" :class="b('alpha')">
          <input
            type="range"
            min="0"
            max="100"
            :value="Math.round(alpha * 100)"
            :class="[b('hue-input'), b('alpha-input')]"
            :style="alphaTrackStyle"
            :aria-label="locale.alpha"
            @input="onAlphaInput"
          />
        </div>

        <div v-if="showInput || canUseEyedropper" :class="b('hex')">
          <template v-if="showInput">
            <span :class="b('hex-preview')" :style="hexPreviewStyle" />
            <input
              :class="b('hex-input')"
              :value="hexInput"
              spellcheck="false"
              :aria-label="locale.hexColor"
              @input="onHexInput"
              @blur="onHexCommit"
              @keydown.enter.prevent="onHexCommit"
            />
          </template>
          <button
            v-if="canUseEyedropper"
            type="button"
            :class="b('eyedropper')"
            :title="locale.eyedropper"
            :aria-label="locale.eyedropper"
            @click.stop="pickWithEyedropper"
          >
            <CgxIcon name="pipette" :size="13" :stroke-width="1.9" />
          </button>
        </div>

        <div v-if="presets.length" :class="b('presets')">
          <button
            v-for="hex in presets"
            :key="hex"
            type="button"
            :class="b('preset')"
            :style="{ background: hex }"
            :aria-label="hex"
            :title="hex"
            @click="pickPreset(hex)"
          />
        </div>

        <div :class="b('scale')">
          <button
            v-for="hex in toneScale(draftHex, 6)"
            :key="hex"
            type="button"
            :class="b('scale-item')"
            :style="{ background: hex }"
            :title="hex"
            @click="pickPreset(hex)"
          />
        </div>

        <footer :class="b('footer')">
          <button type="button" :class="b('cancel')" @click="setOpen(false)">{{ locale.cancel }}</button>
          <button type="button" :class="b('confirm')" @click="commit()">{{ locale.confirm }}</button>
        </footer>
      </div>
    </transition>
  </Teleport>
</template>

<style>
.cgx-color-picker {
  --cgx-color-picker-border: var(--cgx-color-border);

  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: var(--cgx-control-height-md);
  padding: 0 10px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-md);
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-picker-border);
  border-radius: var(--cgx-radius-md);
  cursor: pointer;
  outline: none;
  transition: border-color var(--cgx-duration-fast) var(--cgx-ease),
    box-shadow var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-color-picker:hover:not(.cgx-is-disabled) {
  border-color: var(--cgx-color-border-strong);
}

.cgx-color-picker.cgx-is-open,
.cgx-color-picker.cgx-is-focused {
  border-color: var(--cgx-color-primary);
  box-shadow: 0 0 0 var(--cgx-focus-ring-width) var(--cgx-color-primary-soft);
}

.cgx-color-picker.cgx-is-disabled {
  background: var(--cgx-color-surface-2);
  opacity: 0.66;
  cursor: not-allowed;
}

.cgx-color-picker--status-error {
  --cgx-color-picker-border: var(--cgx-color-danger);
}

.cgx-color-picker__swatch {
  flex: none;
  width: 18px;
  height: 18px;
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-sm);
  box-shadow: var(--cgx-shadow-inset);
}

.cgx-color-picker__value {
  flex: 1;
  min-width: 0;
  padding: 8px 0;
  font-family: var(--cgx-font-mono);
  font-size: var(--cgx-font-size-sm);
  text-transform: lowercase;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cgx-color-picker.cgx-is-placeholder .cgx-color-picker__value {
  font-family: var(--cgx-font-body);
  color: var(--cgx-color-text-3);
}

.cgx-color-picker__clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 15px;
  height: 15px;
  padding: 0;
  color: var(--cgx-color-text-3);
  background: var(--cgx-color-surface-2);
  border: 0;
  border-radius: 50%;
  cursor: pointer;
}

.cgx-color-picker__clear:hover {
  color: var(--cgx-color-danger);
  background: var(--cgx-color-danger-soft);
}

.cgx-color-picker--sm {
  min-height: var(--cgx-control-height-sm);
  padding: 0 8px;
}
.cgx-color-picker--lg {
  min-height: var(--cgx-control-height-lg);
  padding: 0 12px;
}

/* ---- 面板 ---- */
.cgx-color-picker__panel {
  z-index: var(--cgx-z-dropdown);
  width: 232px;
  padding: 10px;
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  box-shadow: var(--cgx-shadow-lg);
}

.cgx-color-picker__sv {
  position: relative;
  width: 100%;
  height: 128px;
  border-radius: var(--cgx-radius-sm);
  cursor: crosshair;
  touch-action: none;
}

.cgx-color-picker__cursor {
  position: absolute;
  width: 12px;
  height: 12px;
  border: 2px solid #fff;
  border-radius: 50%;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.25);
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.cgx-color-picker__hue {
  margin-top: 10px;
}

.cgx-color-picker__alpha {
  margin-top: 10px;
}

.cgx-color-picker__hue-input {
  width: 100%;
  height: 10px;
  margin: 0;
  padding: 0;
  appearance: none;
  background: linear-gradient(
    to right,
    #f00 0%,
    #ff0 17%,
    #0f0 33%,
    #0ff 50%,
    #00f 67%,
    #f0f 83%,
    #f00 100%
  );
  border-radius: var(--cgx-radius-full);
  outline: none;
  cursor: pointer;
}

.cgx-color-picker__hue-input::-webkit-slider-thumb {
  appearance: none;
  width: 14px;
  height: 14px;
  background: var(--cgx-color-surface);
  border: 2px solid var(--cgx-color-text-2);
  border-radius: 50%;
  box-shadow: var(--cgx-shadow-xs);
}

.cgx-color-picker__hue-input::-moz-range-thumb {
  width: 12px;
  height: 12px;
  background: var(--cgx-color-surface);
  border: 2px solid var(--cgx-color-text-2);
  border-radius: 50%;
}

.cgx-color-picker__hex {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-top: 10px;
  padding: 4px 8px;
  background: var(--cgx-color-surface-2);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-sm);
}

.cgx-color-picker__hex-preview {
  flex: none;
  width: 14px;
  height: 14px;
  border-radius: 3px;
  box-shadow: var(--cgx-shadow-inset);
}

.cgx-color-picker__hex-input {
  flex: 1;
  min-width: 0;
  padding: 2px 0;
  font-family: var(--cgx-font-mono);
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text);
  background: transparent;
  border: 0;
  outline: none;
}

.cgx-color-picker__eyedropper {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  padding: 0;
  margin-left: auto;
  color: var(--cgx-color-text-3);
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: var(--cgx-radius-sm);
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-color-picker__eyedropper:hover {
  color: var(--cgx-color-primary);
  background: var(--cgx-color-primary-soft);
}

.cgx-color-picker__presets {
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  gap: 4px;
  margin-top: 10px;
}

.cgx-color-picker__preset {
  aspect-ratio: 1 / 1;
  padding: 0;
  border: 1px solid var(--cgx-color-border);
  border-radius: 3px;
  cursor: pointer;
  transition: transform var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-color-picker__preset:hover {
  transform: scale(1.18);
}

.cgx-color-picker__scale {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 3px;
  margin-top: 6px;
}

.cgx-color-picker__scale-item {
  height: 12px;
  padding: 0;
  border: 0;
  border-radius: 2px;
  cursor: pointer;
}

.cgx-color-picker__footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px solid var(--cgx-color-border);
}

.cgx-color-picker__cancel,
.cgx-color-picker__confirm {
  padding: 3px 12px;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-xs);
  letter-spacing: 0.04em;
  border-radius: var(--cgx-radius-full);
  cursor: pointer;
}

.cgx-color-picker__cancel {
  color: var(--cgx-color-text-2);
  background: transparent;
  border: 1px solid var(--cgx-color-border);
}

.cgx-color-picker__cancel:hover {
  background: var(--cgx-color-surface-hover);
}

.cgx-color-picker__confirm {
  color: var(--cgx-color-text-inverse);
  background: var(--cgx-color-primary);
  border: 1px solid var(--cgx-color-primary);
}

.cgx-color-picker__confirm:hover {
  background: var(--cgx-color-primary-hover);
}
</style>
