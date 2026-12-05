import { Fragment } from "react"
import { HERO } from "@/lib/data/hero"
import styles from "./HeroSection.module.css"

interface HeroSectionProps {
  /**
   * The copy drawn inside the lens: same layout, mirror headline, no landmarks or ids.
   * It must stay line for line on top of the real hero, so both use this component.
   */
  mirror?: boolean
}

export default function HeroSection({ mirror = false }: HeroSectionProps) {
  const Root = mirror ? "div" : "section"
  const Headline = mirror ? "div" : "h1"
  return (
    <Root aria-labelledby={mirror ? undefined : "hero-headline"} className={`${styles.hero} site-container`}>
      <div className={styles.main}>
        <p className={styles.eyebrow}>{HERO.eyebrow}</p>
        <Headline id={mirror ? undefined : "hero-headline"} className={styles.headline}>
          {HERO.headline.map((line, l) => (
            <Fragment key={l}>
              {l > 0 && " "}
              <span className={styles.line}>
                {line.map((word, w) => (
                  <Fragment key={w}>
                    {w > 0 && " "}
                    {/* data-lens-word: tapping or clicking a word moves the lens onto it (HeroLens). */}
                    <span className={styles.word} data-word="" data-lens-word={mirror ? undefined : ""}>
                      {mirror ? word.mirror : word.text}
                    </span>
                  </Fragment>
                ))}
              </span>
            </Fragment>
          ))}
        </Headline>
        <p className={styles.lede}>{HERO.lede}</p>
      </div>
      <div className={styles.foot}>
        <span>
          <span className={styles.pathLong}>{HERO.path.long}</span>
          <span className={styles.pathShort}>{HERO.path.short}</span>
        </span>
        {/* The hints describe the visual lens only, so screen readers skip them. */}
        <span className={styles.hint} aria-hidden="true">
          <span className={styles.hintPointer}>{HERO.hint.pointer}</span>
          <span className={styles.hintTouch}>{HERO.hint.touch}</span>
        </span>
      </div>
    </Root>
  )
}
