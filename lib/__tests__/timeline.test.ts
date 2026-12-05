import { CHAPTERS } from "@/lib/data/chapters"
import { consecutiveSpans, startYear, trackSpan, yearNow } from "@/lib/timeline"

describe("yearNow", () => {
  it("is the end of the current year, like the Expertise tracks", () => {
    expect(yearNow(new Date(2026, 0, 1))).toBe(2027)
    expect(yearNow(new Date(2026, 11, 5))).toBe(2027)
    expect(yearNow(new Date(2027, 0, 20))).toBe(2028)
  })
})

describe("startYear", () => {
  it("reads the first year of a label", () => {
    expect(startYear("2010–2015")).toBe(2010)
    expect(startYear("2024–Present")).toBe(2024)
  })

  it("rejects a label without a year", () => {
    expect(() => startYear("Present")).toThrow('No start year in "Present"')
  })

  it("finds a start year in every chapter, in chronological order", () => {
    const starts = CHAPTERS.map(chapter => startYear(chapter.year))
    expect(starts).toEqual([...starts].sort((a, b) => a - b))
  })
})

describe("trackSpan", () => {
  it("places years on a track from 2010 to the given end", () => {
    expect(trackSpan(2010, 2015, 2027)).toEqual({ left: 0, width: 29.41 })
    expect(trackSpan(2024, 2027, 2027)).toEqual({ left: 82.35, width: 17.65 })
  })

  it("clamps years outside the track", () => {
    expect(trackSpan(2005, 2012, 2020)).toEqual({ left: 0, width: 20 })
    expect(trackSpan(2018, 2030, 2020)).toEqual({ left: 80, width: 20 })
    expect(trackSpan(2030, 2031, 2020)).toEqual({ left: 100, width: 0 })
  })
})

describe("consecutiveSpans", () => {
  it("matches the prototype's Journey track in December 2026", () => {
    // Prototype (Lens.dc.html): spans [0,5], [5,3], [8,3], [11,3], [14,3] of 17 years.
    expect(consecutiveSpans([2010, 2015, 2018, 2021, 2024], 2027)).toEqual([
      { left: 0, width: 29.41 },
      { left: 29.41, width: 17.65 },
      { left: 47.06, width: 17.65 },
      { left: 64.71, width: 17.65 },
      { left: 82.35, width: 17.65 },
    ])
  })
})
