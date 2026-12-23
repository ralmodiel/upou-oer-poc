import { memo, use } from 'react'
import { formatDate, langOf, showTitle } from '../lib/format'
import type { Video } from '../types'
import DetailsLink from './DetailsLink'
import MyListButton from './MyListButton'
import PlayLink from './PlayLink'
import Thumbnail from './Thumbnail'
import { CardReasons } from './recs'
import { PlayBadge } from './browse-ui'
import { InfoIcon } from './icons'
import { isNew } from './media'
import { useCardPreview } from './preview'
import Badge from './ui/Badge'

// Quick actions sit above the stretched link: quiet at rest, full strength while the card is
// hovered or focused, and always strong on touch screens.
const ACTIONS =
  'relative z-20 -ml-3 flex min-w-0 flex-wrap items-center gap-0.5 text-ink-3 transition-colors duration-200 group-hover/card:text-ink-2 group-focus-within/card:text-ink-2 [@media(hover:none)]:text-ink-2'
export const ACTION =
  'inline-flex h-10 items-center gap-1.5 rounded-pill px-2.5 text-xs font-semibold transition-colors duration-200 hover:bg-surface-2 hover:text-maroon aria-pressed:text-maroon dark:aria-pressed:text-gold'

// Instant 3px focus outline (maroon, gold in dark) on the thumbnail while the card link has keyboard
// focus, readable from across a room (outline is not in the transition list). The lift, glow and
// the picture's ease-in come from browse.css (.card-lift, .card-media).
const FOCUS =
  'group-data-[focus-mark]/card:outline-3 group-data-[focus-mark]/card:outline-focus group-data-[focus-mark]/card:outline-offset-2'

interface Props {
  video: Video
  /** `sizes` for the thumbnail, matching the layout the card sits in. */
  sizes: string
  /** Title level, one below the heading of the list the card sits in. */
  heading?: 'h2' | 'h3' | 'h4'
  /** False takes the card out of the Tab order (roving tabindex in VideoGrid). */
  active?: boolean
  /** Hide the category eyebrow where the surrounding heading already names it. */
  showCategory?: boolean
  /** Just taken off the list on show: says so in the eyebrow's place. */
  removed?: boolean
}

function VideoCard({
  video,
  sizes,
  heading: Heading = 'h3',
  active = true,
  showCategory = true,
  removed = false,
}: Props) {
  const { id, title } = video
  const tabIndex = active ? 0 : -1
  const reasons = use(CardReasons)
  const reason = reasons?.get(id)
  const { hostProps, overlay, previewing } = useCardPreview(video)
  // Without an eyebrow line the title keeps the eyebrow's distance from the image.
  const titleGap = reasons || showCategory ? 'mt-1' : 'mt-3'
  // DOM order: eyebrow, title link, media, meta, actions. CSS order puts the media first. Every
  // line has a fixed height (one-line eyebrow, two-line title; in a grid with reasons a two-line
  // reason slot, bottom-aligned), so cards in a row line up.
  return (
    <article {...hostProps} className="card-lift group/card relative flex h-full flex-col">
      {reasons ? (
        <p
          className="order-2 mt-3 flex min-h-[2lh] items-end text-xs font-semibold text-forest"
          title={reason}
        >
          {reason ? (
            <span className="line-clamp-2">{reason}</span>
          ) : (
            <span className="eyebrow truncate">{video.category}</span>
          )}
        </p>
      ) : (
        showCategory && (
          <p className="eyebrow order-2 mt-3 truncate">{removed ? 'Removed' : video.category}</p>
        )
      )}
      {/* Named by the title alone: its link reads "Play …", which in a list of headings would start
          every card with the same word. */}
      <Heading
        title={title}
        aria-label={title}
        lang={langOf(title)}
        className={`order-3 ${titleGap} line-clamp-2 min-h-[2lh] text-base/snug font-semibold text-ink transition-colors duration-200 group-hover/card:text-maroon`}
      >
        {/* Stretched link: a click, tap or Enter anywhere on the card plays the video. */}
        <PlayLink
          video={video}
          aria-label={`Play ${title}`}
          tabIndex={tabIndex}
          data-card-link=""
          className="outline-none after:absolute after:inset-0 after:z-10 after:rounded-card"
        >
          {showTitle(title)}
        </PlayLink>
      </Heading>
      <Thumbnail video={video} sizes={sizes} className={`card-media order-1 rounded-card ${FOCUS}`}>
        {overlay}
        {/* Hidden while a preview runs. */}
        {!previewing && <PlayBadge />}
      </Thumbnail>
      {/* New goes under the date where both do not fit (320px, or large text). */}
      <p className="order-4 mt-1 flex min-h-5 flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-ink-3">
        <time dateTime={video.publishedAt}>{formatDate(video.publishedAt)}</time>
        {isNew(id) && (
          <Badge tone="gold" className="card-new -my-0.5">
            New
          </Badge>
        )}
      </p>
      <div className={`order-5 mt-auto pt-1 max-[18rem]:mt-0 print:hidden ${ACTIONS}`}>
        <MyListButton id={id} title={title} className={ACTION} tabIndex={tabIndex} />
        <DetailsLink
          id={id}
          aria-label={`Details: ${title}`}
          tabIndex={tabIndex}
          className={ACTION}
        >
          <InfoIcon className="size-4" />
          Details
        </DetailsLink>
      </div>
    </article>
  )
}

export default memo(VideoCard)
