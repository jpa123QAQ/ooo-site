import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = fileURLToPath(new URL(process.argv.includes('--remote')?'../dist-remote/':'../dist/',import.meta.url))
const port = Number(process.env.OOO_PREVIEW_PORT ?? 4173)
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.xml': 'application/xml', '.zip': 'application/zip' }

const server = createServer(async (request,response) => {
  if (!['GET','HEAD'].includes(request.method)) { response.writeHead(405,{Allow:'GET, HEAD'}).end(); return }
  let file
  let code = 200
  let entry
  try {
    const requested = decodeURIComponent(new URL(request.url,'http://localhost').pathname)
    if (requested.includes('\\') || requested.includes('\0')) throw new URIError('Invalid path')
    file = path.resolve(root, '.'+requested)
    const relative = path.relative(root,file)
    if (relative.startsWith('..') || path.isAbsolute(relative)) throw new URIError('Outside preview directory')
    entry = await stat(file)
    if (entry.isDirectory()) { file=path.join(file,'index.html'); entry=await stat(file) }
    if (!entry.isFile()) throw new URIError('File unavailable')
  } catch {
    code = 404
    file = path.join(root,'404.html')
    try { entry = await stat(file) } catch { response.writeHead(404).end('Build the website first.'); return }
  }
  response.writeHead(code,{
    'Content-Type':types[path.extname(file)] ?? 'application/octet-stream',
    'Content-Length':entry.size,
    'X-Content-Type-Options':'nosniff',
    'Cache-Control':'no-store'
  })
  if (request.method === 'HEAD') { response.end(); return }
  const stream = createReadStream(file)
  response.on('close',()=>stream.destroy())
  stream.on('error',()=>response.destroy())
  stream.pipe(response)
})
server.listen(port,'127.0.0.1', ()=>console.log(`oOo preview http://127.0.0.1:${server.address().port}`))

export default server
