import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Writes sw.js after each build, so the whole site is saved on a visitor's device and opens with no internet.
// The list and version update by themselves, so nothing here needs changing when the site does.
function offline() {
  return {
    name: 'offline',
    apply: 'build',
    closeBundle() {
      const top = readdirSync('dist').filter((f) => /\.webp$|^favicon\.png$|^apple-touch-icon\.png$|^icon-\d+\.png$|\.webmanifest$/.test(f))
      const assets = readdirSync('dist/assets').filter((f) => !/archivo-(extra|vietnamese|latin-ext)/.test(f)).map((f) => 'assets/' + f)
      const files = ['index.html', ...top, ...assets]
      const hash = createHash('sha1')
      files.forEach((f) => hash.update(readFileSync('dist/' + f)))
      const list = ['/', ...files.slice(1).map((f) => '/' + f)]
      writeFileSync('dist/sw.js', readFileSync('sw.template.js', 'utf8').replace('__VERSION__', hash.digest('hex').slice(0, 10)).replace('__FILES__', JSON.stringify(list)))
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), offline()],
})
