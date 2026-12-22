"use client"

/* Exact approved images are served unchanged by the static export. */
/* eslint-disable @next/next/no-img-element */
import { useState } from "react"
import { assetUrl } from "@/lib/assets"
import { PROJECT_GROUPS, PROJECTS, type Project } from "@/lib/data/projects"
import styles from "./ProjectsSection.module.css"

const projects: readonly Project[] = PROJECTS

// The rows as shown: group by group, numbered across the groups.
const groups = PROJECT_GROUPS.map(group => ({
  ...group,
  projects: projects.filter(project => project.group === group.id),
})).filter(group => group.projects.length > 0)
const ordered = groups.flatMap(group => group.projects)

const number = (index: number) => String(index + 1).padStart(2, "0")

/** The screens with a preview; the stylesheet's two layouts use the same condition. */
const PREVIEW_MEDIA = "(width > 900px) and (hover: hover)"

/**
 * The grouped project list and, on wide screens with a pointer that hovers, the sticky preview.
 * The row under the pointer or with keyboard focus becomes the active one and stays so when the
 * pointer or focus leaves the list; the first row is active at first, also without JavaScript.
 * On touch and narrow screens the preview is hidden by CSS, and the first row of each group shows
 * its own image and full description instead.
 */
export default function WorkIndex() {
  const [active, setActive] = useState(0)

  return (
    <div className={styles.work}>
      <div>
        {groups.map(group => (
          <div key={group.id} className={styles.group}>
            <div className={styles.groupHead}>
              <h3 id={`${group.id}-h`} className={styles.groupName}>
                {group.name}
              </h3>
              <p className={styles.groupCount}>
                {group.projects.length} {group.projects.length === 1 ? "project" : "projects"}
              </p>
            </div>
            {/* role="list": WebKit drops the list role of an unstyled list for VoiceOver. */}
            <ol role="list" className={styles.list} aria-labelledby={`${group.id}-h`}>
              {group.projects.map((project, position) => {
                const index = ordered.indexOf(project)
                const lead = position === 0
                return (
                  <li
                    key={project.id}
                    className={lead ? `${styles.row} ${styles.lead}` : styles.row}
                    onPointerEnter={() => setActive(index)}
                    // React's onFocus bubbles: the title link and the secondary links both activate the row.
                    onFocus={() => setActive(index)}
                  >
                    {lead && (
                      <div className={styles.rowImage}>
                        <img
                          src={assetUrl(project.image)}
                          width={project.width}
                          height={project.height}
                          alt={project.alt}
                          loading="lazy"
                          decoding="async"
                        />
                      </div>
                    )}
                    {/* The number is decorative: the group's list and count say the same. */}
                    <span className={styles.number} aria-hidden="true">
                      {number(index)}
                    </span>
                    <div className={styles.body}>
                      <div className={styles.line}>
                        <h4 className={styles.title}>
                          {/* Its ::after covers the whole row: one link for the row, with no nested links. */}
                          <a className={styles.mainLink} href={project.href} target="_blank" rel="noopener noreferrer">
                            {project.title}
                          </a>
                          <span className={styles.arrow} aria-hidden="true">
                            ↗
                          </span>
                        </h4>
                        <p className={styles.category}>{project.category}</p>
                      </div>
                      <div className={styles.line}>
                        <p className={styles.summary}>{project.summary}</p>
                        {/* Visually hidden, except on a lead row without a preview: the preview, where
                            the full text shows, is hidden from screen readers. */}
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
                    </div>
                  </li>
                )
              })}
            </ol>
          </div>
        ))}
      </div>
      {/* A visual echo of the active row: its title and description are already in the list. */}
      <div className={styles.preview} aria-hidden="true">
        <div className={styles.frame}>
          {ordered.map((project, index) => (
            // The source limits the download to screens that show the preview: without JavaScript
            // the browser ignores loading="lazy", and a hidden image would still be fetched.
            <picture key={project.id}>
              <source media={PREVIEW_MEDIA} srcSet={assetUrl(project.image)} />
              <img
                width={project.width}
                height={project.height}
                alt=""
                loading="lazy"
                decoding="async"
                data-active={index === active ? "" : undefined}
              />
            </picture>
          ))}
        </div>
        {/* All captions share one grid cell, so the preview keeps one height. */}
        <div className={styles.captions}>
          {ordered.map((project, index) => (
            <div key={project.id} className={styles.caption} data-active={index === active ? "" : undefined}>
              <p className={styles.captionTitle}>
                {number(index)} · {project.title}
              </p>
              <p className={styles.captionText}>{project.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
