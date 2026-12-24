import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { fixtureVideos } from '../components/test-fixtures'
import { setCatalog } from '../data/testing'
import { resetStorageCache, setPrefs, toggleMyList } from '../lib/storage'
import MyListPage from './MyListPage'

// With posters, so the newest videos qualify as starting picks.
beforeEach(() => setCatalog(fixtureVideos.map((v) => ({ ...v, poster: v.backdrop }))))

function renderPage() {
  const router = createMemoryRouter([{ path: '/', element: <MyListPage /> }])
  render(<RouterProvider router={router} />)
}

const save = (ids: string[]) => {
  localStorage.setItem('upou:my-list', JSON.stringify(ids))
  resetStorageCache()
}

describe('MyListPage', () => {
  it('explains how to save and links to Collections when empty', () => {
    renderPage()
    expect(screen.getByRole('heading', { name: 'Nothing saved yet' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Browse collections' })).toHaveAttribute(
      'href',
      '/collections',
    )
  })

  it('shows saved videos in saved order', () => {
    save(['ocean-science', 'digital-art', 'gone'])
    renderPage()
    expect(screen.getByText(/2 saved videos/)).toBeInTheDocument()
    const links = screen.getAllByRole('link', { name: /^Play / })
    expect(links.map((l) => l.getAttribute('href'))).toEqual([
      '/watch/ocean-science',
      '/watch/digital-art',
    ])
    expect(screen.queryByRole('region', { name: 'Start with the newest' })).toBeNull()
  })

  it('shows 120 of a longer list, then the rest', () => {
    const many = Array.from({ length: 122 }, (_, i) => ({ ...fixtureVideos[0], id: `v${i}` }))
    setCatalog(many)
    save(many.map((v) => v.id))
    renderPage()
    expect(screen.getByText(/122 saved videos/)).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /^Play / })).toHaveLength(120)
    fireEvent.click(screen.getByRole('button', { name: 'Load 2 more' }))
    const links = screen.getAllByRole('link', { name: /^Play / })
    expect(links).toHaveLength(122)
    expect(links[120]).toHaveFocus()
  })

  it('offers the newest videos when empty; a Save there fills the list and keeps focus', () => {
    renderPage()
    const picks = screen.getByRole('region', { name: 'Start with the newest' })
    const buttons = within(picks).getAllByRole('button', { name: /^Save / })
    expect(buttons).toHaveLength(5)
    buttons[1].focus()
    fireEvent.click(buttons[1])
    expect(screen.getByText(/1 saved video,/)).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Start with the newest' })).toBe(picks)
    expect(document.activeElement).toBe(buttons[1])
    expect(buttons[1]).toHaveAttribute('aria-pressed', 'true')
  })

  it('keeps a removed video in its place, marked, and Save there puts it back', () => {
    save(['ocean-science', 'digital-art'])
    renderPage()
    const ocean = screen.getByRole('button', { name: /^Saved .*Ocean/ })
    ocean.focus()
    fireEvent.click(ocean)
    expect(screen.getByText(/^1 saved video, .*press Save to put one back/)).toBeInTheDocument()
    expect(within(ocean.closest('li')!).getByText('Removed')).toBeInTheDocument()
    expect(document.activeElement).toBe(ocean)
    expect(localStorage.getItem('upou:my-list')).toBe('["digital-art"]')
    fireEvent.click(screen.getByRole('button', { name: /^Saved .*Digital/ }))
    expect(screen.getByText(/^No saved videos\. /)).toBeInTheDocument()
    fireEvent.click(ocean)
    expect(within(ocean.closest('li')!).queryByText('Removed')).toBeNull()
    expect(localStorage.getItem('upou:my-list')).toBe('["ocean-science"]')
  })

  it('takes in a video saved elsewhere, and leaves removed ones out on the next visit', () => {
    save(['ocean-science'])
    renderPage()
    act(() => toggleMyList('digital-art'))
    act(() => toggleMyList('ocean-science'))
    const links = () => screen.getAllByRole('link', { name: /^Play / })
    expect(links().map((l) => l.getAttribute('href'))).toEqual([
      '/watch/digital-art',
      '/watch/ocean-science',
    ])
    cleanup()
    renderPage()
    expect(links().map((l) => l.getAttribute('href'))).toEqual(['/watch/digital-art'])
  })

  it('shows what was watched but not saved, unless that row is off', () => {
    localStorage.setItem('upou:history', JSON.stringify([{ id: 'climate-basics', at: 1 }]))
    renderPage()
    const row = screen.getByRole('region', { name: 'Recently viewed' })
    expect(within(row).getByRole('link', { name: /^Play / })).toHaveAttribute(
      'href',
      '/watch/climate-basics',
    )
    act(() => setPrefs({ recentlyViewed: false }))
    expect(screen.queryByRole('region', { name: 'Recently viewed' })).toBeNull()
  })
})
