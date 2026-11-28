import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // The workflow supplies a repo-relative base path for GitHub Pages builds.
})
