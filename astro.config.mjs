import { defineConfig } from 'astro/config'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import tailwind from '@tailwindcss/vite'

export default defineConfig({
  site: 'https://grwebsolutions.com.br',
  integrations: [react(), sitemap()],
  vite: { plugins: [tailwind()] },
  devToolbar: { enabled: false },
})
