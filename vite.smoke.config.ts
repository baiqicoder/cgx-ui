import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url))

/** 仅用于 SSR 冒烟测试：把 scripts/smoke.ts 打成 node 可执行产物 */
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: { '@': r('./src') },
  },
  build: {
    ssr: r('./scripts/smoke.ts'),
    outDir: '.smoke',
    emptyOutDir: true,
    target: 'node18',
    minify: false,
  },
})
