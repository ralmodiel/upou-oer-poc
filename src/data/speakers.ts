// Who speaks in a video, only where a source states it: the page's "Resource Persons" field, a
// credit in the title ("… | Prof. Alipio T. Garcia"), the How to cite author, then the YouTube
// title and description ("Speaker: Dr. X", a titled name under the title). Written by
// scripts/speakers.mjs, keyed by YouTube id (a third the size of the slugs). Small, so it ships
// with the catalog (packed by position, pack.ts), added part by part as it arrives (catalog.ts); the
// home summary lists every name for tags.ts, so they never show as topics.
import { personKey } from '../lib/tags'
import { tableOf, type CatalogPack } from './pack'

const speakers: Record<string, readonly string[]> = {}
const NONE: readonly string[] = []
// Videos per person, by personKey; counted when first asked for.
let counts: Map<string, number> | undefined

/** The video's speakers as the source writes them (honorifics kept); none when it names none. */
export const speakersOf = (youtubeId: string): readonly string[] =>
  Object.hasOwn(speakers, youtubeId) ? speakers[youtubeId] : NONE

/** How many of the videos here so far this person speaks in, however each source writes the name. */
export function videosWith(name: string): number {
  if (!counts) {
    counts = new Map()
    for (const key of Object.values(speakers).flat().map(personKey))
      counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return counts.get(personKey(name)) ?? 0
}

/** Adds a part's speakers (catalog.ts). */
export const addSpeakers = (pack: CatalogPack): void => {
  Object.assign(speakers, tableOf(pack, pack.speakers))
  counts = undefined
}
