// The last step for legacy-layers.css (vite.config.ts), which only engines before Chromium 99 load
// (and Safari before 15.4, which needs less of it):
// the TVs of 2021 to 2023 (LG webOS 6 to 23, Samsung Tizen 6.5 and 7) are Chromium 79 to 94. One
// word such an engine does not know makes it drop the whole rule, and neither Tailwind nor Vite
// rewrites these, so their few shapes are said in older words here.
const CLASS = String.raw`\.(?:\\.|[\w-])+`

/** The top-level blocks of a stylesheet: [what stands before the brace, what is inside]. */
export function* blocks(css: string): Generator<[string, string]> {
  for (let at = 0, open; (open = css.indexOf('{', at)) >= 0;) {
    let depth = 1
    let end = open + 1
    for (; end < css.length && depth > 0; end++)
      depth += css[end] === '{' ? 1 : css[end] === '}' ? -1 : 0
    // Statements without a block (`@layer a,b;`) may come first.
    yield [css.slice(at, open).replace(/^.*;/s, ''), css.slice(open + 1, end - 1)]
    at = end
  }
}

// `:focus-visible` needs 86; without it a remote's user sees no ring at all. `inset` came one
// version later.
const FOCUS = /(?<!\\):focus-visible/g
const beforeFocusVisible = (css: string) =>
  `@supports not (inset:0){${css.replace(FOCUS, ':focus')}}`

const focusRules = (css: string): string =>
  Array.from(blocks(css), ([head, body]) => {
    const inner = /^@(media|supports)/.test(head) ? focusRules(body) : head.match(FOCUS) && body
    return inner ? `${head}{${inner}}` : ''
  }).join('')

/** The app's own (unlayered) rules for keyboard focus, for those engines. */
export const olderFocus = (css: string) => beforeFocusVisible(focusRules(css))

// Flex gap needs 84 (webOS 6 is 79). In a plain row or column a margin says the same; one that wraps
// or turns with the screen's width goes without. `appearance` came with it in Chromium, `inset` in
// Safari (14.1), which loads this file up to 15.3.
const gapMargins = (css: string) => {
  const item = '>*+:not([class*=ml-]):not(.absolute):not(.sr-only)'
  const plain = ":not([class*=grid]):not([class*=flex-wrap]):not([class*=':flex-'])"
  const rules = Array.from(
    css.matchAll(/(?<=\})(\.gap-(?:x-)?\d(?:\\.|\d)*)\{(?:column-)?gap:([^}]+)\}/g),
    ([, name, size]) =>
      `${name}[class*=flex]:not([class*=flex-col])${plain}${item}{margin-left:${size}}` +
      // An icon and bare text: only the icon can carry it.
      `${name}[class*=flex]${plain}>svg:only-child{margin-right:${size}}` +
      (name!.includes('-x-') ? '' : `${name}[class*=flex-col]${plain}${item}{margin-top:${size}}`),
  )
  return `@supports (not (appearance:none)) and (not (inset:0)){${rules.join('')}}`
}

export const olderWords = (css: string) =>
  css
    // :is() and :where() need 88. `.x:is(:where(.group):hover *)` (group-hover:) → `.group:hover .x`.
    // Two of them on one class (motion only) have no plain form: left to be dropped.
    .replace(
      new RegExp(
        String.raw`(${CLASS}):is\(:where\((${CLASS})\)([^\s()]*) \*\)(?!:(?:is|not)\()`,
        'g',
      ),
      '$2$3 $1',
    )
    // `.x:where([data-theme=dark],[data-theme=dark] *)` (dark:) → `[data-theme=dark] .x`
    .replace(new RegExp(String.raw`(${CLASS}):where\((\[data-theme=dark\]),\2 \*\)`, 'g'), '$2 $1')
    // `:where(.space-y-2>:not(:last-child))` → what is inside
    .replace(new RegExp(String.raw`:where\((${CLASS}>:not\(:last-child\))\)`, 'g'), '$1')
    // Without this one an element with `hidden` and a display class shows.
    .replace('[hidden]:where(:not([hidden=until-found]))', '[hidden]')
    // The defaults of Tailwind's --tw-* variables, meant for old Safari and Firefox: without
    // @property (see olderRules) every border, ring, shadow and gradient would vanish.
    .replace(/@supports \(\(\(-webkit-hyphens:[^{]*\{/, '@supports not (accent-color:red){')
    // `translate` needs 104 (the engines here know no `scale` either, so nothing else is lost).
    .replace(
      /(?<=[;{])translate:var\(--tw-translate-x\) var\(--tw-translate-y\)/g,
      'transform:translate(var(--tw-translate-x),var(--tw-translate-y))',
    )
    .replace(
      /(?<=[{}])[^{}]*(?<!\\):focus-visible[^{}]*\{[^{}]*\}/g,
      (rule) => rule + beforeFocusVisible(rule),
    )
    // Units, in the values only: a class keeps its name (`max-h-[calc(100dvh-2rem)]`).
    .replace(/\{[^{}]+\}/g, (values) =>
      values
        // dvh needs 108, lh 109 (its only use is card titles, set `/snug`).
        .replace(/(\d)dvh\b/g, '$1vh')
        .replace(/:([\d.]+)lh\b/g, (_, n) => `:${n * 1.375}em`)
        // Container units need 105; all of them size a card's own text, and a card is about 17vw on a TV.
        .replace(/([\d.]+)cqi\b/g, (_, n) => `${+(n * 0.17).toFixed(3)}vw`),
    ) + gapMargins(css)

/** Every stylesheet goes through this one. */
export const olderRules = (css: string) =>
  css
    // `(width < 64rem)` leaves Vite as `not (min-width:64rem)`, which Chromium reads inside an
    // `and`, or without a media type, only from 104.
    .replace(
      /\(not \(min-(\w+):([\d.]+)rem\)\)|not \(min-(\w+):([\d.]+)rem\)/g,
      (_, a, m, b = a, n = m) => `(max-${b}:${+(n - 0.001).toFixed(3)}rem)`,
    )
    // Chromium 85 to 87 (webOS 22, Tizen 6.5) crash on the second page load when a stylesheet with
    // @property comes from the cache. `accent-color` came with 93, Safari 15.4 and Firefox 92.
    .replace(/(?:@property [^{]*\{[^}]*\})+/g, (rules) => `@supports (accent-color:red){${rules}}`)
