import { useEffect, useRef, useState } from 'react'
import { CheckIcon, ShareIcon } from '../../components/icons'
import Button from '../../components/ui/Button'
import { hasFinePointer } from '../../lib/pointer'
import { canonicalUrl } from '../../lib/seo'
import { useSavedPosition } from '../../lib/storage'
import type { Video } from '../../types'

type State = 'idle' | 'copied' | 'manual'
const COPIED_MS = 2000

// In the quick look's row, an icon alone where the label has no room beside Play and Save, and
// Play from start when there is a saved place.
const FITS = {
  button: 'max-lg:px-4 @max-[20rem]:w-11 @max-[20rem]:px-0',
  label: '@max-[20rem]:sr-only',
}
const FITS_RESTART = {
  button: 'max-lg:px-4 @max-[33.5rem]:w-11 @max-[33.5rem]:px-0',
  label: '@max-[33.5rem]:sr-only',
}

/**
 * Phones and tablets get the system's share sheet (their apps, and Copy). With a mouse the video's
 * link is copied, shown on the button for two seconds (plus a toast). Each is the other's fallback,
 * then a read-only field with the link selected for copying by hand. `quick`: in the quick look.
 */
export default function ShareButton({ video, quick = false }: { video: Video; quick?: boolean }) {
  const [state, setState] = useState<State>('idle')
  const fits = useSavedPosition(video.id) === undefined ? FITS : FITS_RESTART
  // The video's own page, never the address shown: that may be the quick look's, or carry what a
  // visitor's link brought (?fbclid=…).
  const url = canonicalUrl(`/watch/${video.id}`)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const fieldRef = useRef<HTMLInputElement>(null)

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    // Focus, which selects it (onFocus) and, unlike select(), brings it into view on a phone.
    if (state === 'manual') fieldRef.current?.focus()
  }, [state])

  const share = async () => {
    const copy = async () => {
      await navigator.clipboard.writeText(url)
      setState('copied')
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setState('idle'), COPIED_MS)
    }
    const sheet = () => navigator.share({ title: video.title, url })
    for (const way of hasFinePointer() ? [copy, sheet] : [sheet, copy]) {
      try {
        return await way()
      } catch (err) {
        // The user closing the share sheet is not a failure.
        if (err instanceof DOMException && err.name === 'AbortError') return
      }
    }
    setState('manual')
  }

  const copied = state === 'copied'
  return (
    <span className={quick ? 'contents' : 'inline-flex flex-wrap items-center gap-2'}>
      <Button
        variant="secondary"
        size={quick ? 'md' : 'sm'}
        icon={copied ? <CheckIcon /> : <ShareIcon />}
        onClick={() => void share()}
        className={`${quick ? fits.button : 'watch-share'} ${copied ? 'border-forest! text-forest!' : ''}`}
      >
        <span className={quick ? fits.label : undefined}>{copied ? 'Copied' : 'Share'}</span>
      </Button>
      <span role="status" className={quick ? 'sr-only' : 'text-sm font-medium text-forest'}>
        {copied && <span className="watch-toast inline-block">Link copied to clipboard</span>}
      </span>
      {state === 'manual' && (
        <input
          ref={fieldRef}
          readOnly
          value={url}
          aria-label="Page link"
          onFocus={(e) => e.currentTarget.select()}
          className="h-9 w-72 max-w-full rounded-pill border border-line bg-surface px-3 text-sm text-ink-2"
        />
      )}
    </span>
  )
}
