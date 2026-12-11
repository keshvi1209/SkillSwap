import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),tailwindcss(),],
  // Google sign-in and the backend's CORS only allow http://localhost:5173, so never
  // drift to 5174 when 5173 is busy: stop with "port in use" instead.
  server: { port: 5173, strictPort: true },
})
