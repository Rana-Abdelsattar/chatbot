import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs'

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);
const backendPath = path.resolve(dirname, '../backend')
export default defineConfig({
  plugins: [react()],
   server: {
    port: 5173,
    // https: {
    //   key: fs.readFileSync(path.join(backendPath, 'key.pem')),
    //   cert: fs.readFileSync(path.join(backendPath, 'cert.pem'))
    // }, 
    // proxy: {
    //   '/api': 'https://localhost:7000',
    //   '/User': 'https://localhost:7000'
    // },
    strictPort: true,
    cors: true
  }
})
