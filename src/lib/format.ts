// Dates use the publisher's time zone so they don't shift by a day for viewers abroad.
const TIME_ZONE = 'Asia/Manila'

const dateFmt = new Intl.DateTimeFormat('en-PH', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: TIME_ZONE,
})
const yearFmt = new Intl.DateTimeFormat('en-PH', { year: 'numeric', timeZone: TIME_ZONE })

const toDate = (iso: string) => {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? null : date
}

/** A title for display: "|" stays with the words before it, so no line starts with one. */
export const showTitle = (title: string): string => title.replace(/ \|/g, '\u00a0|')

// The small words that tell Filipino from English. "At" and "may" are left out: both have them.
const FILIPINO = new Set(
  'ang ng nang sa mga ay na ko ka mo ba para kung ni si sina kay ano paano mula isang bilang'.split(
    ' ',
  ),
)
const ENGLISH = new Set(
  'a an the of and in to for with on from by is are as how what your our'.split(' '),
)

/**
 * 'fil' for a text mostly in Filipino, for its element's `lang`: screen readers and reading aloud
 * then say it with that voice. One in both languages goes by the count of small words, a tie to
 * Filipino.
 */
export function langOf(text: string): 'fil' | undefined {
  let filipino = 0
  let english = 0
  for (const word of text.toLowerCase().split(/[^\p{L}’'-]+/u)) {
    if (FILIPINO.has(word)) filipino++
    else if (ENGLISH.has(word)) english++
  }
  return filipino && filipino >= english ? 'fil' : undefined
}

/** "Jan 25, 2026", or '' for an invalid date. */
export function formatDate(iso: string): string {
  const date = toDate(iso)
  return date ? dateFmt.format(date) : ''
}

/** Publish year, or NaN for an invalid date. */
export function yearOf(iso: string): number {
  const date = toDate(iso)
  return date ? Number(yearFmt.format(date)) : NaN
}
