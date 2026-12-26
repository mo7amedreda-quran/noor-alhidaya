import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'

const root = '/downloads/noor-alhidayah/dist'
const prefix = '/noor-alhidaya'
const port = Number(process.env.PORT ?? 4230)

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain; charset=utf-8',
}

http
  .createServer((req, res) => {
    let urlPath = decodeURIComponent((req.url ?? '/').split('?')[0])
    if (urlPath.startsWith(prefix)) urlPath = urlPath.slice(prefix.length)
    if (urlPath === '' || urlPath === '/') urlPath = '/index.html'
    const file = path.join(root, urlPath)
    fs.readFile(file, (error, data) => {
      if (error) {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
        res.end('not found: ' + urlPath)
        return
      }
      res.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream' })
      res.end(data)
    })
  })
  .listen(port, '127.0.0.1', () => console.log('serving on', port))
