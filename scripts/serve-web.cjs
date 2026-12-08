const http = require('http'), fs = require('fs'), path = require('path')
const D = path.join(__dirname, '..', 'dist-web')
const T = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' }
http.createServer((q, r) => {
  let f = path.join(D, decodeURIComponent(q.url.split('?')[0]))
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(D, 'index.html')
  r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' })
  fs.createReadStream(f).pipe(r)
}).listen(5055)
