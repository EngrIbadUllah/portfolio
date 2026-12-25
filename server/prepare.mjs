import { renameSync } from 'node:fs'
import { build } from 'vite'
// Include the same React page in the function bundle for crawlers and no-JS visitors.
await build({
  configFile: false,
  publicDir: false,
  build: {
    ssr: 'src/renderProject.tsx',
    outDir: 'server/generated',
    emptyOutDir: true,
    assetsInlineLimit: 0,
    rolldownOptions: { output: { entryFileNames: 'render.mjs' } },
  },
})
renameSync('dist/index.html', 'server/shell.html')
