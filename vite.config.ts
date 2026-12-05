import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// AI 写文件时会在目标旁边创建 `.xxx.<id>.tmpdir` 临时目录再替换原文件，
// Vite 的文件监视器尝试监视该临时目录会在 Windows 上触发
// "EBUSY: resource busy or locked" 并使 dev server 崩溃，因此让监视器跳过它们。
const tmpDirPattern = /(^|[\\/])\.[^\\/]*\.tmpdir([\\/]|$)/

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5210,
    strictPort: false,
    host: true,
    watch: {
      ignored: [tmpDirPattern],
    },
  },
})
