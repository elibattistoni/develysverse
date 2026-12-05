import CopyEmail from "./CopyEmail"
import styles from "./ContactSection.module.css"

const EMAIL = "hello@develysverse.com"
const PROFILES = [
  { label: "GitHub", href: "https://github.com/elibattistoni" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/elisa-battistoni-21597980/" },
] as const

export default function ContactSection({ className }: { className?: string }) {
  return (
    <section id="contact" className={`${styles.contact} ${className ?? ""}`} aria-labelledby="contact-h">
      <h2 id="contact-h" className={styles.title}>
        Let&apos;s build something together.
      </h2>
      <p className={styles.lead}>
        Open to freelance work, software collaborations, and projects that connect technology, data and neuroscience.
      </p>
      <div className={styles.actions}>
        <CopyEmail email={EMAIL} />
        <p className={styles.links}>
          {PROFILES.map(profile => (
            <a key={profile.href} className={styles.link} href={profile.href} target="_blank" rel="noopener noreferrer">
              {profile.label}
              <span aria-hidden="true"> ↗</span>
            </a>
          ))}
        </p>
      </div>
    </section>
  )
}
