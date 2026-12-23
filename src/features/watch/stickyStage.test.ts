import { describe, expect, it } from 'vitest'

// jsdom applies no stylesheets, so these read watch.css itself. Tests run from the repo root.
type Fs = { readFileSync(path: string, encoding: 'utf8'): string }
const node = (globalThis as unknown as { process: { getBuiltinModule(id: 'node:fs'): Fs } }).process
const read = (path: string) => node.getBuiltinModule('node:fs').readFileSync(path, 'utf8')
const css = read('src/features/watch/watch.css')

// The block that makes the Back row and the stage sticky: from its @media to the next top-level rule.
const start = css.indexOf('@media (width < 64rem) {\n  html[data-watch] {\n    /* The stage')
const sticky = css.slice(start, css.indexOf('@keyframes watch-stage-stick'))

describe('the sticky stage under lg', () => {
  it('sticks on every screen below lg, whatever its orientation or height', () => {
    expect(start).toBeGreaterThan(-1)
    expect(sticky).toMatch(/\.watch-back-row,\s*\.watch-stage-wrap \{\s*position: sticky;/)
    // The old gate (upright, 600px tall) must not come back around the sticky rules.
    expect(css).not.toMatch(/orientation: portrait\) and \(height >= 37\.5rem\)/)
  })

  it('caps the stuck stage by paint, not box: scale and a higher sticky place', () => {
    expect(sticky).toContain('--stuck-h: min(')
    expect(sticky).toContain('46svh')
    expect(css).toContain('scale: tan(atan2(var(--stuck-h), var(--rest-h)))')
    expect(sticky).toMatch(/top: calc\(var\(--header-h\) \+ var\(--stack\) - var\(--tuck, 0px\)\)/)
  })

  it('keeps focused rows clear of the stack as it is stuck', () => {
    expect(sticky).toMatch(
      /scroll-padding-top: calc\(\s*var\(--header-h\) \+ var\(--stack\) \+ var\(--stuck-h\) \+ var\(--focus-air, 1rem\)\s*\)/,
    )
  })

  it('spares a row of Up next its air where the room under the stuck stage is about one row', () => {
    // 1rem at most, else half of what the room (the screen less the header, stack, stuck stage, tab
    // bar and home indicator) has beyond a 6.5rem row: at 740x360 a focused row ended 8px under the bar.
    expect(sticky).toMatch(/--focus-air: clamp\(\s*0px,[^;]*- 6\.5rem[^;]*\/\s*2,\s*1rem\s*\);/)
    expect(sticky).toMatch(
      /--focus-air: clamp\([^;]*var\(--tabbar-h\) -\s*env\(safe-area-inset-bottom/,
    )
  })

  it('leaves nothing pushed down sideways where the stage cannot shrink (before Safari 26)', () => {
    // Relative, with the sticky place's `top` kept, the player stood 65px low, over the title.
    expect(sticky).toMatch(
      /@supports not \(\(animation-timeline[^@]*@media \(orientation: landscape\) \{[^@]*\.watch-stage-wrap \{\s*position: relative;\s*top: auto;/,
    )
  })

  it('leaves lg and up alone: nothing sticky outside the below-lg media query', () => {
    const outside = css.slice(0, start) + css.slice(start + sticky.length)
    expect(outside).not.toMatch(/position: sticky/)
  })
})

describe('phone fixes read from watch.css', () => {
  it('counts the home-indicator inset in the tab bar clearance for focus and More…', () => {
    expect(css).toMatch(
      /html\[data-watch\] \{\s*scroll-padding-bottom: calc\(\s*var\(--tabbar-h\) \+ env\(safe-area-inset-bottom, 0px\) \+ var\(--focus-air, 1rem\)\s*\);/,
    )
  })

  it('shows a scrolled page at once (no blank page under the preview) and gives no reveal', () => {
    expect(css).toContain('.watch-page:has(.watch-stage .reel):not([data-scrolled]) .watch-aside')
    expect(css).not.toMatch(/\.watch-page:not\(:has\(\.watch-stage \.reel\)\)/)
  })

  it('lets presses through the hidden title, which the lowered stage covers in a tall window', () => {
    // At 1920 x 1200 it lay over Sound and Skip preview and took every press.
    expect(css).toMatch(
      /:has\(\.watch-stage \.reel\) \.watch-stage-wrap ~ article h1 \{\s*visibility: visible;\s*pointer-events: none;/,
    )
  })

  it('rests the stage wholly above the tab bar on a phone on its side', () => {
    expect(css).toMatch(
      /@media \(width < 48rem\) \{\s*html\[data-watch\] \{\s*--stage-cap: calc\(\s*\(var\(--screen-h\) - 8rem - var\(--tabbar-h\) - env\(safe-area-inset-bottom, 0px\)\) \* 16 \/ 9\s*\);/,
    )
  })

  it('lets Back and the picture scroll away where, pinned, they left a strip to read in', () => {
    expect(css).toMatch(
      /@media \(height < 16rem\),\s+\(height < 20rem\) and \(width < 30rem\),\s+\(height < 28rem\) and \(max-aspect-ratio: 4 \/ 3\) \{[^@]*\.watch-stage-wrap \{\s*position: relative;/,
    )
  })

  it('stands Back beside the picture at rest on a phone on its side, clear of it', () => {
    // In a row of its own it left 164 x 92px of video on a 640 x 280 window.
    expect(sticky).toMatch(
      /@media \(16rem <= height <= 30rem\)[^@]*--back-h: 0\.5rem;\s*--stage-cap: min\(\s*100vw - 2 \* \(var\(--gutter\) \+ 6\.5rem\),[^@]*\.watch-back-row \{\s*margin-bottom: -3rem;/,
    )
  })

  it("sizes the preview's type by its stage, so double text never runs into its buttons", () => {
    const reel = read('src/features/reel/reel.css')
    expect(reel).toContain('--rem: min(1rem, max(16px, 5cqh));')
    expect(reel).not.toMatch(/clamp\(\s*[\d.]+rem/)
  })

  it('draws the stage buttons out by the stage scale, which animates with the stage', () => {
    expect(css).toMatch(/@property --stage-s \{\s*syntax: '<number>';/)
    expect(css).toContain('animation: watch-stage-scale linear both;')
    expect(css).toContain('inset: min(0px, calc((100% - 44px / var(--stage-s, 1)) / 2));')
  })

  it("grows the preview's buttons upward, clear of the stage's clipped foot", () => {
    expect(css).toMatch(
      /\.watch-stage \.reel-btn::after \{\s*inset: min\(0px, calc\(100% - 44px \/ var\(--stage-s, 1\)\)\)\s+min\(0px, calc\(\(100% - 44px \/ var\(--stage-s, 1\)\) \/ 2\)\) 0;/,
    )
  })

  it('lifts the page above the footer, so the floating Back is never under its links', () => {
    expect(css).toMatch(/\.watch-page \{[^}]*isolation: isolate;[^}]*z-index: 1;/)
  })

  it('draws every touch target out to 44px with an ::after, never padding', () => {
    const block = css.slice(css.indexOf('Touch: a standalone control'))
    expect(block).toContain('@media (pointer: coarse)')
    expect(block).toContain('inset: min(0px, calc((100% - 44px) / 2))')
    for (const name of ['.watch-back', '.watch-refresh', '.watch-upnext-more', '.watch-cite-copy'])
      expect(block).toContain(name)
  })
})
