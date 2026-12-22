import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { installTapMarks } from './tapMarks'

it('marks only the control that was pressed, before its own handler runs', () => {
  const stop = installTapMarks()
  let markedInHandler = false
  render(
    <>
      <button
        type="button"
        aria-pressed
        onClick={(e) => (markedInHandler = e.currentTarget.hasAttribute('data-tapped'))}
      >
        <span>Save</span>
      </button>
      <button type="button" aria-pressed>
        Other
      </button>
    </>,
  )
  fireEvent.click(screen.getByText('Save'))
  expect(markedInHandler).toBe(true)
  expect(screen.getByText('Other')).not.toHaveAttribute('data-tapped')
  stop()
})
