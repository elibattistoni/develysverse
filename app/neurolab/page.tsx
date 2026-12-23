import type { Metadata } from "next"
import PageFrame from "@/components/frame/PageFrame"
import PageTitle from "@/components/frame/PageTitle"
import ProjectRows from "@/components/neurolab/ProjectRows"
import { assetUrl } from "@/lib/assets"
import { countLine, kindsLine, NEUROLAB, NEUROLAB_PROJECTS } from "@/lib/data/neurolab"
import { OG_IMAGE, UNLISTED } from "@/lib/site"

const TITLE = `${NEUROLAB.name} — Elisa Battistoni`
const DESCRIPTION = NEUROLAB.door.description

// A page's openGraph and twitter objects replace the layout's whole objects, so each is complete.
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: NEUROLAB.path },
  robots: NEUROLAB.doorOpen ? undefined : UNLISTED,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: NEUROLAB.path,
    siteName: "develysverse",
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [OG_IMAGE.url] },
}

export default function NeuroLabPage() {
  return (
    <PageFrame back={{ href: assetUrl("/#projects"), label: "Selected work" }}>
      <PageTitle
        eyebrow={NEUROLAB.eyebrow}
        title={NEUROLAB.name}
        intro={NEUROLAB.intro}
        count={countLine(NEUROLAB_PROJECTS)}
        kinds={kindsLine(NEUROLAB_PROJECTS)}
      />
      <ProjectRows projects={NEUROLAB_PROJECTS} />
    </PageFrame>
  )
}
