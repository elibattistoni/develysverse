import { createServer } from "node:http"
import { readFile, stat } from "node:fs/promises"
import { resolve, extname, sep } from "node:path"

const root = resolve("out")
const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".webmanifest": "application/manifest+json",
}
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname)
    let file = resolve(root, pathname.slice(1) || "index.html")
    if (file !== root && !file.startsWith(root + sep)) {
      res.writeHead(403).end()
      return
    }
    const info = await stat(file)
    if (info.isDirectory()) file = resolve(file, "index.html")
    const data = await readFile(file)
    res.writeHead(200, {
      "Content-Type": mime[extname(file)] || "application/octet-stream",
      "Cache-Control": "no-store",
    })
    res.end(data)
  } catch {
    res.writeHead(404).end("Not found")
  }
})
server.listen(Number(process.env.PORT || 4173), "127.0.0.1", () =>
  console.log("Static preview: http://127.0.0.1:" + (process.env.PORT || 4173)),
)
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => server.close())
