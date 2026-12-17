<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import CgxAvatar from '../avatar/Avatar.vue'

defineOptions({ name: 'CgxComment' })

const props = withDefaults(
  defineProps<{
    author?: string
    avatar?: string
    content?: string
    /** 时间文本，直接显示（组件不做格式化） */
    datetime?: string
    /** 嵌套层级，用于缩进与左边线 */
    depth?: number
    /** 楼主高亮 */
    highlighted?: boolean
    size?: 'sm' | 'md'
    /** 头像大小 */
    avatarSize?: number | string
    bordered?: boolean
  }>(),
  { depth: 0, size: 'md', bordered: true },
)

const { b, e, m, is, join } = useNamespace('comment')
const { locale } = useLocale()

const classes = computed(() =>
  join(b(), m(props.size), is('nested', props.depth > 0), is('bordered', props.bordered)),
)

const style = computed(() => ({
  // 嵌套最多缩进 4 层，再深就靠左边线区分，避免内容被挤没
  '--cgx-comment-depth': String(Math.min(props.depth, 4)),
}))
</script>

<template>
  <article :class="classes" :style="style">
    <div :class="e('avatar')">
      <slot name="avatar">
        <CgxAvatar :src="avatar" :alt="author" :size="avatarSize ?? (size === 'sm' ? 'sm' : 'md')" />
      </slot>
    </div>

    <div :class="e('main')">
      <header :class="e('header')">
        <slot name="author">
          <span :class="join(e('author'), is('highlighted', highlighted))">
            {{ author }}
          </span>
        </slot>
        <span v-if="highlighted" :class="e('badge')">{{ locale.posterBadge }}</span>

        <slot name="datetime">
          <time v-if="datetime" :class="e('datetime')">{{ datetime }}</time>
        </slot>
      </header>

      <div :class="e('content')">
        <slot>{{ content }}</slot>
      </div>

      <footer v-if="$slots.actions" :class="e('actions')">
        <slot name="actions" />
      </footer>

      <div v-if="$slots.default" :class="e('children')">
        <slot />
      </div>
    </div>
  </article>
</template>

<style>
.cgx-comment {
  display: flex;
  gap: var(--cgx-space-3);
  padding: var(--cgx-space-4) 0;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-md);
  color: var(--cgx-color-text-2);
}

.cgx-comment.cgx-is-bordered {
  border-bottom: 1px solid var(--cgx-color-border);
}

.cgx-comment:last-child {
  border-bottom: 0;
}

.cgx-comment__avatar {
  flex: none;
}

.cgx-comment__main {
  flex: 1;
  min-width: 0;
}

.cgx-comment__header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 4px;
}

.cgx-comment__author {
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-sm);
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--cgx-color-text);
}

.cgx-comment__author.cgx-is-highlighted {
  color: var(--cgx-color-primary);
}

.cgx-comment__badge {
  padding: 0 5px;
  font-size: 10px;
  line-height: 15px;
  color: var(--cgx-color-primary);
  background: var(--cgx-color-primary-soft);
  border: 1px solid var(--cgx-color-primary-border);
  border-radius: var(--cgx-radius-sm);
}

.cgx-comment__datetime {
  margin-left: auto;
  font-family: var(--cgx-font-mono);
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
  font-variant-numeric: tabular-nums;
}

.cgx-comment__content {
  font-size: var(--cgx-font-size-md);
  line-height: 1.7;
  color: var(--cgx-color-text-2);
  word-break: break-word;
}

.cgx-comment__actions {
  display: flex;
  align-items: center;
  gap: var(--cgx-space-3);
  margin-top: 6px;
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
}

/* 子评论：左侧竖线 + 缩进 */
.cgx-comment__children {
  margin-top: var(--cgx-space-2);
  padding-left: var(--cgx-space-3);
  border-left: 2px solid var(--cgx-color-border);
}

.cgx-comment--sm {
  gap: var(--cgx-space-2);
  padding: var(--cgx-space-3) 0;
  font-size: var(--cgx-font-size-sm);
}

.cgx-comment--sm .cgx-comment__content {
  font-size: var(--cgx-font-size-sm);
}

/* 深层嵌套时收窄间距，防止内容区被吃掉 */
.cgx-comment.cgx-is-nested {
  padding: var(--cgx-space-3) 0;
}
</style>
