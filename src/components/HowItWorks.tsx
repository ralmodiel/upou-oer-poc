// HowItWorks: three-card strip for first-time visitors (home page). "Got it" hides it and the choice
// is remembered under localStorage "upou:howitworks"; useHowItWorks().show() / useHelp() bring it
// back, scroll it into view with a short gold highlight and focus the heading. HowItWorksChip opens
// it from the home intro band, near the top. Keyboard wording appears only on mouse/trackpad devices.
import { useEffect, useId, useRef } from 'react'
import { HOW_IT_WORKS_EVENT, takeHowItWorksFocus, useHelp, useHowItWorks } from '../lib/howitworks'
import { openShortcuts, useAppEvent, useCharacterKeys } from '../lib/shortcuts'
import { prefersReducedMotion } from './hooks'
import { BookmarkIcon, CheckIcon, FilmIcon, GridIcon, HelpIcon } from './icons'
import Button from './ui/Button'

const KBD =
  'rounded-md border border-line bg-surface-2 px-1.5 py-0.5 font-sans text-xs font-semibold text-ink'

// The key is named only where it works.
function SearchTip() {
  const [characterKeys] = useCharacterKeys()
  return (
    <>
      Collections group videos by subject.{' '}
      <span className={characterKeys ? 'pointer-fine:hidden' : undefined}>
        Use Search to find anything.
      </span>
      {characterKeys && (
        <span className="hidden pointer-fine:inline">
          Press <kbd className={KBD}>/</kbd> anywhere to search.
        </span>
      )}
    </>
  )
}

const STEPS = [
  {
    Icon: FilmIcon,
    tone: 'bg-maroon-soft text-maroon',
    title: 'Video opens with a 10-second preview',
    text: 'Press Skip preview to jump straight into the video.',
  },
  {
    Icon: BookmarkIcon,
    tone: 'bg-band-gold text-charcoal',
    title: 'Save videos to My List',
    text: 'Use Save on any card; your list stays in this browser.',
  },
  {
    Icon: GridIcon,
    tone: 'bg-forest-soft text-forest',
    title: 'Browse by collection or search everything',
    text: <SearchTip />,
  },
]

// The rows above it compact while the page scrolls there (they render the rest of their cards only
// in use), so the first scroll overshoots. Once scrolling stops, land the target where scroll
// padding puts it; give up after 2.5 s or as soon as the viewer scrolls or presses anything.
function settleOn(target: HTMLElement) {
  const inputs = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const
  const started = performance.now()
  let lastY = -1
  let still = 0
  let frame = 0
  const stop = () => {
    cancelAnimationFrame(frame)
    for (const type of inputs) window.removeEventListener(type, stop, true)
  }
  const check = () => {
    if (performance.now() - started > 2500) return stop()
    still = window.scrollY === lastY ? still + 1 : 0
    lastY = window.scrollY
    if (still >= 4) {
      const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
      const off = target.getBoundingClientRect().top - pad
      if (Math.abs(off) <= 2) return stop()
      window.scrollBy({ top: off, behavior: 'instant' })
      still = 0
    }
    frame = requestAnimationFrame(check)
  }
  for (const type of inputs) window.addEventListener(type, stop, { capture: true, passive: true })
  frame = requestAnimationFrame(check)
}

// Brought into view (smoothly unless reduced motion), its heading focused and the strip briefly
// outlined in gold (browse.css), so a press of Help or the intro chip shows where it landed. It
// lands on the eyebrow above the heading, so the sticky header never cuts "How it works" in half.
function reveal(section: HTMLElement | null, heading: HTMLElement) {
  const top = heading.parentElement ?? heading
  heading.focus({ preventScroll: true })
  top.scrollIntoView?.({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  settleOn(top)
  if (!section) return
  delete section.dataset.arrived
  void section.offsetWidth
  section.dataset.arrived = ''
}

export default function HowItWorks() {
  const { dismissed, dismiss } = useHowItWorks()
  const section = useRef<HTMLElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const headingId = useId()

  const focusHeading = () => {
    if (!heading.current) return
    takeHowItWorksFocus()
    reveal(section.current, heading.current)
  }
  useAppEvent(HOW_IT_WORKS_EVENT, focusHeading)
  // Asked for before the strip existed (Help from another page): focus once it is here, after
  // the router's scroll restoration so the focus scroll is the one that lasts.
  useEffect(() => {
    if (dismissed || !takeHowItWorksFocus()) return
    const frame = requestAnimationFrame(() => {
      if (heading.current) reveal(section.current, heading.current)
    })
    return () => cancelAnimationFrame(frame)
  }, [dismissed])

  if (dismissed) return null

  return (
    <section
      ref={section}
      aria-labelledby={headingId}
      onAnimationEnd={(e) => {
        delete e.currentTarget.dataset.arrived
      }}
      className="how-strip border-b border-line bg-surface"
    >
      <div className="px-(--gutter) py-5 sm:py-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">How it works</p>
            <h2
              ref={heading}
              id={headingId}
              tabIndex={-1}
              className="mt-1 font-display text-xl leading-tight text-ink sm:text-2xl"
            >
              UPOU OER — Open Educational Resources, in three steps
            </h2>
          </div>
          {/* No room beside the heading with very large text; the one at the foot stays. */}
          <Button
            variant="ghost"
            size="sm"
            icon={<CheckIcon />}
            onClick={dismiss}
            className="max-[18rem]:hidden"
          >
            Got it
          </Button>
        </div>
        <ol className="mt-4 grid gap-3 sm:grid-cols-3">
          {STEPS.map(({ Icon, tone, title, text }, i) => (
            <li
              key={title}
              className="browse-panel flex gap-3 rounded-card border border-line bg-paper p-4 max-[18rem]:flex-col dark:bg-surface-2"
            >
              <span className={`grid size-10 shrink-0 place-items-center rounded-pill ${tone}`}>
                <Icon className="size-5" />
              </span>
              <div>
                <p className="font-semibold text-ink">
                  <span className="sr-only">Step {i + 1}: </span>
                  {title}
                </p>
                <p className="mt-0.5 text-sm text-ink-2">{text}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-3 hidden text-sm text-ink-3 pointer-fine:block">
          Keyboard or TV remote: the arrow keys move around, Enter opens, Esc goes back.{' '}
          <button
            type="button"
            onClick={openShortcuts}
            className="-my-2.5 inline-block cursor-pointer rounded-sm py-2.5 underline decoration-line underline-offset-4 hover:text-maroon hover:decoration-maroon"
          >
            All shortcuts
          </button>
        </p>
        <Button
          variant="secondary"
          size="sm"
          icon={<CheckIcon />}
          onClick={dismiss}
          className="mt-4 w-full sm:hidden"
        >
          Got it
        </Button>
      </div>
    </section>
  )
}

/** Opens the strip from the home intro band (on a maroon band: paper outline, gold focus ring). */
export function HowItWorksChip() {
  const help = useHelp()
  return (
    <button
      type="button"
      onClick={help}
      className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-pill border border-on-band/45 px-4 text-sm font-semibold text-on-band transition-[background-color,border-color,translate] duration-200 hover:border-on-band/80 hover:bg-on-band/10 motion-safe:active:translate-y-px"
    >
      <HelpIcon className="size-4" />
      How it works
    </button>
  )
}
