import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { createMemoryRouter, Link, Outlet, RouterProvider } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { setCatalog } from '../data/testing'
import { HOW_IT_WORKS_KEY } from '../lib/howitworks'
import { openShortcuts } from '../lib/shortcuts'
import { findTarget } from '../lib/spatial'
import Footer from './Footer'
import Header, { TabBar } from './Header'
import HowItWorks from './HowItWorks'
import ShortcutsSheet from './ShortcutsSheet'
import { useReturnFocus } from './hooks'
import { fixtureVideos } from './test-fixtures'

setCatalog(fixtureVideos)

function renderAt(path: string, element: ReactNode) {
  const router = createMemoryRouter([{ path: '*', element }], { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

describe('Header and tab bar', () => {
  it('show the wordmark, Proof of concept pill, the current section and the My List count', () => {
    // One saved id is gone from the catalog and must not be counted.
    localStorage.setItem('upou:my-list', JSON.stringify(['climate-basics', 'missing-id']))
    renderAt(
      '/collections',
      <>
        <Header />
        <TabBar />
      </>,
    )
    const brand = screen.getByRole('link', { name: 'UPOU OER, home' })
    expect(brand).toHaveAttribute('href', '/')
    expect(brand).toHaveAttribute('translate', 'no') // a name: a translated page keeps it
    expect(screen.getByRole('note', { name: 'Proof of concept' })).toHaveTextContent(
      'Proof of concept',
    )
    expect(screen.getByRole('banner')).toHaveTextContent('Open Educational Resources')

    const nav = screen.getByRole('navigation', { name: 'Main' })
    const links = within(nav).getAllByRole('link')
    expect(links.map((l) => l.getAttribute('href'))).toEqual(['/', '/collections', '/my-list'])
    expect(within(nav).getByRole('link', { name: 'Collections' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(within(nav).getByRole('link', { name: 'Browse' })).not.toHaveAttribute('aria-current')
    expect(within(nav).getByRole('link', { name: 'My List 1 saved' })).toHaveTextContent('1')

    const tabs = screen.getByRole('navigation', { name: 'Primary' })
    expect(within(tabs).getAllByRole('link')).toHaveLength(4)
    expect(within(tabs).getByRole('link', { name: 'My List 1 saved' })).toHaveTextContent('1')
    expect(screen.getByRole('combobox', { name: 'Search videos' })).toBeInTheDocument()
  })

  it('fill the search field on /search/ too (a direct load of the static shell lands there)', async () => {
    const router = renderAt('/search/?q=climate', <Header />)
    const field = screen.getByRole('combobox', { name: 'Search videos' })
    expect(field).toHaveValue('climate')
    // Typing keeps the loaded search in history, then refines one entry instead of adding one per key.
    await userEvent.type(field, 's')
    await waitFor(() => expect(router.state.location.search).toBe('?q=climates'))
    expect(router.state.historyAction).toBe('PUSH')
    await userEvent.type(field, '{Backspace}{Backspace}')
    await waitFor(() => expect(router.state.location.search).toBe('?q=climat'))
    expect(router.state.historyAction).toBe('REPLACE')
  })

  it('keep each submitted search in history, so Back walks through them', async () => {
    const router = renderAt('/', <Header />)
    const field = screen.getByRole('combobox', { name: 'Search videos' })
    await userEvent.type(field, 'gender{Enter}')
    await waitFor(() => expect(router.state.location.search).toBe('?q=gender'))
    await userEvent.clear(field)
    await userEvent.type(field, 'climate{Enter}')
    await waitFor(() => expect(router.state.location.search).toBe('?q=climate'))
    await act(() => router.navigate(-1))
    await waitFor(() => expect(router.state.location.search).toBe('?q=gender'))
  })

  it('keep the theme to one header control, with every choice in the Help menu', () => {
    renderAt('/', <Header />)
    expect(screen.queryByRole('group', { name: 'Theme' })).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /^Theme: / })).toHaveLength(1)
  })

  it('flip the effective theme with the compact toggle on the first tap', async () => {
    renderAt('/', <Header />)
    const flip = screen.getByRole('button', { name: 'Theme: light. Switch to dark' })
    await userEvent.click(flip)
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(flip).toHaveAccessibleName('Theme: dark. Switch to light')
    await userEvent.click(flip)
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('offer help, shortcuts and (on narrow screens) the theme from the Help menu', async () => {
    renderAt('/my-list', <Header />)
    const trigger = screen.getByRole('button', { name: 'Help and theme' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(trigger)
    const menu = screen.getByRole('menu', { name: 'Help and theme' })
    expect(within(menu).getByRole('menuitem', { name: 'How it works' })).toHaveFocus()
    expect(within(menu).getByRole('menuitem', { name: /Keyboard shortcuts/ })).toBeInTheDocument()
    expect(within(menu).getByRole('menuitemradio', { name: 'System' })).toHaveAttribute(
      'aria-checked',
      'true',
    )

    await userEvent.keyboard('{ArrowUp}')
    expect(within(menu).getByRole('menuitemradio', { name: 'System' })).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()

    await userEvent.click(trigger)
    await userEvent.click(screen.getByRole('menuitemradio', { name: 'Dark' }))
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })
})

describe('ShortcutsSheet', () => {
  it('lists the remote keys, including what ↓ does from a card and in a chip row', () => {
    render(<ShortcutsSheet />)
    expect(
      screen.getByText(
        '↓ goes to the next row of cards; ↑ right after comes back to the card’s Save button',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('Along a row of chips (↑ or ↓ leaves the row)')).toBeInTheDocument()
    expect(screen.getByText('Previous or next section of the page')).toBeInTheDocument()
  })

  it('gives the focus back when it closes, which older TVs do not do by themselves', () => {
    render(
      <>
        <button type="button" onClick={openShortcuts}>
          Keyboard shortcuts
        </button>
        <ShortcutsSheet />
      </>,
    )
    const opener = screen.getByRole('button', { name: 'Keyboard shortcuts' })
    opener.focus()
    fireEvent.click(opener)
    const close = screen.getByRole('button', { name: 'Close' })
    close.focus()
    fireEvent.click(close)
    expect(opener).toHaveFocus()
  })
})

describe('Footer', () => {
  it('is walked link by link with ↓, though its 40px links overlap', () => {
    renderAt('/', <Footer />)
    const links = [/^oer.upou/, 'YouTube channel', 'CC BY 4.0'].map((name) =>
      screen.getByRole('link', { name }),
    )
    links.forEach((el, i) => {
      const top = 30 * i
      const box = { top, bottom: top + 40, left: 0, right: 90 } as DOMRect
      vi.spyOn(el, 'getBoundingClientRect').mockReturnValue(box)
    })
    expect(findTarget('down', links[0])).toBe(links[1])
    expect(findTarget('down', links[1])).toBe(links[2])
    expect(findTarget('up', links[2])).toBe(links[1])
  })
})

describe('HowItWorks', () => {
  it('lists three steps under a UPOU OER heading and remembers "Got it"', async () => {
    const { unmount } = render(<HowItWorks />)
    const strip = screen.getByRole('region', {
      name: 'UPOU OER — Open Educational Resources, in three steps',
    })
    expect(within(strip).getAllByRole('listitem')).toHaveLength(3)

    await userEvent.click(screen.getAllByRole('button', { name: 'Got it' })[0])
    expect(screen.queryByRole('region', { name: /UPOU OER/ })).not.toBeInTheDocument()
    expect(localStorage.getItem(HOW_IT_WORKS_KEY)).toBe('true')

    unmount()
    render(<HowItWorks />)
    expect(screen.queryByRole('region', { name: /UPOU OER/ })).not.toBeInTheDocument()
  })

  it('comes back, with focus on its heading, through the footer Help link', async () => {
    localStorage.setItem(HOW_IT_WORKS_KEY, 'true')
    renderAt(
      '/my-list',
      <>
        <HowItWorks />
        <Footer />
      </>,
    )
    expect(screen.queryByRole('region', { name: /UPOU OER/ })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Help: how it works' }))
    expect(screen.getByRole('region', { name: /UPOU OER/ })).toBeInTheDocument()
    // The focus waits a frame for the router's scroll restoration.
    await waitFor(() =>
      expect(screen.getByRole('heading', { level: 2, name: /UPOU OER/ })).toHaveFocus(),
    )
    expect(localStorage.getItem(HOW_IT_WORKS_KEY)).toBe('false')
  })
})

describe('useReturnFocus', () => {
  function Shell() {
    useReturnFocus()
    return <Outlet />
  }
  const routerFor = (home: ReactNode) =>
    createMemoryRouter([
      {
        element: <Shell />,
        children: [
          { path: '/', element: <main>{home}</main> },
          { path: '/watch/:id', element: <p>Player</p> },
          { path: '/about', element: <p>About</p> },
        ],
      },
    ])

  it('puts focus back on the card that opened the player after Back', async () => {
    const router = routerFor(
      <Link to="/watch/climate-basics" data-card-link="">
        Play Climate Change Basics
      </Link>,
    )
    render(<RouterProvider router={router} />)
    await userEvent.click(screen.getByRole('link', { name: 'Play Climate Change Basics' }))
    expect(screen.getByText('Player')).toBeInTheDocument()
    await act(() => router.navigate(-1))
    await waitFor(() =>
      expect(screen.getByRole('link', { name: 'Play Climate Change Basics' })).toHaveFocus(),
    )
  })

  it('skips a decorative duplicate of the control (the hero picture before its Play)', async () => {
    const router = routerFor(
      <>
        <Link to="/watch/lead" tabIndex={-1} aria-hidden="true">
          Picture
        </Link>
        <Link to="/watch/lead" data-spatial="entry">
          Play
        </Link>
      </>,
    )
    render(<RouterProvider router={router} />)
    await userEvent.click(screen.getByRole('link', { name: 'Play' }))
    await act(() => router.navigate(-1))
    await waitFor(() => expect(screen.getByRole('link', { name: 'Play' })).toHaveFocus())
  })

  it('returns to the same row and place, never to a copy of the video elsewhere', async () => {
    // Watching "a" moves it to Recently viewed, and its collection row moves on to "c".
    let watched = false
    function Home() {
      const row = watched ? ['b', 'c'] : ['b', 'a', 'c']
      return (
        <>
          <ul data-row="recent">
            {watched && (
              <li>
                <Link to="/watch/a" data-card-link="">
                  Play a again
                </Link>
              </li>
            )}
          </ul>
          <ul data-row="cat-research">
            {row.map((id) => (
              <li key={id}>
                <Link to={`/watch/${id}`} data-card-link="">
                  Play {id}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )
    }
    const router = routerFor(<Home />)
    render(<RouterProvider router={router} />)
    await userEvent.click(screen.getByRole('link', { name: 'Play a' }))
    watched = true
    await act(() => router.navigate(-1))
    await waitFor(() => expect(screen.getByRole('link', { name: 'Play c' })).toHaveFocus())
    // Left without a click, key or submit (the browser's Back button): no spot to come back to.
    await act(() => router.navigate('/about'))
    await act(() => router.navigate(-1))
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(document.body).toHaveFocus()
  })

  it('scrolls the row to the video just watched, now first in it', async () => {
    let ids = ['a', 'b', 'c', 'd', 'e', 'f']
    const Home = () => (
      <div data-spatial="track" data-testid="track">
        <ul data-row="recent">
          {ids.map((id) => (
            <li key={id}>
              <Link to={`/watch/${id}`} data-card-link="">
                Play {id}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    )
    // No layout in jsdom: cards of 300px in a track that shows three.
    const rect = vi.spyOn(Element.prototype, 'getBoundingClientRect')
    rect.mockImplementation(function (this: Element) {
      const li = this.closest('li')
      const at = li ? Array.from(li.parentElement!.children).indexOf(li) : 0
      const left = li ? at * 300 - screen.getByTestId('track').scrollLeft : 0
      const width = li ? 300 : 900
      return { left, width, right: left + width, top: 0, bottom: 200, height: 200 } as DOMRect
    })
    try {
      const router = routerFor(<Home />)
      render(<RouterProvider router={router} />)
      screen.getByTestId('track').scrollLeft = 900
      await userEvent.click(screen.getByRole('link', { name: 'Play e' }))
      ids = ['e', 'a', 'b', 'c', 'd', 'f']
      await act(() => router.navigate(-1))
      await waitFor(() => expect(screen.getByRole('link', { name: 'Play e' })).toHaveFocus())
      expect(screen.getByTestId('track').scrollLeft).toBe(0)
      // Unmoved, its row stands as it was left.
      screen.getByTestId('track').scrollLeft = 600
      await userEvent.click(screen.getByRole('link', { name: 'Play b' }))
      await act(() => router.navigate(-1))
      await waitFor(() => expect(screen.getByRole('link', { name: 'Play b' })).toHaveFocus())
      expect(screen.getByTestId('track').scrollLeft).toBe(600)
    } finally {
      rect.mockRestore()
    }
  })
})
