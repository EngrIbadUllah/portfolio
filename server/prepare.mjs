import { renameSync } from 'node:fs'
// The function inserts only visible content into this shell at request time.
renameSync('dist/index.html', 'server/shell.html')
