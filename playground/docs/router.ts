import { ref, readonly } from 'vue'

export type Route =
  | { name: 'home' }
  | { name: 'legacy' }
  | { name: 'memorial' }
  | { name: 'component'; id: string }

function parse(hash: string): Route {
  const path = hash.replace(/^#\/?/, '').trim()
  if (!path) return { name: 'home' }
  if (path === 'all') return { name: 'legacy' }
  if (path === 'memorial') return { name: 'memorial' }
  return { name: 'component', id: path }
}

const current = ref<Route>(parse(typeof location === 'undefined' ? '' : location.hash))

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => {
    current.value = parse(location.hash)
    // 切页后回到顶部
    document.querySelector('.doc-main')?.scrollTo({ top: 0 })
  })
}

export const route = readonly(current)

/** 跳转：id 为空回首页 */
export function go(id: string) {
  location.hash = id ? `#/${id}` : '#/'
}
