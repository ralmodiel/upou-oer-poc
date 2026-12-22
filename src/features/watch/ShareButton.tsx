import { useEffect, useRef, useState } from 'react'
import { CheckIcon, ShareIcon } from '../../components/icons'
import Button from '../../components/ui/Button'
import { hasFinePointer } from '../../lib/pointer'
import './watch.css'

type State = 'idle' | 'copied' | 'manual'
const COPIED_MS = 2000

/**
 * Phones and tablets get the system's share sheet (their apps, and Copy). With a mouse the page link
 * is copied, shown on the button for two seconds (plus a toast). Each is the other's fallback, then
 * a read-only field with the link selected for copying by hand.
 */
export default function ShareButton({ title }: { title: string }) {
  const [state, setState] = useState<State>('idle')
  const [url, setUrl] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const fieldRef = useRef<HTMLInputElement>(null)

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    if (state === 'manual') fieldRef.current?.select()
  }, [state])

  const share = async () => {
    // Without the query: the page has none of its own, only what a visitor's link brought (?fbclid=…).
    const link = window.location.origin + window.location.pathname
    setUrl(link)
    const copy = async () => {
      await navigator.clipboard.writeText(link)
      setState('copied')
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setState('idle'), COPIED_MS)
    }
    const sheet = () => navigator.share({ title, url: link })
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
    <span className="inline-flex flex-wrap items-center gap-2">
      <Button
        variant="secondary"
        size="sm"
        icon={copied ? <CheckIcon /> : <ShareIcon />}
        onClick={() => void share()}
        className={copied ? 'watch-share border-forest text-forest' : 'watch-share'}
      >
        {copied ? 'Link copied' : 'Share'}
      </Button>
      <span role="status" className="text-sm font-medium text-forest">
        {copied && <span className="watch-toast inline-block">Copied to clipboard</span>}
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
