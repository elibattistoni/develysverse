import styles from "./Footer.module.css"

export default function Footer() {
  return (
    <footer className={`${styles.footer} site-container`}>
      <span>© {new Date().getFullYear()} Elisa Battistoni · develysverse</span>
      <a href="#top">
        Back to top <span aria-hidden="true">↑</span>
      </a>
    </footer>
  )
}
