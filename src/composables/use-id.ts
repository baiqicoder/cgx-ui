let seed = 0

/** 稳定的自增 id（SSR 安全：只在客户端调用时递增） */
export function useId(prefix = 'cgx') {
  seed += 1
  return `${prefix}-id-${seed}`
}

/** 生成不重复的字符串 id（用于 a11y 的 aria-controls 等） */
export const nextId = (prefix = 'cgx') => useId(prefix)
