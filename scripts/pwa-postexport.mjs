// Post-export step for the Windows PWA: links the manifest, registers the service worker
// and stamps the cache name. Run after `expo export --platform web --output-dir dist-web`.
import { readFileSync, writeFileSync } from 'node:fs'

const dir = 'dist-web'
const build = Date.now().toString(36)

const indexPath = `${dir}/index.html`
let html = readFileSync(indexPath, 'utf8')
if (!html.includes('manifest.webmanifest')) {
  html = html.replace(
    '</head>',
    `<link rel="manifest" href="/manifest.webmanifest"/><meta name="theme-color" content="#057978"/><link rel="apple-touch-icon" href="/icon-192.png"/></head>`,
  )
  html = html.replace(
    '</body>',
    `<script>if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js')})}</script></body>`,
  )
  writeFileSync(indexPath, html)
}

const swPath = `${dir}/sw.js`
writeFileSync(swPath, readFileSync(swPath, 'utf8').replace('__BUILD__', build))
console.log(`PWA ready in ${dir} (build ${build})`)
