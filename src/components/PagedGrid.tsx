import { useEffect, useRef, useState, type ComponentProps } from 'react'
import { focusAndReveal } from '../lib/spatial'
import Button from './ui/Button'
import VideoGrid from './VideoGrid'
import './pages.css'

// How far each list was expanded, so Back from the player shows the same page length.
const expanded = new Map<string, number>()

interface Props extends Pick<
  ComponentProps<typeof VideoGrid>,
  'videos' | 'showCategory' | 'removed'
> {
  /** Names the list and its order: another one starts at its first page. */
  list: string
  pageSize?: number
  className?: string
}

/** A page's cards, some at a time: "Showing N of M" and "Load more" follow a longer list. */
export default function PagedGrid({ videos, list, pageSize = 24, className, ...grid }: Props) {
  const [state, setState] = useState<{ list: string; shown: number } | null>(null)
  const shown = state?.list === list ? state.shown : (expanded.get(list) ?? pageSize)
  const box = useRef<HTMLDivElement>(null)
  const focusAt = useRef(-1)
  const visible = videos.slice(0, shown)
  const more = Math.min(pageSize, videos.length - visible.length)

  // After "Load more", focus the first new card (scrolled to the middle of the screen) so
  // keyboard and screen-reader users land on it.
  useEffect(() => {
    if (focusAt.current < 0) return
    const link = box.current?.querySelectorAll<HTMLElement>('[data-card-link]')[focusAt.current]
    if (link) focusAndReveal(link)
    focusAt.current = -1
  })

  const loadMore = () => {
    expanded.set(list, shown + more)
    focusAt.current = shown
    setState({ list, shown: shown + more })
  }

  return (
    <>
      <div ref={box} data-grown={state?.list === list ? '' : undefined} className={className}>
        <VideoGrid videos={visible} {...grid} />
      </div>
      {videos.length > pageSize && (
        <div className="page-more mt-10 flex flex-col items-center gap-3">
          <p role="status" className="page-count text-sm text-ink-3">
            {`Showing ${visible.length.toLocaleString('en')} of ${videos.length.toLocaleString('en')}`}
          </p>
          {more > 0 && (
            <Button variant="secondary" onClick={loadMore} data-spatial="wide">
              {`Load ${more} more`}
            </Button>
          )}
        </div>
      )}
    </>
  )
}
