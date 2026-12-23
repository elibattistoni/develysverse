import type { ReactNode } from "react"

/**
 * One line drawing per project, of its idea, with invented data only: drawn inside the lens
 * (viewBox LENS_VIEW_BOX), in the site's colours and without words. A project without a drawing shows its number.
 */
export const LENS_VIEW_BOX = "40 -70 560 560"

export const DRAWINGS: Record<string, { label: string; shapes: ReactNode }> = {
  neurogaze: {
    label: "A gaze path with a gap and one point outside the picture",
    shapes: (
      <>
        <rect x="120" y="60" width="400" height="270" fill="none" stroke="var(--line-strong)" strokeWidth="2.2" />
        <polyline points="170,270 230,150 330,205" fill="none" stroke="var(--line-stronger)" strokeWidth="3.3" />
        <polyline
          points="330,205 430,120"
          fill="none"
          stroke="var(--line-stronger)"
          strokeWidth="3.3"
          strokeDasharray="4 7"
        />
        <polyline points="430,120 575,215 470,285" fill="none" stroke="var(--line-stronger)" strokeWidth="3.3" />
        <circle
          cx="170"
          cy="270"
          r="12"
          fill="var(--accent)"
          fillOpacity={0.16}
          stroke="var(--accent)"
          strokeWidth="3.3"
        />
        <circle
          cx="230"
          cy="150"
          r="20"
          fill="var(--accent)"
          fillOpacity={0.16}
          stroke="var(--accent)"
          strokeWidth="3.3"
        />
        <circle
          cx="330"
          cy="205"
          r="15"
          fill="var(--accent)"
          fillOpacity={0.16}
          stroke="var(--accent)"
          strokeWidth="3.3"
        />
        <circle
          cx="430"
          cy="120"
          r="24"
          fill="var(--accent)"
          fillOpacity={0.16}
          stroke="var(--accent)"
          strokeWidth="3.3"
        />
        <circle
          cx="575"
          cy="215"
          r="13"
          fill="var(--accent)"
          fillOpacity={0.16}
          stroke="var(--accent)"
          strokeWidth="3.3"
        />
        <circle
          cx="470"
          cy="285"
          r="17"
          fill="var(--accent)"
          fillOpacity={0.16}
          stroke="var(--accent)"
          strokeWidth="3.3"
        />
      </>
    ),
  },
  neurotoolkit: {
    label: "Two sensor maps on one scale",
    shapes: (
      <>
        <circle cx="200" cy="180" r="100" fill="none" stroke="var(--line-stronger)" strokeWidth="3.3" />
        <path d="M188,82 L200,66 L212,82" fill="none" stroke="var(--line-stronger)" strokeWidth="3.3" />
        <ellipse cx="172" cy="190" rx="62" ry="49" fill="var(--accent)" fillOpacity={0.14} />
        <ellipse cx="172" cy="190" rx="42" ry="33" fill="var(--accent)" fillOpacity={0.3} />
        <ellipse cx="172" cy="190" rx="22" ry="17" fill="var(--accent)" fillOpacity={0.6} />
        <circle cx="440" cy="180" r="100" fill="none" stroke="var(--line-stronger)" strokeWidth="3.3" />
        <path d="M428,82 L440,66 L452,82" fill="none" stroke="var(--line-stronger)" strokeWidth="3.3" />
        <ellipse cx="468" cy="190" rx="62" ry="49" fill="var(--accent)" fillOpacity={0.14} />
        <ellipse cx="468" cy="190" rx="42" ry="33" fill="var(--accent)" fillOpacity={0.3} />
        <ellipse cx="468" cy="190" rx="22" ry="17" fill="var(--accent)" fillOpacity={0.6} />
        <rect x="250" y="318" width="28" height="10" fill="var(--accent)" fillOpacity={0.14} />
        <rect x="278" y="318" width="28" height="10" fill="var(--accent)" fillOpacity={0.3} />
        <rect x="306" y="318" width="28" height="10" fill="var(--accent)" fillOpacity={0.45} />
        <rect x="334" y="318" width="28" height="10" fill="var(--accent)" fillOpacity={0.6} />
        <rect x="362" y="318" width="28" height="10" fill="var(--accent)" fillOpacity={0.8} />
      </>
    ),
  },
  neurovision: {
    label: "An upright T among rotated L shapes",
    shapes: (
      <>
        <path
          d="M-9,-13 V13 H9"
          transform="translate(110,90) rotate(90)"
          fill="none"
          stroke="var(--muted)"
          strokeWidth="6.6"
        />
        <path
          d="M-9,-13 V13 H9"
          transform="translate(200,110) rotate(180)"
          fill="none"
          stroke="var(--muted)"
          strokeWidth="6.6"
        />
        <path
          d="M-9,-13 V13 H9"
          transform="translate(300,80) rotate(270)"
          fill="none"
          stroke="var(--muted)"
          strokeWidth="6.6"
        />
        <path
          d="M-9,-13 V13 H9"
          transform="translate(400,105) rotate(0)"
          fill="none"
          stroke="var(--muted)"
          strokeWidth="6.6"
        />
        <path
          d="M-9,-13 V13 H9"
          transform="translate(500,85) rotate(90)"
          fill="none"
          stroke="var(--muted)"
          strokeWidth="6.6"
        />
        <path
          d="M-9,-13 V13 H9"
          transform="translate(540,180) rotate(180)"
          fill="none"
          stroke="var(--muted)"
          strokeWidth="6.6"
        />
        <path
          d="M-9,-13 V13 H9"
          transform="translate(130,190) rotate(270)"
          fill="none"
          stroke="var(--muted)"
          strokeWidth="6.6"
        />
        <path
          d="M-9,-13 V13 H9"
          transform="translate(230,205) rotate(0)"
          fill="none"
          stroke="var(--muted)"
          strokeWidth="6.6"
        />
        <path
          d="M-9,-13 V13 H9"
          transform="translate(430,200) rotate(270)"
          fill="none"
          stroke="var(--muted)"
          strokeWidth="6.6"
        />
        <path
          d="M-9,-13 V13 H9"
          transform="translate(100,290) rotate(0)"
          fill="none"
          stroke="var(--muted)"
          strokeWidth="6.6"
        />
        <path
          d="M-9,-13 V13 H9"
          transform="translate(210,300) rotate(90)"
          fill="none"
          stroke="var(--muted)"
          strokeWidth="6.6"
        />
        <path
          d="M-9,-13 V13 H9"
          transform="translate(310,285) rotate(180)"
          fill="none"
          stroke="var(--muted)"
          strokeWidth="6.6"
        />
        <path
          d="M-9,-13 V13 H9"
          transform="translate(420,300) rotate(90)"
          fill="none"
          stroke="var(--muted)"
          strokeWidth="6.6"
        />
        <path
          d="M-9,-13 V13 H9"
          transform="translate(520,290) rotate(270)"
          fill="none"
          stroke="var(--muted)"
          strokeWidth="6.6"
        />
        <path
          d="M-11,-13 H11 M0,-13 V13"
          transform="translate(330,195)"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="6.6"
        />
      </>
    ),
  },
  neuroatlas: {
    label: "A left hemisphere with three marked regions",
    shapes: (
      <>
        <path
          d="M110,225 C100,120 220,62 340,70 C460,78 548,140 540,228 C535,288 470,318 400,308 C380,338 320,348 290,318 C220,330 120,308 110,225Z"
          fill="none"
          stroke="var(--muted)"
          strokeWidth="3.3"
        />
        <path
          d="M300,74 C290,140 322,200 304,262 L266,262 C282,200 252,140 262,80Z"
          fill="var(--accent)"
          fillOpacity={0.5}
        />
        <path
          d="M306,74 C340,72 352,76 356,84 C346,144 378,204 360,262 L310,262 C328,200 296,140 306,74Z"
          fill="var(--accent)"
          fillOpacity={0.22}
        />
        <path
          d="M190,250 C250,236 330,270 400,256 C420,270 410,296 390,300 C320,306 240,292 190,250Z"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="3.3"
          strokeDasharray="3 5"
        />
        <path d="M303,72 C293,140 325,200 307,264" fill="none" stroke="var(--text)" strokeWidth="3.3" />
      </>
    ),
  },
  neurodecide: {
    label: "One evidence trace crossing two decision thresholds",
    shapes: (
      <>
        <line x1="80" y1="320" x2="560" y2="320" stroke="var(--line-stronger)" strokeWidth="2.2" />
        <line x1="80" y1="200" x2="560" y2="200" stroke="var(--muted)" strokeWidth="2.2" strokeDasharray="4 6" />
        <line x1="80" y1="110" x2="560" y2="110" stroke="var(--muted)" strokeWidth="2.2" strokeDasharray="4 6" />
        <polyline
          points="80,300 110,285 140,295 170,262 200,270 230,238 260,246 290,205 320,190 350,198 380,170 410,178 440,140 470,118 500,96"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="4.4"
        />
        <circle cx="294" cy="200" r="7" fill="var(--surface)" stroke="var(--text)" strokeWidth="3.3" />
        <circle cx="481" cy="110" r="7" fill="var(--text)" />
      </>
    ),
  },
}
