// Menu: a small dropdown — a trigger button and a popup of actions in `sections`. An item with
// `checked` set is a radio item (aria-checked). Keyboard: Enter/Space opens and focuses the first
// item, ↑ ↓ move (wrapping), Home/End jump, Esc or Backspace closes and refocuses the trigger, Tab
// or focus leaving closes. The popup owns its arrow keys (role=menu), so spatial navigation stays out.
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { CheckIcon } from '../icons'

export interface MenuItem {
  label: string
  icon?: ReactNode
  onSelect: () => void
  checked?: boolean
  /** Small trailing note, e.g. the key that does the same. */
  hint?: string
}

export interface MenuSection {
  title?: string
  items: MenuItem[]
}

export interface MenuProps {
  /** Accessible name of the trigger, also its tooltip. */
  label: string
  /** Trigger content: an icon, text or both. */
  children: ReactNode
  sections: MenuSection[]
  triggerClassName?: string
  className?: string
}

// Items turn to glass on hover and focus, as the other chrome controls (a light rim, a hairline and
// a soft drop); focus adds the TV glow, with the ring inside the item.
const ITEM =
  'flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-ink-2 transition-[background-color,color,box-shadow] hover:bg-frost-2 hover:text-ink hover:shadow-(--shadow-glass) focus-visible:bg-frost-2 focus-visible:text-ink focus-visible:shadow-[var(--shadow-glass),var(--shadow-glow)] focus-visible:-outline-offset-2 aria-checked:font-semibold aria-checked:text-maroon [&>svg]:size-4.5 [&>svg]:shrink-0'

export default function Menu({
  label,
  children,
  sections,
  triggerClassName = '',
  className = '',
}: MenuProps) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const popup = useRef<HTMLDivElement>(null)
  const id = useId()

  const items = () =>
    Array.from(popup.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? [])

  const close = (refocus = false) => {
    setOpen(false)
    if (refocus) trigger.current?.focus()
  }

  // Once open: focus the first item; a press outside closes.
  useEffect(() => {
    if (!open) return
    popup.current?.querySelector<HTMLElement>('[role^="menuitem"]')?.focus()
    const onPointerDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const list = items()
    const index = list.indexOf(e.target as HTMLElement)
    const go = (i: number) => {
      e.preventDefault()
      const item = list[(i + list.length) % list.length]
      item?.focus()
      // Large text: the menu scrolls, and Firefox leaves an entry it shows half of where it is.
      item?.scrollIntoView?.({ block: 'nearest' })
    }
    if (e.key === 'ArrowDown') go(index + 1)
    else if (e.key === 'ArrowUp') go(index - 1)
    else if (e.key === 'Home') go(0)
    else if (e.key === 'End') go(list.length - 1)
    else if (e.key === 'Escape' || e.key === 'Backspace') {
      // Backspace too: a remote's Back closes the menu rather than leaving the page.
      e.preventDefault()
      close(true)
    } else if (e.key === 'Tab') setOpen(false)
  }

  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!root.current?.contains(e.relatedTarget as Node | null)) setOpen(false)
  }

  return (
    <div ref={root} className={`relative ${className}`} onBlur={onBlur}>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={label}
        title={label}
        data-spatial="aside"
        onClick={() => setOpen((o) => !o)}
        className={triggerClassName}
      >
        {children}
      </button>
      {open && (
        <div
          ref={popup}
          id={id}
          role="menu"
          aria-label={label}
          onKeyDown={onKeyDown}
          className="absolute top-full right-0 z-50 mt-1.5 max-[18rem]:-right-3 max-h-[calc(var(--screen-h)-var(--header-h)-var(--tabbar-h)-env(safe-area-inset-bottom,0px)-1rem)] [@media(max-height:16rem)]:max-h-none min-w-[min(15rem,calc(100vw-3rem))] overflow-y-auto shell-scroll rounded-card border border-glass-border bg-surface p-1.5 text-sm shadow-[inset_0_1px_0_var(--color-rim),var(--shadow-elev-3)] motion-safe:transition-[opacity,translate] motion-safe:duration-150 motion-safe:starting:-translate-y-1 motion-safe:starting:opacity-0"
        >
          {sections.map((section, i) => (
            <div
              key={section.title ?? i}
              role="group"
              aria-label={section.title}
              className={i > 0 ? 'mt-1 border-t border-glass-border pt-1' : undefined}
            >
              {section.title && (
                <p aria-hidden="true" className="eyebrow px-2.5 pt-2 pb-1">
                  {section.title}
                </p>
              )}
              {section.items.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  role={item.checked === undefined ? 'menuitem' : 'menuitemradio'}
                  aria-checked={item.checked}
                  tabIndex={-1}
                  onClick={() => {
                    close(true)
                    item.onSelect()
                  }}
                  className={ITEM}
                >
                  {item.icon}
                  <span className="flex-1">{item.label}</span>
                  {item.checked && <CheckIcon className="text-maroon" />}
                  {item.hint && (
                    <kbd className="rounded-md border border-glass-border bg-surface-2 px-1.5 py-0.5 font-sans text-xs font-semibold text-ink-3">
                      {item.hint}
                    </kbd>
                  )}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
