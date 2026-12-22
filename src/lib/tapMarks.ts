/**
 * Marks each button and link with data-tapped once it is pressed, for the small answers in
 * micro.css: an icon pops because it was pressed, never because a page opened with it already on.
 * Runs on capture, so the mark is there before React draws the new state. Returns the stop.
 */
export function installTapMarks(): () => void {
  const onClick = (e: MouseEvent) => {
    if (e.target instanceof Element) e.target.closest('button, a')?.setAttribute('data-tapped', '')
  }
  document.addEventListener('click', onClick, true)
  return () => document.removeEventListener('click', onClick, true)
}
