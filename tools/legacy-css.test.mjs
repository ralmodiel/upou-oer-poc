import { expect, test } from 'vitest'
import { olderFocus, olderRules, olderWords } from './legacy-css.ts'

// What Tailwind and Vite write, and the same for Chromium 79 to 94 (the TVs of 2021 to 2023).
test.each([
  [
    '.group-hover\\:underline:is(:where(.group):hover *){color:red}',
    '.group:hover .group-hover\\:underline{color:red}',
  ],
  [
    '.dark\\:hidden:where([data-theme=dark],[data-theme=dark] *){display:none}',
    '[data-theme=dark] .dark\\:hidden{display:none}',
  ],
  [':where(.space-y-2>:not(:last-child)){margin:1px}', '.space-y-2>:not(:last-child){margin:1px}'],
  ['[hidden]:where(:not([hidden=until-found])){display:none}', '[hidden]{display:none}'],
  [
    '@supports (((-webkit-hyphens:none)) and (not (margin-trim:inline))){*{--tw-ring:0}}',
    '@supports not (accent-color:red){*{--tw-ring:0}}',
  ],
  [
    '.x{translate:var(--tw-translate-x) var(--tw-translate-y)}',
    '.x{transform:translate(var(--tw-translate-x),var(--tw-translate-y))}',
  ],
  [
    '.x{height:100dvh;min-height:2lh;padding:10cqi}',
    '.x{height:100vh;min-height:2.75em;padding:1.7vw}',
  ],
  ['.h-\\[100dvh\\]{height:100dvh}', '.h-\\[100dvh\\]{height:100vh}'],
])('older words for %s', (css, older) => {
  expect(olderWords(css).startsWith(older)).toBe(true)
})

test('a flex gap becomes margins, only where flex gap is unknown', () => {
  const css = olderWords('.x{color:red}.gap-1\\.5{gap:6px}')
  expect(css).toContain(
    '.x{color:red}.gap-1\\.5{gap:6px}@supports (not (appearance:none)) and (not (inset:0)){',
  )
  expect(css).toContain('>*+:not([class*=ml-]):not(.absolute):not(.sr-only){margin-left:6px}')
})

test('"narrower than" media queries avoid the nested not', () => {
  expect(olderRules('@media (min-width:64rem) and (not (min-width:96rem)){')).toBe(
    '@media (min-width:64rem) and (max-width:95.999rem){',
  )
  expect(olderRules('@media not (min-width:48rem){')).toBe('@media (max-width:47.999rem){')
})

test('a keyboard focus rule also comes with :focus, where :focus-visible is unknown', () => {
  expect(olderWords('.a{color:red}.b\\:focus-visible:focus-visible{outline:0}')).toContain(
    '@supports not (inset:0){.b\\:focus-visible:focus{outline:0}}',
  )
  expect(olderWords('a{color:red}:focus-visible{outline:0}')).toContain('{:focus{outline:0}}')
  expect(olderFocus('.a{b:c}@media (hover:hover){.a:hover{b:c}.a:focus-visible{b:c}}')).toBe(
    '@supports not (inset:0){@media (hover:hover){.a:focus{b:c}}}',
  )
})

test('@property is kept from the engines that crash on it', () => {
  expect(olderRules('.a{b:c}@property --x{inherits:false}@property --y{inherits:true}')).toBe(
    '.a{b:c}@supports (accent-color:red){@property --x{inherits:false}@property --y{inherits:true}}',
  )
})
