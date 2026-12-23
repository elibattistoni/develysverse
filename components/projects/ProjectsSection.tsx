import NotesName from "@/components/notes/NotesName"
import { assetUrl } from "@/lib/assets"
import { doorLine, NEUROLAB, NEUROLAB_PROJECTS } from "@/lib/data/neurolab"
import { NOTES } from "@/lib/data/notes"
import { PROJECTS, PROJECTS_HEADING } from "@/lib/data/projects"
import { getNotes } from "@/lib/notes"
import Door from "./Door"
import WorkIndex from "./WorkIndex"
import styles from "./ProjectsSection.module.css"

export default function ProjectsSection({ className }: { className: string }) {
  const latestNote = getNotes().at(0)
  return (
    <section id="projects" className={`${className} ${styles.section}`} aria-labelledby="projects-h">
      <div className={styles.head}>
        <h2 id="projects-h" className={styles.heading}>
          {PROJECTS_HEADING.title}
        </h2>
        <p className={styles.count}>
          {PROJECTS.length} projects · {PROJECTS_HEADING.order}
        </p>
      </div>
      <WorkIndex />
      <section className={styles.doors} aria-label="Pages of their own">
        <Door
          label={NEUROLAB.door.label}
          title={NEUROLAB.name}
          open={
            NEUROLAB.doorOpen
              ? {
                  href: assetUrl(NEUROLAB.path),
                  description: NEUROLAB.door.description,
                  note: doorLine(NEUROLAB_PROJECTS),
                  disc: ["Look", "closer"],
                }
              : undefined
          }
        />
        {/* Opens by itself with the first note. */}
        <Door
          label={NOTES.door.label}
          title={<NotesName />}
          open={
            latestNote && {
              href: assetUrl(NOTES.path),
              description: NOTES.intro,
              note: `Latest: ${latestNote.title}`,
              disc: ["Read", "on"],
            }
          }
        />
      </section>
    </section>
  )
}
