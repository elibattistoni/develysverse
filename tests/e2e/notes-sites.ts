import { existsSync, readdirSync } from "node:fs"
import { NEUROLAB } from "../../lib/data/neurolab"

const port = Number(process.env.E2E_PORT || 4174)

/**
 * The two copies of the site with sample notes, served by scripts/serve-with-notes.mjs. Far from the
 * test port, so worktrees with ports next to each other don't collide.
 */
export const SITE_WITH_NOTES = {
  1: `http://127.0.0.1:${port + 100}`,
  3: `http://127.0.0.1:${port + 200}`,
} as const

/** How many real notes ./out was built with: the tests of the real site follow it. */
export const REAL_NOTES = existsSync("content/notes")
  ? readdirSync("content/notes").filter(file => file.endsWith(".md")).length
  : 0

/** Whether the NeuroLab door is open: the same setting for the real site and the copies. */
export const NEUROLAB_OPEN = NEUROLAB.doorOpen

/** The header menu of the real site. */
export const MENU = ["Work", "Expertise", "Journey", ...(REAL_NOTES >= 3 ? ["Notes"] : []), "Contact"]
