import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'

const types = { '.mp4': 'video/mp4', '.vtt': 'text/vtt; charset=utf-8', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.xml': 'application/xml', '.zip': 'application/zip' }

export function createPreviewServer(directory, mount = '/') {
  const root = path.resolve(directory)
  if (!/^\/(?:[a-z0-9_-]+\/)*$/iu.test(mount)) throw new TypeError('Preview prefix must be a path ending in /')
  return createServer(async (request,response) => {
    if (!['GET','HEAD'].includes(request.method)) { response.writeHead(405,{Allow:'GET, HEAD'}).end(); return }
    let file
    let code = 200
    let entry
    try {
      const requested = decodeURIComponent(new URL(request.url,'http://localhost').pathname)
      if (requested === '/' && mount !== '/') { response.writeHead(302,{Location:mount}).end(); return }
      if (!requested.startsWith(mount) || requested.includes('\\') || requested.includes('\0')) throw new URIError('Invalid path')
      file = path.resolve(root, './'+requested.slice(mount.length))
      const relative = path.relative(root,file)
      if (relative === '..' || relative.startsWith('..'+path.sep) || path.isAbsolute(relative)) throw new URIError('Outside preview directory')
      entry = await stat(file)
      if (entry.isDirectory()) { file=path.join(file,'index.html'); entry=await stat(file) }
      if (!entry.isFile()) throw new URIError('File unavailable')
    } catch {
      code = 404
      file = path.join(root,'404.html')
      try { entry = await stat(file) } catch { response.writeHead(404).end('Build the website first.'); return }
    }
    const partial = code===200 && file.endsWith('.mp4') && /^bytes=(\d+)-(\d*)$/.exec(request.headers.range || '')
    const start = partial ? Number(partial[1]) : 0
    const end = partial && partial[2] ? Math.min(Number(partial[2]),entry.size-1) : entry.size-1
    if (partial && (start > end || start >= entry.size)) {
      response.writeHead(416,{'Content-Range':'bytes */'+entry.size}).end()
      return
    }
    response.writeHead(partial ? 206 : code,{
      ...(file.endsWith('.mp4') ? {'Accept-Ranges':'bytes'} : {}),
      ...(partial ? {'Content-Range':'bytes '+start+'-'+end+'/'+entry.size} : {}),
      'Content-Type':types[path.extname(file)] ?? 'application/octet-stream',
      'Content-Length':partial ? end-start+1 : entry.size,
      'X-Content-Type-Options':'nosniff',
      'Cache-Control':'no-store'
    })
    if (request.method === 'HEAD') { response.end(); return }
    const stream = createReadStream(file,partial ? {start,end} : undefined)
    response.on('close',()=>stream.destroy())
    stream.on('error',()=>response.destroy())
    stream.pipe(response)
  })
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  const remote = process.argv.includes('--remote')
  const root = fileURLToPath(new URL(remote?'../dist-remote/':'../dist/',import.meta.url))
  const mount = process.env.OOO_PREVIEW_PREFIX ?? (remote ? '/ooo-site/' : '/')
  const port = Number(process.env.OOO_PREVIEW_PORT ?? 4173)
  const server = createPreviewServer(root,mount)
  server.listen(port,'127.0.0.1',()=>console.log(`oOo preview http://127.0.0.1:${server.address().port}${mount}`))
}
