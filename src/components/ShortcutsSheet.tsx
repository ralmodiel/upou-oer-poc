// ShortcutsSheet: native modal <dialog> listing the app's keys (keyboard or TV remote). Opens on
// OPEN_SHORTCUTS_EVENT (the `?` key, or `openShortcuts()` from a link). Mount once in AppLayout.
import { useId, useRef } from 'react'
import { OPEN_SHORTCUTS_EVENT, useAppEvent, useCharacterKeys } from '../lib/shortcuts'
import { useBackdropClose } from './hooks'
import { CloseIcon } from './icons'
import IconButton from './ui/IconButton'
import Toggle from './ui/Toggle'
import './pages.css'

// `character`: a key that types one, so it can be switched off below.
const KEYS: { keys: string[]; text: string; character?: true }[] = [
  { keys: ['←', '→', '↑', '↓'], text: 'Move the highlight to the nearest card or control' },
  {
    keys: ['↓', '↑'],
    text: '↓ goes to the next row of cards; ↑ right after comes back to the card’s Save button',
  },
  { keys: ['←', '→'], text: 'Along a row of chips (↑ or ↓ leaves the row)' },
  { keys: ['Enter'], text: 'Open the highlighted video or press the control' },
  { keys: ['Esc', 'Backspace'], text: 'Back: closes an open panel first, then the previous page' },
  { keys: ['Tab'], text: 'Next control; in a grid it moves on past the cards (Shift + Tab: back)' },
  { keys: ['Home', 'End'], text: 'First or last card in a grid' },
  { keys: ['PgUp', 'PgDn'], text: 'Previous or next section of the page' },
  { keys: ['/'], text: 'Jump to search', character: true },
  { keys: ['?'], text: 'Show this sheet', character: true },
]

export default function ShortcutsSheet() {
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const titleId = useId()
  const [characterKeys, setCharacterKeys] = useCharacterKeys()

  useAppEvent(OPEN_SHORTCUTS_EVENT, () => {
    const el = dialog.current
    if (!el || el.open) return
    opener.current = document.activeElement as HTMLElement | null
    el.showModal()
  })

  const close = () => dialog.current?.close()
  const backdrop = useBackdropClose(close)

  return (
    <dialog
      ref={dialog}
      tabIndex={-1}
      aria-labelledby={titleId}
      {...backdrop}
      // Older TVs (Chromium 79 to 87) do not give the focus back when a dialog closes.
      onClose={() => opener.current?.focus({ preventScroll: true })}
      className="tv-sheet m-auto w-[min(32rem,calc(100%-min(2rem,10vw)-2*var(--inset-x)))] shell-scroll rounded-card border border-glass-border bg-surface p-0 text-ink shadow-(--shadow-elev-3) outline-none backdrop:bg-overlay motion-safe:transition-[opacity,translate] motion-safe:duration-200 motion-safe:starting:open:translate-y-2 motion-safe:starting:open:opacity-0"
    >
      <div className="p-(--sheet-pad)">
        <div className="tv-sheet-bar flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Keyboard and remote</p>
            <h2 id={titleId} className="mt-1 font-display text-2xl leading-tight">
              Shortcuts
            </h2>
          </div>
          <IconButton label="Close" icon={<CloseIcon />} onClick={close} className="-mt-1 -mr-2" />
        </div>
        <p className="mt-2 text-sm text-ink-2">
          The arrow keys of a keyboard or a TV remote move a highlight around the whole page.
        </p>
        <dl className="mt-3 divide-y divide-line text-sm">
          {KEYS.map(({ keys, text, character }) => (
            <div key={text} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2">
              <dt className="flex w-24 min-w-min shrink-0 flex-wrap items-center gap-1 max-[18rem]:w-full sm:w-31">
                {keys.map((key) => (
                  // The system's font: the web font has ↑ and ↓ but not ← and →.
                  <kbd
                    key={key}
                    className="inline-block min-w-7 rounded-md border border-glass-border bg-surface-2 px-1.5 py-0.5 text-center font-[system-ui] text-xs font-semibold text-ink"
                  >
                    {key}
                  </kbd>
                ))}
                {character && !characterKeys && <span className="text-xs text-ink-3">off</span>}
              </dt>
              <dd className="flex-1 basis-28 text-ink-2">{text}</dd>
            </div>
          ))}
        </dl>
        <div className="border-y border-line">
          <Toggle label="Use the / and ? keys" checked={characterKeys} onChange={setCharacterKeys}>
            Turn off if you use voice control or hit keys by accident.
          </Toggle>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-ink-3">
          Inside the video, Space, K and the arrow keys belong to YouTube’s player; click the player
          first to use them.
        </p>
      </div>
    </dialog>
  )
}
