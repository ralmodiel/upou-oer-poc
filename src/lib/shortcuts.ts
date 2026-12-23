import { useCallback, useEffect, useEffectEvent } from 'react'
import { useBlocker, useLocation, useNavigate, type BlockerFunction } from 'react-router'
import { usePersistentState } from './storage'
import { stepsBackTo, trailIndex, useTrail } from './trail'

// Window events keep the shell, the header search and pages decoupled.
export const FOCUS_SEARCH_EVENT = 'upou:focus-search'
export const OPEN_SHORTCUTS_EVENT = 'upou:open-shortcuts'

/** Expands (on phones) and focuses the header search field. */
export const focusSearch = () => window.dispatchEvent(new Event(FOCUS_SEARCH_EVENT))
/** Opens the keyboard shortcuts sheet. */
export const openShortcuts = () => window.dispatchEvent(new Event(OPEN_SHORTCUTS_EVENT))

/** Runs `handler` for one of the app events above while mounted. */
export function useAppEvent(name: string, handler: () => void) {
  const onEvent = useEffectEvent(handler)
  useEffect(() => {
    const listener = () => onEvent()
    window.addEventListener(name, listener)
    return () => window.removeEventListener(name, listener)
  }, [name])
}

const NON_TEXT_INPUTS = new Set([
  'button',
  'checkbox',
  'radio',
  'submit',
  'reset',
  'range',
  'color',
  'file',
])

/** True when typing would go into `target` (text inputs, textareas, selects, contenteditable). */
export function isEditable(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable) return true
  if (target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) return true
  return target instanceof HTMLInputElement && !NON_TEXT_INPUTS.has(target.type)
}

/**
 * True for a key that a composing keyboard (Japanese, Chinese…) takes for itself, as ↓ to go through
 * the characters it offers. On a Mac it still arrives as ArrowDown or Escape; the code tells.
 */
export const isComposing = (e: KeyboardEvent): boolean => e.isComposing || e.keyCode === 229

// A field holding text keeps it on Esc; anything else steps back.
const holdsText = (el: HTMLElement) =>
  el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement
    ? el.value !== ''
    : el.isContentEditable && el.textContent !== ''

export const topDialog = () => {
  const dialogs = document.querySelectorAll<HTMLDialogElement>('dialog[open]')
  return dialogs.length ? dialogs[dialogs.length - 1] : null
}
export const hasOpenDialog = () => topDialog() !== null

// requestClose fires `cancel` first (animated exits); older browsers close at once.
function closeDialog(dialog: HTMLDialogElement) {
  if (typeof dialog.requestClose === 'function') dialog.requestClose()
  else dialog.close()
}

const isWatch = (path: string) => path.startsWith('/watch/')

// Back on the home with nothing behind it: the top of the page and the hero's Play, as a TV app's
// Back does (reloading the home would leave focus on a card scrolled out of view).
function backToTop() {
  const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches
  const entry = document.querySelector<HTMLElement>('[data-spatial="entry"]')
  // The top, or on a short screen (a phone on its side) only as near it as keeps the hero's Play,
  // which takes focus, in view above the foot of the screen (its scroll padding: the tab bar).
  const foot = parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom) || 0
  const below = entry
    ? entry.getBoundingClientRect().bottom + window.scrollY - innerHeight + foot
    : 0
  window.scrollTo({ top: Math.max(0, below), behavior: smooth ? 'smooth' : 'auto' })
  entry?.focus({ preventScroll: true })
}

/**
 * Back = previous in-app page when there is one, otherwise home (deep links, replaced entries);
 * on the home itself, the top of the page. From the player it steps over the videos watched in a
 * row to the page the first one was opened from (the home, usually); with only videos behind, it
 * goes home.
 */
export function useGoBack() {
  const navigate = useNavigate()
  const { key, pathname } = useLocation()
  return useCallback(() => {
    // The browser router keeps the entry index in history.state (0 = first page of this visit,
    // also after a replace); without it (memory router in tests) fall back to the location key.
    const idx = (window.history.state as { idx?: number } | null)?.idx
    const hasPrevious = idx === undefined ? key !== 'default' : idx > 0
    if (isWatch(pathname)) {
      const steps = stepsBackTo((path) => !isWatch(path))
      if (steps !== null) return void navigate(-steps)
      // Pages from before the trail began (a reload without storage): the one before them.
      const known = trailIndex()
      const unknownBefore = idx === undefined ? hasPrevious && known <= 0 : idx > known
      if (unknownBefore) return void navigate(-(Math.max(known, 0) + 1))
      return void navigate('/', { replace: !hasPrevious })
    }
    if (hasPrevious) void navigate(-1)
    else if (pathname === '/') backToTop()
    else void navigate('/', { replace: true })
  }, [key, navigate, pathname])
}

/**
 * Whether `/` and `?` work, on unless switched off in the Shortcuts sheet (only a stored false is
 * off). Keys that type a character need this: people who speak to their device, or press keys by
 * accident, set them off without meaning to (WCAG 2.1.4).
 */
export function useCharacterKeys() {
  const [stored, setStored] = usePersistentState<unknown>('upou:keys', true)
  return [stored !== false, (on: boolean) => setStored(on)] as const
}

/**
 * App-wide keys, mounted once in AppLayout:
 * Esc and Backspace = Back (an open <dialog> closes instead; a text field with content is only
 * blurred and keeps its text, an empty one steps back; Backspace still types in fields),
 * `/` = focus search, `?` = shortcuts sheet. Events with defaultPrevented are ignored, so a
 * component that handles a key itself just calls preventDefault.
 */
export function useGlobalShortcuts() {
  useTrail()
  const goBack = useGoBack()
  const [characterKeys] = useCharacterKeys()
  const onKeyDown = useEffectEvent((e: KeyboardEvent) => {
    if (e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return
    const editing = isEditable(e.target)
    if (e.key === 'Escape' || (e.key === 'Backspace' && !editing)) {
      const dialog = topDialog()
      if (dialog) {
        // Esc closes it natively; Backspace asks for the same.
        if (e.key === 'Backspace') {
          e.preventDefault()
          closeDialog(dialog)
        }
        return
      }
      if (editing) {
        const field = e.target as HTMLElement
        field.blur()
        if (holdsText(field)) return
      }
      e.preventDefault()
      goBack()
    } else if (editing || !characterKeys) {
      return
    } else if (e.key === '/') {
      e.preventDefault()
      focusSearch()
    } else if (e.key === '?') {
      // Never stack the sheet on top of another dialog.
      if (hasOpenDialog()) return
      e.preventDefault()
      openShortcuts()
    }
  })

  useEffect(() => {
    const listener = (e: KeyboardEvent) => onKeyDown(e)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])
}

// The sheets and the menu have no history entry of their own (the quick look has).
const holdsBack: BlockerFunction = ({ historyAction }) =>
  historyAction === 'POP' && document.querySelector('dialog.tv-sheet[open], [role="menu"]') !== null

/**
 * The browser's own Back, which is also what the Back button of some TV remotes does (LG), with a
 * sheet or the menu open: closes it, as the Back keys do, instead of changing the page under it.
 * On the first page of a visit there is nothing to hold: it leaves the site. Mounted once in
 * AppLayout, on its own: it renders with every change of the router's state.
 */
export function HeldBack() {
  const held = useBlocker(holdsBack)
  useEffect(() => {
    if (held.state !== 'blocked') return
    document.activeElement?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true }),
    )
    held.reset()
  }, [held])
  return null
}
