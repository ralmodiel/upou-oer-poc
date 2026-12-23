import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { fixtureVideos, manyVideos } from '../components/test-fixtures'
import { videos } from '../data/catalog'
import { setCatalog } from '../data/testing'
import SearchPage from './SearchPage'

// The shipped catalog, for the queries a review found failing.
const shipped = videos
setCatalog(fixtureVideos)

function renderAt(path: string) {
  const router = createMemoryRouter([{ path: '/search', element: <SearchPage /> }], {
    initialEntries: [path],
  })
  render(<RouterProvider router={router} />)
  return router
}

// Ten collections of "Lecture" videos, the first with the most.
const tenCollections = Array.from({ length: 10 }, (_, i) =>
  manyVideos(i === 0 ? 3 : 1, `Subject ${String(i + 1).padStart(2, '0')}`).map((v) => ({
    ...v,
    id: `${v.id}-s${i}`,
  })),
).flat()

describe('SearchPage filter chips', () => {
  it('shows the biggest collections first and the rest behind a toggle', async () => {
    setCatalog(tenCollections)
    renderAt('/search?q=lecture')
    const filters = screen.getByRole('navigation', { name: 'Filter by collection' })
    // "All" plus seven collections, then the toggle.
    expect(within(filters).getAllByRole('link')).toHaveLength(8)
    const toggle = within(filters).getByRole('button', { name: 'All 10 collections' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(toggle)
    expect(within(filters).getAllByRole('link')).toHaveLength(11)
    expect(within(filters).getByRole('button', { name: 'Fewer collections' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    cleanup()
    setCatalog(fixtureVideos)
  })

  it('always shows the active collection', () => {
    setCatalog(tenCollections)
    renderAt('/search?q=lecture&category=subject-10')
    const filters = screen.getByRole('navigation', { name: 'Filter by collection' })
    expect(within(filters).getByRole('link', { name: 'Subject 10 1' })).toHaveAttribute(
      'aria-current',
      'true',
    )
    cleanup()
    setCatalog(fixtureVideos)
  })
})

/** What the browser's own Translate does: every text node makes way for a <font> element. */
function translatePage() {
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const nodes: Node[] = []
  while (texts.nextNode()) nodes.push(texts.currentNode)
  for (const node of nodes) {
    const font = document.createElement('font')
    font.textContent = node.textContent
    node.parentNode?.replaceChild(font, node)
  }
}

describe('SearchPage', () => {
  it('keeps working on a page the browser has translated', async () => {
    renderAt('/search')
    translatePage()
    await userEvent.type(screen.getByRole('combobox', { name: 'Search videos' }), 'climate{Enter}')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Results for “climate”')
    translatePage()
    const save = screen.getAllByRole('button', { name: /^Save / })[0]!
    await userEvent.click(save)
    expect(save).toHaveTextContent('Saved')
  })

  it('moves focus to the results heading after a submitted search, not on Back', async () => {
    const router = renderAt('/search')
    await userEvent.type(screen.getByLabelText('Search videos'), 'climate{Enter}')
    const heading = await screen.findByRole('heading', { level: 1, name: 'Results for “climate”' })
    await waitFor(() => expect(heading).toHaveFocus())
    heading.blur()
    await router.navigate(-1)
    await router.navigate(1)
    await screen.findByRole('heading', { level: 1, name: 'Results for “climate”' })
    expect(document.body).toHaveFocus()
  })

  it('shows matching titles for a query, keeping it in detail links', () => {
    renderAt('/search?q=climate')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Results for “climate”')
    expect(screen.getAllByRole('status')[0]).toHaveTextContent('2 videos')
    expect(screen.getByRole('link', { name: 'Details: Climate Change Basics' })).toHaveAttribute(
      'href',
      '/search?q=climate&v=climate-basics',
    )
    expect(screen.queryByRole('link', { name: 'Play Digital Art Studio' })).not.toBeInTheDocument()
  })

  it('filters by collection with chips that reflect ?category=', () => {
    renderAt('/search?q=science')
    const filters = screen.getByRole('navigation', { name: 'Filter by collection' })
    expect(within(filters).getByRole('link', { name: /^All 3$/ })).toHaveAttribute('aria-current')
    expect(within(filters).getByRole('link', { name: /^Research 2$/ })).toHaveAttribute(
      'href',
      '/search?q=science&category=research',
    )
    expect(within(filters).getByRole('link', { name: /^Education 1$/ })).not.toHaveAttribute(
      'aria-current',
    )
  })

  it('shows only the chosen collection when ?category= is set', () => {
    renderAt('/search?q=science&category=education')
    expect(screen.getAllByRole('status')[0]).toHaveTextContent('1 video in Education')
    expect(screen.getByRole('link', { name: 'Play The Science of Learning' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Play Ocean Science 101' })).not.toBeInTheDocument()
    const filters = screen.getByRole('navigation', { name: 'Filter by collection' })
    expect(within(filters).getByRole('link', { name: /^Education 1$/ })).toHaveAttribute(
      'aria-current',
    )
    expect(screen.getByRole('link', { name: 'Details: The Science of Learning' })).toHaveAttribute(
      'href',
      '/search?q=science&category=education&v=learning-science',
    )
  })

  it('suggests topics and collections for an empty query, and searches on submit', async () => {
    const router = renderAt('/search')
    expect(screen.getByRole('heading', { level: 1, name: 'Search every video' }))
    expect(screen.getByRole('link', { name: 'Climate' })).toHaveAttribute(
      'href',
      '/search?q=Climate',
    )
    expect(screen.getByRole('link', { name: /^Research 3$/ })).toHaveAttribute(
      'href',
      '/collections/research',
    )
    await userEvent.type(screen.getByRole('combobox', { name: 'Search videos' }), 'ocean{Enter}')
    expect(router.state.location.search).toBe('?q=ocean')
    expect(screen.getAllByRole('status')[0]).toHaveTextContent('1 video')
  })

  it('records a query once it rests, and at once when a collection filter is chosen', async () => {
    const recorded = () =>
      (JSON.parse(localStorage.getItem('upou:searches') ?? '[]') as { q: string }[]).map((e) => e.q)
    renderAt('/search?q=ocean')
    expect(recorded()).toEqual([])
    await waitFor(() => expect(recorded()).toEqual(['ocean']), { timeout: 2500 })
    cleanup()
    renderAt('/search?q=science&category=research')
    expect(recorded()).toEqual(['science', 'ocean'])
  })

  it('shows a friendly message with suggestions when nothing matches', () => {
    renderAt('/search?q=zzzz')
    expect(screen.getByRole('heading', { name: 'Nothing matched' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /^Education 2$/ })).toBeInTheDocument()
  })

  it('offers each word on its own when no video has them all', () => {
    renderAt('/search?q=climate+zzzz+chemistry')
    expect(screen.getByRole('heading', { name: 'Nothing matched' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'climate 2' })).toHaveAttribute(
      'href',
      '/search?q=climate',
    )
    expect(screen.queryByRole('link', { name: /^zzzz/ })).not.toBeInTheDocument()
  })

  it('offers the topic alone when few videos also have a word for their kind', () => {
    const video = (id: string, title: string) => ({ ...fixtureVideos[2], id, title, tags: [] })
    setCatalog([
      video('intro', 'Introduction to Statistics'),
      video('s1', 'Statistics for Nurses'),
      video('s2', 'Statistics in R'),
    ])
    renderAt('/search?q=introduction+to+statistics')
    expect(screen.getAllByRole('status')[0]).toHaveTextContent('1 video')
    expect(screen.getByRole('link', { name: 'See all 3 videos for “statistics”' })).toHaveAttribute(
      'href',
      '/search?q=statistics',
    )
    cleanup()
    // Nothing as typed: the topic's videos are here already, so the note says it all.
    renderAt('/search?q=statistics+webinar')
    expect(screen.getAllByRole('status')[0]).toHaveTextContent(
      'No videos match “statistics webinar”. Showing results for “statistics”.',
    )
    expect(screen.queryByRole('link', { name: /See all|Did you mean/ })).not.toBeInTheDocument()
    cleanup()
    setCatalog(fixtureVideos)
  })
})

describe('SearchPage spelling', () => {
  it('shows results for the fix under a note when nothing matches as typed', () => {
    renderAt('/search?q=climte')
    expect(screen.getAllByRole('status')[0]).toHaveTextContent(
      'No videos match “climte”. Showing results for “climate”.',
    )
    expect(screen.getByRole('link', { name: 'Did you mean “climate”?' })).toHaveAttribute(
      'href',
      '/search?q=climate',
    )
    expect(screen.getByRole('link', { name: 'Play Climate Change Basics' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Nothing matched' })).not.toBeInTheDocument()
  })

  it('only offers a fix that may well be another word', () => {
    setCatalog([{ ...fixtureVideos[2], title: 'The Dead Sea Scrolls', tags: [] }])
    renderAt('/search?q=deaf')
    expect(screen.getAllByRole('status')[0]).toHaveTextContent(/^No videos match “deaf”\.?$/)
    expect(screen.getByRole('link', { name: 'Did you mean “dead”?' })).toHaveAttribute(
      'href',
      '/search?q=dead',
    )
    expect(screen.queryByRole('link', { name: /^Play / })).not.toBeInTheDocument()
    cleanup()
    setCatalog(fixtureVideos)
  })

  it('offers the fix above the few videos that match as typed', () => {
    const video = (id: string, title: string) => ({ ...fixtureVideos[2], id, title, tags: [] })
    setCatalog([
      video('typo', 'Enviroment Day'),
      video('e1', 'Environment Talk'),
      video('e2', 'Environment Policy'),
      video('e3', 'Environment and Science'),
    ])
    renderAt('/search?q=enviroment')
    expect(screen.getByRole('link', { name: 'Did you mean “environment”?' })).toBeInTheDocument()
    // The video as typed first, then the near spellings.
    const plays = screen.getAllByRole('link', { name: /^Play / })
    expect(plays[0]).toHaveAccessibleName('Play Enviroment Day')
    expect(plays).toHaveLength(4)
    cleanup()
    setCatalog(fixtureVideos)
  })

  it.each([
    ['nutritoin', 'nutrition', /nutrition/i],
    ['gendr', 'gender', /gender/i],
    ['mental helth', 'mental health', /mental health/i],
    ['climte change', 'climate change', /climate change/i],
  ])('finds videos for “%s” and offers “%s”', (typed, fixed, topic) => {
    setCatalog(shipped)
    renderAt(`/search?q=${encodeURIComponent(typed)}`)
    expect(screen.getAllByRole('status')[0]).toHaveTextContent(
      `No videos match “${typed}”. Showing results for “${fixed}”.`,
    )
    expect(screen.getByRole('link', { name: `Did you mean “${fixed}”?` })).toHaveAttribute(
      'href',
      `/search?q=${encodeURIComponent(fixed)}`,
    )
    const plays = screen.getAllByRole('link', { name: /^Play / })
    expect(plays.length).toBeGreaterThan(2)
    // The best matches carry the fixed words in their titles.
    for (const play of plays.slice(0, 3)) expect(play).toHaveAccessibleName(topic)
    cleanup()
    setCatalog(fixtureVideos)
  })
})
