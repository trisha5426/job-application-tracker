import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // In development the React app runs on 5173 and forwards /api to the
    // Express server on 5000, so the frontend never hard-codes a host.
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
})
