import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss()
  ],
  server: {
    allowedHosts: [
      '365d-114-124-143-8.ngrok-free.app',
      '.ngrok-free.app', // opsional: izinkan semua subdomain ngrok-free.app saat dev
    ],
  },
})
