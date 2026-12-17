<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { CAROUSEL_CONTEXT_KEY, nextCarouselUid } from './context'

defineOptions({ name: 'CgxCarouselItem' })

const props = withDefaults(
  defineProps<{
    /** 点击是否跳转 */
    href?: string
  }>(),
  {},
)

const emit = defineEmits<{ (e: 'click', event: MouseEvent): void }>()

const { b, is, join } = useNamespace('carousel-item')
const { locale, t } = useLocale()
const carousel = inject(CAROUSEL_CONTEXT_KEY, null)

const uid = nextCarouselUid()
const index = ref(-1)

onMounted(() => {
  if (carousel) index.value = carousel.register(uid)
})
onBeforeUnmount(() => {
  carousel?.unregister(uid)
})

const active = computed(() => carousel?.active.value === index.value)

const classes = computed(() => join(b(), is('active', active.value)))

/** 读屏用：第 N 张，共 M 张 */
const label = computed(() => {
  const total = carousel?.count.value ?? 0
  if (index.value < 0 || !total) return undefined
  return t(locale.value.carouselStatus, { index: index.value + 1, total: total })
})
</script>

<template>
  <div
    :class="classes"
    role="group"
    aria-roledescription="slide"
    :aria-label="label"
    :aria-hidden="active ? undefined : 'true'"
    :inert="active ? undefined : true"
  >
    <a v-if="href" :href="href" :class="b('link')" @click="emit('click', $event)">
      <slot />
    </a>
    <slot v-else />
  </div>
</template>

<style>
.cgx-carousel-item {
  position: relative;
  flex: 0 0 100%;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.cgx-carousel-item > * {
  width: 100%;
  height: 100%;
}

.cgx-carousel-item img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cgx-carousel-item__link {
  display: block;
  width: 100%;
  height: 100%;
  text-decoration: none;
  color: inherit;
}
</style>
