import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig({
  plugins: [
    vue(),
    dts({
      include: ['src'],
      tsconfigPath: './tsconfig.json',
      insertTypesEntry: true,
      rollupTypes: false,
      logLevel: 'warn',
    }),
  ],
  resolve: {
    alias: {
      '@': r('./src'),
      'cgx-ui': r('./src/index.ts'),
    },
  },
  build: {
    target: 'es2019',
    cssCodeSplit: false,
    sourcemap: true,
    lib: {
      entry: r('./src/index.ts'),
      name: 'CgxUI',
      formats: ['es', 'umd'],
      fileName: (format) => (format === 'es' ? 'cgx-ui.js' : 'cgx-ui.umd.cjs'),
      cssFileName: 'cgx-ui',
    },
    rollupOptions: {
      external: ['vue'],
      output: {
        exports: 'named',
        globals: { vue: 'Vue' },
        assetFileNames: (asset) =>
          asset.names?.[0]?.endsWith('.css') ? 'cgx-ui.css' : 'assets/[name][extname]',
      },
    },
  },
})
