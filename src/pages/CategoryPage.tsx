import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { MosaicBackdrop } from '../components/Backdrop'
import { imagesOf } from '../components/media'
import PageBand from '../components/PageBand'
import VideoGrid from '../components/VideoGrid'
import { GridHint } from '../components/browse-ui'
import { toneOf } from '../components/tones'
import Breadcrumbs from '../components/ui/Breadcrumbs'
import Button from '../components/ui/Button'
import NotFound from '../components/ui/NotFound'
import {
  GENERAL_CATEGORY,
  getCategory,
  getCategoryVideos,
  type CategorySort,
} from '../data/catalog'
import { collectionSeo, pageTitle, useSeo } from '../lib/seo'
import { focusAndReveal } from '../lib/spatial'
import '../components/pages.css'

const PAGE_SIZE = 24
const SORTS: { value: CategorySort; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'title', label: 'A–Z' },
]
// How far the pressed choice is from the one in force: its pill starts there (micro.css).
const slideFrom = ({ currentTarget: link }: MouseEvent<HTMLElement>) => {
  const now = link.parentElement?.querySelector<HTMLElement>('[aria-current]')
  if (now) link.style.setProperty('--from', `${now.offsetLeft - link.offsetLeft}px`)
}
const isSort = (s: string | null): s is CategorySort => SORTS.some((o) => o.value === s)

// How far each collection was expanded, so Back from the player shows the same page length.
const expanded = new Map<string, number>()

export default function CategoryPage() {
  const { slug = '' } = useParams()
  const [params] = useSearchParams()
  const sortParam = params.get('sort')
  const sort: CategorySort = isSort(sortParam) ? sortParam : 'newest'
  const category = getCategory(slug)
  const key = `${slug}:${sort}`
  const [state, setState] = useState<{ key: string; shown: number } | null>(null)
  const shown = state?.key === key ? state.shown : (expanded.get(key) ?? PAGE_SIZE)
  const grid = useRef<HTMLDivElement>(null)
  const focusAt = useRef(-1)

  useSeo(
    category
      ? collectionSeo(category, getCategoryVideos(slug))
      : {
          title: pageTitle('Collection not found'),
          description: 'There is no collection at this address.',
          noindex: true,
        },
  )

  // After "Load more", focus the first new card (scrolled to the middle of the screen) so
  // keyboard and screen-reader users land on it.
  useEffect(() => {
    if (focusAt.current < 0) return
    const link = grid.current?.querySelectorAll<HTMLElement>('[data-card-link]')[focusAt.current]
    if (link) focusAndReveal(link)
    focusAt.current = -1
  })

  const crumbs = [
    { label: 'Browse', to: '/' },
    { label: 'Collections', to: '/collections' },
  ]

  if (!category) {
    return (
      <NotFound
        className="tv-spot-page"
        title="Collection not found"
        crumbs={[...crumbs, { label: 'Not found' }]}
        actions={[
          { label: 'All collections', to: '/collections' },
          { label: 'Browse videos', to: '/' },
        ]}
      >
        There is no collection at this address. It may have been renamed.
      </NotFound>
    )
  }

  const all = getCategoryVideos(slug, sort)
  const visible = all.slice(0, shown)
  // The newest stills for the mosaic; when every one is flagged the band stands alone, never beside
  // an empty box.
  const newest = getCategoryVideos(slug).slice(0, 12)
  const mosaic = newest.some((v) => imagesOf(v, true))
  const sortLink = (value: CategorySort) => {
    const next = new URLSearchParams(params)
    next.delete('v')
    if (value === 'newest') next.delete('sort')
    else next.set('sort', value)
    return `?${next}`
  }
  const loadMore = () => {
    const next = Math.min(all.length, shown + PAGE_SIZE)
    expanded.set(key, next)
    focusAt.current = shown
    setState({ key, shown: next })
  }

  return (
    <>
      <div className="px-(--gutter) pt-6 pb-4 sm:pt-8">
        <Breadcrumbs items={[...crumbs, { label: category.name }]} />
      </div>
      {/* The collection's colour band, with its newest stills beside it (never under it), in their
          own colours. */}
      <PageBand
        tone={toneOf(slug)}
        eyebrow="Collection"
        title={category.name}
        aside={mosaic ? <MosaicBackdrop videos={newest} /> : undefined}
      >
        {`${all.length.toLocaleString('en')} ${all.length === 1 ? 'video' : 'videos'}${category.name === GENERAL_CATEGORY ? ' without a subject category' : ''}`}
      </PageBand>
      <div className="page-stage px-(--gutter) pt-6 pb-16">
        <div className="flex flex-wrap items-center justify-end gap-3">
          <span aria-hidden="true" className="text-sm text-ink-3">
            Sort by
          </span>
          <div
            role="group"
            aria-label="Sort by"
            className="isolate inline-flex flex-wrap rounded-pill border border-glass-border bg-frost p-0.5 shadow-(--shadow-elev-1)"
          >
            {SORTS.map((o) => (
              <Link
                key={o.value}
                to={{ search: sortLink(o.value) }}
                replace
                preventScrollReset
                aria-current={o.value === sort ? 'true' : undefined}
                className="sort-link inline-flex h-10 items-center rounded-pill px-3.5 text-sm font-medium whitespace-nowrap text-ink-2 transition-colors duration-200 hover:text-ink aria-[current]:text-paper max-[18rem]:px-1 max-[18rem]:text-xs"
                onClick={slideFrom}
              >
                {o.label}
              </Link>
            ))}
          </div>
        </div>
        <GridHint />
        <div ref={grid} data-grown={state?.key === key ? '' : undefined} className="mt-6">
          <VideoGrid videos={visible} showCategory={false} />
        </div>
        <div className="page-more mt-10 flex flex-col items-center gap-3">
          <p role="status" className="page-count text-sm text-ink-3">
            {`Showing ${visible.length} of ${all.length}`}
          </p>
          {visible.length < all.length && (
            <Button variant="secondary" onClick={loadMore} data-spatial="wide">
              {`Load ${Math.min(PAGE_SIZE, all.length - visible.length)} more`}
            </Button>
          )}
        </div>
      </div>
    </>
  )
}
