import type { MouseEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { MosaicBackdrop } from '../components/Backdrop'
import { imagesOf } from '../components/media'
import PageBand from '../components/PageBand'
import PagedGrid from '../components/PagedGrid'
import { GridHint } from '../components/browse-ui'
import { toneOf } from '../components/tones'
import Breadcrumbs from '../components/ui/Breadcrumbs'
import NotFound from '../components/ui/NotFound'
import {
  GENERAL_CATEGORY,
  getCategory,
  getCategoryVideos,
  type CategorySort,
} from '../data/catalog'
import { collectionSeo, pageTitle, useSeo } from '../lib/seo'
import '../components/pages.css'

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

export default function CategoryPage() {
  const { slug = '' } = useParams()
  const [params] = useSearchParams()
  const sortParam = params.get('sort')
  const sort: CategorySort = isSort(sortParam) ? sortParam : 'newest'
  const category = getCategory(slug)

  useSeo(
    category
      ? collectionSeo(category, getCategoryVideos(slug))
      : {
          title: pageTitle('Collection not found'),
          description: 'There is no collection at this address.',
          noindex: true,
        },
  )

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
        <PagedGrid list={`${slug}:${sort}`} videos={all} showCategory={false} className="mt-6" />
      </div>
    </>
  )
}
