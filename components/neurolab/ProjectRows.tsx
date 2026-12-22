import { NEUROLAB_KINDS, type NeuroLabProject } from "@/lib/data/neurolab"
import { DRAWINGS, LENS_VIEW_BOX } from "./drawings"
import styles from "./ProjectRows.module.css"

/** The projects of the NeuroLab page, one row each: the lens, the question and the evidence. */
export default function ProjectRows({ projects }: { projects: readonly NeuroLabProject[] }) {
  return (
    <div className={styles.rows}>
      {projects.map((project, index) => {
        const number = String(index + 1).padStart(2, "0")
        const drawing = DRAWINGS[project.id]
        return (
          <article key={project.id} className={styles.row} aria-labelledby={`${project.id}-h`}>
            {drawing ? (
              <div className={styles.lens}>
                <svg viewBox={LENS_VIEW_BOX} role="img" aria-label={drawing.label}>
                  {drawing.shapes}
                </svg>
              </div>
            ) : (
              <div className={`${styles.lens} ${styles.empty}`} aria-hidden="true">
                {number}
              </div>
            )}
            <div className={styles.main}>
              <p className={styles.kind}>
                {number} · {NEUROLAB_KINDS[project.kind].name}
              </p>
              <h2 id={`${project.id}-h`} className={styles.heading}>
                <span className={styles.name}>{project.name}</span>{" "}
                <span className={styles.question}>{project.question}</span>
              </h2>
              <p className={styles.does}>{project.does}</p>
              <p className={styles.status}>{project.status}</p>
              {project.links && project.links.length > 0 && (
                <p className={styles.links}>
                  {project.links.map(link => (
                    <a
                      key={link.href}
                      href={link.href}
                      // The project name tells links with the same label apart in a list of links.
                      aria-label={`${link.label} for ${project.name}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {link.label} <span aria-hidden="true">↗</span>
                    </a>
                  ))}
                </p>
              )}
            </div>
            <dl className={styles.evidence}>
              <div>
                <dt>Shows</dt>
                <dd>{project.shows}</dd>
              </div>
              <div>
                <dt>Doesn’t show</dt>
                <dd>{project.doesNotShow}</dd>
              </div>
            </dl>
          </article>
        )
      })}
    </div>
  )
}
