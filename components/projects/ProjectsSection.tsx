import { assetUrl } from "@/lib/assets"
import { doorLine, NEUROLAB, NEUROLAB_PROJECTS } from "@/lib/data/neurolab"
import { PROJECTS, PROJECTS_HEADING } from "@/lib/data/projects"
import Door from "./Door"
import WorkIndex from "./WorkIndex"
import styles from "./ProjectsSection.module.css"

export default function ProjectsSection({ className }: { className: string }) {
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
      <section aria-label="Pages of their own">
        <Door
          label={NEUROLAB.door.label}
          title={NEUROLAB.name}
          href={assetUrl(NEUROLAB.path)}
          description={NEUROLAB.door.description}
          note={doorLine(NEUROLAB_PROJECTS)}
          disc={["Look", "closer"]}
        />
      </section>
    </section>
  )
}
