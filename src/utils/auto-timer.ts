/**
 * 自动关闭计时器池，给 message / notification 这类「N 毫秒后自己消失」的浮层用。
 *
 * 比裸 setTimeout 多三件事：
 * 1. 可以 pause / resume —— 鼠标停在浮层上时暂停倒计时，移开继续；
 * 2. 手动关闭（或 closeAll）时能 clear，不会留下已经没人要的定时器；
 * 3. resume 用的是「剩余时间」而不是原始时长，移开鼠标不会重新数一遍。
 */
export interface AutoTimerPool {
  /** 开始倒计时（同一个 id 重复调用会先清掉上一次） */
  start(id: number, ms: number, onDone: () => void): void
  clear(id: number): void
  pause(): void
  resume(): void
  clearAll(): void
}

interface Entry {
  handle: ReturnType<typeof setTimeout> | null
  remaining: number
  startedAt: number
  onDone: () => void
}

export function createTimerPool(): AutoTimerPool {
  const entries = new Map<number, Entry>()
  let paused = false

  const arm = (id: number, entry: Entry) => {
    entry.startedAt = Date.now()
    entry.handle = setTimeout(() => {
      entries.delete(id)
      entry.onDone()
    }, entry.remaining)
  }

  const clearOne = (id: number) => {
    const entry = entries.get(id)
    if (!entry) return
    if (entry.handle) clearTimeout(entry.handle)
    entries.delete(id)
  }

  const pause = () => {
    if (paused) return
    paused = true
    const now = Date.now()
    for (const entry of entries.values()) {
      if (!entry.handle) continue
      clearTimeout(entry.handle)
      entry.handle = null
      entry.remaining = Math.max(0, entry.remaining - (now - entry.startedAt))
    }
  }

  const resume = () => {
    if (!paused) return
    paused = false
    for (const [id, entry] of entries) {
      if (!entry.handle) arm(id, entry)
    }
  }

  return {
    start(id, ms, onDone) {
      clearOne(id)
      if (!(ms > 0)) return
      const entry: Entry = { handle: null, remaining: ms, startedAt: 0, onDone }
      entries.set(id, entry)
      // 暂停期间新加的也先不启动，等 resume 一起开始
      if (!paused) arm(id, entry)
    },
    clear: clearOne,
    pause,
    resume,
    clearAll() {
      for (const entry of entries.values()) {
        if (entry.handle) clearTimeout(entry.handle)
      }
      entries.clear()
    },
  }
}
