"use client"

/* Exact approved images are served unchanged by the static export. */
/* eslint-disable @next/next/no-img-element */
import { useState } from "react"
import { assetUrl } from "@/lib/assets"
import { PROJECTS, type Project } from "@/lib/data/projects"
import styles from "./ProjectsSection.module.css"

const projects: readonly Project[] = PROJECTS
const number = (index: number) => String(index + 1).padStart(2, "0")

/**
 * The numbered project list and, on wide screens with a pointer that hovers, the sticky preview.
 * The row under the pointer or with keyboard focus becomes the active one; the first row is active
 * at first, also without JavaScript. On touch and narrow screens the preview is hidden by CSS and
 * each row shows its own image instead.
 */
export default function WorkIndex() {
  const [active, setActive] = useState(0)
  const current = projects[active]

  return (
    <div className={styles.work}>
      {/* role="list": WebKit drops the list role of an unstyled list for VoiceOver. */}
      <ol role="list" className={styles.list}>
        {projects.map((project, index) => (
          <li
            key={project.id}
            className={styles.row}
            data-active={index === active ? "" : undefined}
            onPointerEnter={() => setActive(index)}
            // React's onFocus bubbles: the title link and the secondary links both activate the row.
            onFocus={() => setActive(index)}
          >
            {/* The ordered list already numbers the rows for assistive technology. */}
            <span className={styles.number} aria-hidden="true">
              {number(index)}
            </span>
            <div className={styles.body}>
              <h3 className={styles.title}>
                {/* Its ::after covers the whole row: one link for the row, with no nested links. */}
                <a className={styles.mainLink} href={project.href} target="_blank" rel="noopener noreferrer">
                  {project.title}
                </a>
              </h3>
              <p className={styles.category}>{project.category}</p>
              <p className={styles.description}>{project.description}</p>
              {project.links.length > 0 && (
                <p className={styles.links}>
                  {project.links.map(link => (
                    <a
                      key={link.href}
                      className={styles.link}
                      href={link.href}
                      // Several rows have a "Code" link: the project name tells them apart in a
                      // screen reader's list of links. The name starts with the visible label.
                      aria-label={`${link.label} for ${project.title}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {link.label}
                      <span aria-hidden="true"> ↗</span>
                    </a>
                  ))}
                </p>
              )}
            </div>
            <span className={styles.arrow} aria-hidden="true">
              ↗
            </span>
            <RowImage project={project} />
          </li>
        ))}
      </ol>
      {/* A visual echo of the active row: its image and title are already in the list. */}
      <div className={styles.preview} aria-hidden="true">
        <div className={styles.frame}>
          {projects.map((project, index) => (
            <ProjectPicture key={project.id} project={project} alt="" active={index === active} />
          ))}
        </div>
        <p className={styles.caption}>
          {number(active)} · {current.title}
        </p>
      </div>
    </div>
  )
}

/** Shown only on touch and narrow screens, where there is no preview. */
function RowImage({ project }: { project: Project }) {
  return (
    <div className={styles.rowImage}>
      <ProjectPicture project={project} alt={project.alt} />
    </div>
  )
}

/**
 * One project image, used by both the row and the preview. Both pick the same file at every screen
 * width, so the hidden one never adds a download, even when lazy loading is off (no JavaScript).
 */
function ProjectPicture({ project, alt, active }: { project: Project; alt: string; active?: boolean }) {
  const image = (
    <img
      src={assetUrl(project.image)}
      width={project.width}
      height={project.height}
      alt={alt}
      loading="lazy"
      decoding="async"
      data-active={active ? "" : undefined}
    />
  )
  return project.mobileImage ? (
    <picture>
      <source media="(max-width: 800px)" srcSet={assetUrl(project.mobileImage)} />
      {image}
    </picture>
  ) : (
    image
  )
}
