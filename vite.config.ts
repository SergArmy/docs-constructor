import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig({
  root: './',
  build: {
    target: 'esnext',
    minify: 'esbuild',
    cssCodeSplit: true,
    outDir: 'dist',
    lib: {
      entry: resolve(__dirname, 'src/docs-constructor.ts'),
      name: 'DocsConstructor',
      fileName: 'docs-constructor',
      formats: ['es', 'umd']
    },
    rollupOptions: {
      external: [],
      output: {
        globals: {},
        manualChunks: {
          'monaco': ['monaco-editor'],
          'd3': ['d3'],
          'ui': ['@shoelace-style/shoelace']
        }
      }
    }
  },
  server: {
    port: 3000,
    open: true
  },
  plugins: [],
  optimizeDeps: {
    include: ['lit', 'mobx', '@shoelace-style/shoelace']
  },
  css: {
    postcss: './postcss.config.js'
  }
})
