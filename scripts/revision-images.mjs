// Rebuilds the two Raycast project screenshots from the originals in docs/design-handoff/.
// (The v10 Journey images it also made were retired with the Lens redesign.)
import sharp from "sharp"
import { readFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"

const design = new URL("../docs/design-handoff/", import.meta.url)
const output = new URL("../public/assets/images/", import.meta.url)

// The original Raycast captures include background beyond the app windows.
// Reframe the real UI at 8:5, retaining a small margin around the windows.
const crops = [
  { source: "palette-colors", target: "palette", left: 210, top: 130, width: 1584, height: 990, outputWidth: 1200 },
  { source: "color-picker", target: "picker", left: 205, top: 126, width: 1592, height: 995, outputWidth: 880 },
]
for (const { source, target, outputWidth, ...crop } of crops) {
  const input = new URL(`assets/originals/${source}-original.png`, design)
  const result = await sharp(await readFile(input))
    .extract(crop)
    .resize(outputWidth)
    .webp({ quality: 90 })
    .toFile(fileURLToPath(new URL(`project-${target}-v12.webp`, output)))
  console.log(`${target}: ${result.width}×${result.height}, ${result.size} bytes`)
}
