// Toggle: a row with `label`, a line of text about it (`children`) and a switch, 40px tall.
// `disabled` is for a switch that does not apply (it needs watch history): it stays focusable, so the
// remote and screen readers still reach it and hear why, but shows off and ignores presses.
import { useId, type ReactNode } from 'react'

export default function Toggle({
  label,
  checked,
  disabled = false,
  onChange,
  children,
}: {
  label: string
  checked: boolean
  disabled?: boolean
  onChange: (next: boolean) => void
  children: ReactNode
}) {
  const labelId = useId()
  const textId = useId()
  const on = checked && !disabled
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 py-3">
      {/* Large text: with less than 9rem beside the switch, the words take the whole row. */}
      <div className={`flex-1 basis-36 ${disabled ? 'opacity-70' : ''}`}>
        <p id={labelId} className="font-medium text-ink">
          {label}
        </p>
        <p id={textId} className="mt-0.5 text-sm text-ink-2">
          {children}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-disabled={disabled || undefined}
        aria-labelledby={labelId}
        aria-describedby={textId}
        onClick={() => {
          if (!disabled) onChange(!checked)
        }}
        className="group ml-auto inline-flex h-10 w-14 shrink-0 cursor-pointer items-center justify-center rounded-pill aria-disabled:cursor-not-allowed"
      >
        {/* Off: an outlined track with a grey knob; on: a forest track with a light knob. Faded here,
            not on the button, whose focus ring keeps its strength. */}
        <span
          aria-hidden="true"
          className="relative h-6 w-11 rounded-pill border-2 border-ink-3 bg-surface transition-colors group-aria-checked:border-forest group-aria-checked:bg-forest group-aria-disabled:opacity-50 motion-reduce:transition-none"
        >
          <span className="absolute top-0.5 left-0.5 size-4 rounded-full bg-ink-3 transition-[translate,background-color,width] group-aria-checked:translate-x-5 motion-safe:group-active:not-group-aria-disabled:w-5 motion-safe:group-active:group-aria-checked:translate-x-4 group-aria-checked:bg-on-accent motion-reduce:transition-none" />
        </span>
      </button>
    </div>
  )
}
