/**
 * The Lens year tracks (Journey, and the Expertise field years) run from 2010 to now
 * (docs/implementation/design-amendments.md, 5 December 2026).
 */
export const TRACK_START = 2010

/** A segment of a track, in percent of its width. */
export interface TrackSpan {
  left: number
  width: number
}

/**
 * "Now" on the track: the end of the current year, e.g. 2027 all through 2026. Same rule as the
 * Expertise tracks (`trackSegment` in `lib/data/expertise.ts`), so the bars on the page agree.
 */
export function yearNow(date: Date = new Date()): number {
  return date.getFullYear() + 1
}

/** The first year in a label such as "2010–2015" or "2024–Present". */
export function startYear(label: string): number {
  const match = /^\d{4}/.exec(label)
  if (!match) throw new Error(`No start year in "${label}"`)
  return Number(match[0])
}

const percent = (value: number) => Math.round(value * 100) / 100

/** Where the years from `from` to `to` sit on a track from `start` to `end`, clamped to the track. */
export function trackSpan(from: number, to: number, end: number, start: number = TRACK_START): TrackSpan {
  const length = end - start
  const clamp = (year: number) => Math.min(Math.max(year, start), end)
  const left = ((clamp(from) - start) / length) * 100
  const right = ((clamp(to) - start) / length) * 100
  return { left: percent(left), width: percent(Math.max(right - left, 0)) }
}

/**
 * Consecutive segments: each one runs from its start year to the next one's start year, the last
 * one to `end`. So the track has no gaps between chapters, as in the prototype.
 */
export function consecutiveSpans(starts: readonly number[], end: number, start: number = TRACK_START): TrackSpan[] {
  return starts.map((from, index) => trackSpan(from, starts[index + 1] ?? end, end, start))
}
