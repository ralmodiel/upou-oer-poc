import { afterEach, describe, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('format', () => {
  it('shows publish dates in Manila time wherever the viewer is', async () => {
    vi.stubEnv('TZ', 'America/New_York')
    const { formatDate, yearOf } = await import('./format')
    expect(formatDate('2026-01-25T02:15:36+08:00')).toBe('Jan 25, 2026')
    expect(yearOf('2026-01-01T02:00:00+08:00')).toBe(2026)
  })

  it('tolerates invalid dates', async () => {
    const { formatDate, yearOf } = await import('./format')
    expect(formatDate('not a date')).toBe('')
    expect(yearOf('')).toBeNaN()
  })

  it('tells a title in Filipino from one in English by its small words', async () => {
    const { langOf } = await import('./format')
    for (const title of [
      'Kung Paano Iniligaw Ako ng Wikang Ingles |',
      'KALUSUGAN AY KARAPATAN | Episode 08: Autism and ADHD',
      'OPEN Talk Episode 42 – Mga Wika Natin ‘To: Ang Kalagayan at Hinaharap ng Multilingguwal',
    ])
      expect(langOf(title), title).toBe('fil')
    for (const title of [
      'Phu Lang Pottery Village',
      'FASTLearn Episode 27 – What is La Niña?',
      'Pre, During, and Beyond the COVID-19 Pandemic | Sr. Merceditas Ang, SPC',
      '',
    ])
      expect(langOf(title), title).toBeUndefined()
  })

  it('keeps a title’s "|" on the line of the words before it', async () => {
    const { showTitle } = await import('./format')
    expect(showTitle('Simulation | Part 1 | Dr. Cruz')).toBe(
      'Simulation\u00a0| Part 1\u00a0| Dr. Cruz',
    )
  })
})
