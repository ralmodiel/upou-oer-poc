import { useId, useMemo, useState } from 'react'
import PagedGrid from '../components/PagedGrid'
import RecentlyViewed from '../components/RecentlyViewed'
import VideoGrid from '../components/VideoGrid'
import { GridHint } from '../components/browse-ui'
import { useRecentVideos } from '../components/hooks'
import { BookmarkIcon } from '../components/icons'
import EmptyState from '../components/ui/EmptyState'
import LinkButton from '../components/ui/LinkButton'
import SectionHeading from '../components/ui/SectionHeading'
import { getLatest, getVideo, hasCleanPoster } from '../data/catalog'
import { myListSeo, useSeo } from '../lib/seo'
import { useMyList, useWatchHistory } from '../lib/storage'
import '../components/pages.css'

/** Nearly every list fits: whole for printing and the browser's Find, yet quick to press and go Back
    to on a phone (300 cards took a second longer each time). Full rows at 2, 3, 4 and 5 columns. */
const PAGE_SIZE = 120
/** Starting picks under an empty list: one line of cards at every width (browse.css). */
const PICKS = 5

export default function MyListPage() {
  useSeo(myListSeo())
  const { ids, has } = useMyList()
  // A video taken off the list stays in its place, faded, until the page is left: nothing jumps,
  // focus keeps its button, and Save there undoes a slip.
  const [shown, setShown] = useState(ids)
  const added = ids.filter((id) => !shown.includes(id))
  if (added.length) setShown([...added, ...shown])
  const cards = useMemo(
    () => shown.map((id) => getVideo(id)).filter((v) => v !== undefined),
    [shown],
  )
  const saved = cards.filter(({ id }) => has(id)).length
  // Opened with nothing saved: the newest videos stay below for this visit, so a Save pressed there
  // keeps its place (and focus) while the list above fills in.
  const [starter] = useState(() => cards.length === 0)
  const recent = useRecentVideos(useWatchHistory().entries)

  return (
    <div className="px-(--gutter) pt-6 pb-16 sm:pt-8">
      <SectionHeading
        as="h1"
        eyebrow="Saved for later"
        title="My List"
        description={
          cards.length > 0
            ? `${saved ? saved.toLocaleString('en') : 'No'} saved ${saved === 1 ? 'video' : 'videos'}${saved ? ', newest first' : ''}. ${
                saved < cards.length
                  ? 'Removed videos stay here until you leave this page: press Save to put one back.'
                  : 'Your list is kept in this browser.'
              }`
            : undefined
        }
      />
      {cards.length > 0 ? (
        <>
          <GridHint />
          <PagedGrid
            list="my-list"
            videos={cards}
            removed={(id) => !has(id)}
            pageSize={PAGE_SIZE}
            className="mt-8"
          />
        </>
      ) : (
        <EmptyState
          icon={<BookmarkIcon />}
          title="Nothing saved yet"
          compact={starter}
          className="tv-spot"
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <LinkButton to="/collections">Browse collections</LinkButton>
              <LinkButton to="/" variant="secondary">
                Back to Browse
              </LinkButton>
            </div>
          }
        >
          <p>
            Press <strong className="font-semibold text-ink">Save</strong> on any video to keep it
            here. Your list stays in this browser, no account needed.
          </p>
        </EmptyState>
      )}
      {/* Watched, not saved: this is where people look for it too. The row brings its own gutters. */}
      <div className="-mx-(--gutter) mt-4 empty:hidden print:hidden">
        <RecentlyViewed videos={recent} />
      </div>
      {starter && <StarterPicks below={cards.length > 0} />}
    </div>
  )
}

/** The newest videos with a clean image, each with its Save: somewhere to start an empty list. */
function StarterPicks({ below }: { below: boolean }) {
  const headingId = useId()
  const picks = useMemo(() => getLatest(24).filter(hasCleanPoster).slice(0, PICKS), [])
  if (picks.length === 0) return null
  return (
    <section
      aria-labelledby={headingId}
      className={`starter-picks ${below ? 'mt-12 sm:mt-16' : 'mt-4'} tv-hairline border-t border-line pt-8 sm:pt-10`}
    >
      <SectionHeading id={headingId} title="Start with the newest" />
      <div className="mt-5">
        <VideoGrid videos={picks} heading="h3" />
      </div>
    </section>
  )
}
