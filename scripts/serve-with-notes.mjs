// Builds a copy of the site that has notes, and serves it: node scripts/serve-with-notes.mjs <number> [folder]
// The end-to-end tests use it to check the pages while the real site may have no note yet. The copy
// treats the first <number> files of the folder (the sample notes) as real ones, in content/notes/.
// It lives in test-results/, never in out/, so nothing of it can be published.
import { spawnSync } from "node:child_process"
import { cpSync, mkdirSync, readdirSync, rmSync } from "node:fs"
import { join, resolve } from "node:path"

const count = Number(process.argv[2])
const source = resolve(process.argv[3] ?? "content/sample-notes")
const files = readdirSync(source)
  .filter(file => file.endsWith(".md"))
  .sort()
  .slice(0, count)
if (!Number.isInteger(count) || count < 1 || files.length !== count)
  throw new Error(`Give a number of notes from 1 up to the files in ${source}`)

const copy = resolve(`test-results/site-with-notes-${count}`)
rmSync(copy, { recursive: true, force: true })
mkdirSync(join(copy, "content/notes"), { recursive: true })
// Without node_modules: Node finds the project's own one, further up.
for (const item of ["app", "components", "hooks", "lib", "public", "next.config.mjs", "tsconfig.json"])
  cpSync(item, join(copy, item), { recursive: true, filter: path => !path.endsWith("__tests__") })
for (const file of files) cpSync(join(source, file), join(copy, "content/notes", file))

const next = resolve("node_modules/next/dist/bin/next")
const build = spawnSync(process.execPath, [next, "build"], { cwd: copy, stdio: "inherit" })
if (build.status !== 0) process.exit(build.status ?? 1)

process.chdir(copy)
await import("./serve-static.mjs")
