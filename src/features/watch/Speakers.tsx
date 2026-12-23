import { Fragment } from 'react'
import { Link } from 'react-router'
import { useCatalogComplete } from '../../components/hooks'
import { getVideo } from '../../data/catalog'
import { speakersOf, videosWith } from '../../data/speakers'

// A title stays with its name: a line never ends on "Ms." or inside "Asst. Prof." (no-break
// spaces in and after it).
const TITLE =
  /^(?:(?:Asst|Assoc|Assist)\.?\s+)?(?:Dr|Mr|Mrs|Ms|Miss|Prof|Engr|Atty|Rev|Hon|Sir)\.?\s+/
const bound = (name: string) => name.replace(TITLE, (title) => title.replace(/\s+/g, '\u00A0'))

/**
 * Who speaks, on its own line under a video's title (never part of it): a small "Speaker" label,
 * then the names as the source writes them, a search for their other videos where there are any.
 * Nothing when the source names no one. `id` is the video's id (its slug); speakers.json is keyed
 * by its YouTube id.
 */
export default function Speakers({ id, className = '' }: { id: string; className?: string }) {
  // On a first visit the other videos' speakers are still arriving: counted again once they are in.
  useCatalogComplete()
  const names = speakersOf(getVideo(id)?.youtubeId ?? '')
  if (!names.length) return null
  return (
    <p className={`flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 text-ink ${className}`}>
      <span className="eyebrow">{names.length > 1 ? 'Speakers' : 'Speaker'}</span>
      {/* One stop for ↑ / ↓ on a remote; ← / → walk the names. */}
      <span translate="no" data-spatial="group" className="font-medium text-pretty">
        {/* Joined by hand: ListFormat's formatToParts is missing in some WebKit builds, and took the page down. */}
        {names.map((name, i) => (
          <Fragment key={i}>
            {i > 0 && (i < names.length - 1 ? ', ' : names.length > 2 ? ', and ' : ' and ')}
            {videosWith(name) > 1 ? (
              <Link
                to={`/search?q=${encodeURIComponent(name)}`}
                // Among other names no taller than its line: a tap must not open the one above or below.
                className="py-0.5 text-maroon underline-offset-4 hover:underline only:py-2.5"
              >
                {bound(name)}
              </Link>
            ) : (
              bound(name)
            )}
          </Fragment>
        ))}
      </span>
    </p>
  )
}
