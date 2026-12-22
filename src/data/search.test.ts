import { afterEach, describe, expect, it, vi } from 'vitest'
import { fixtureVideos } from '../components/test-fixtures'
import { buildVocabulary } from '../lib/fuzzy'
import type { Video } from '../types'
import {
  getCategoryVideos,
  searchCatalog,
  searchVideos,
  slugifyCategory,
  videos,
  warmSearch,
} from './catalog'
import { setCatalog } from './testing'

// Spies on the fuzzy module, keeping its behaviour, to count vocabulary builds.
vi.mock('../lib/fuzzy', { spy: true })

const shipped = videos
afterEach(() => setCatalog(fixtureVideos))

const video = (id: string, over: Partial<Video>): Video => ({
  ...fixtureVideos[2],
  id,
  tags: [],
  description: '',
  ...over,
})

describe('searchCatalog', () => {
  it('builds the spelling vocabulary once, and only when a search needs it', () => {
    setCatalog(fixtureVideos)
    vi.mocked(buildVocabulary).mockClear()
    // Words common as typed need no near spellings.
    expect(searchVideos('science')).toHaveLength(3)
    expect(buildVocabulary).not.toHaveBeenCalled()
    expect(searchVideos('scince')).toHaveLength(3)
    expect(searchVideos('climte')).toHaveLength(2)
    warmSearch()
    expect(buildVocabulary).toHaveBeenCalledTimes(1)
    // A new catalog starts over.
    setCatalog(fixtureVideos)
    warmSearch()
    expect(buildVocabulary).toHaveBeenCalledTimes(2)
  })

  it('ranks whole words over word starts, parts of words and near spellings', () => {
    setCatalog([
      video('part', { title: 'Malnutrition Today' }),
      video('tag', { title: 'Food Talk', tags: ['Nutrition'] }),
      video('prefix', { title: 'Nutritional Science' }),
      video('exact', { title: 'Nutrition Basics' }),
    ])
    expect(searchVideos('nutrition').map((v) => v.id)).toEqual(['exact', 'prefix', 'part', 'tag'])
    const typo = searchCatalog('nutritoin')
    expect(typo.videos.map((v) => v.id)).toEqual(['exact', 'tag'])
    expect(typo.exact).toBe(0)
    expect(typo.correction).toBe('nutrition')
  })

  it('finds "COVID19" and "COVID-19" alike, as the topic chips treat them', () => {
    setCatalog([
      video('dash', { title: 'Life after COVID-19' }),
      video('space', { title: 'Schools', tags: ['COVID 19'] }),
      video('joined', { title: 'Words for Kids', tags: ['covid19'] }),
      video('k12', { title: 'K-12 Science' }),
    ])
    const ids = (q: string) => searchVideos(q).map((v) => v.id)
    expect(ids('covid19').sort()).toEqual(['dash', 'joined', 'space'])
    expect(ids('covid-19').sort()).toEqual(['dash', 'joined', 'space'])
    expect(ids('K12')).toEqual(['k12'])
  })

  it('reads two words typed as one as the words side by side', () => {
    setCatalog([
      video('both', { title: 'Universal Health Care Law' }),
      video('apart', { title: 'Care for Your Health' }),
    ])
    const joined = searchCatalog('healthcare')
    expect(joined.videos.map((v) => v.id)).toEqual(['both'])
    expect(joined).toMatchObject({ exact: 0, correction: 'health care' })
    expect(searchVideos('healthlaw')).toEqual([])
  })

  it('finds a -y word and its plural alike', () => {
    setCatalog([video('one', { title: 'Data Policy' }), video('many', { title: 'Our Policies' })])
    expect(searchVideos('policy').map((v) => v.id)).toEqual(['one', 'many'])
    expect(searchVideos('policies').map((v) => v.id)).toEqual(['many', 'one'])
  })

  it('puts the video with that very title first', () => {
    setCatalog([
      video('longer', { title: 'Organic Agriculture Now', tags: ['Organic Agriculture'] }),
      video('same', { title: 'Organic Agriculture', publishedAt: '2001-01-01' }),
    ])
    expect(searchVideos('organic agriculture')[0].id).toBe('same')
  })

  it('takes a one-letter word only as a whole word', () => {
    setCatalog([
      video('r', { title: 'Data Analysis in R' }),
      video('cpp', { title: 'Learning C++ Fast' }),
      video('other', { title: 'Research Practice' }),
    ])
    expect(searchVideos('R').map((v) => v.id)).toEqual(['r'])
    expect(searchVideos('C++').map((v) => v.id)).toEqual(['cpp'])
    expect(searchVideos('analysis r').map((v) => v.id)).toEqual(['r'])
  })

  it('takes one or two last letters as the start of a word when no video has them as one', () => {
    setCatalog([
      video('change', { title: 'Climate Change Basics' }),
      video('managing', { title: 'Managing Sustainability' }),
      video('s', { title: 'Managing the S Curve' }),
      video('six', { title: 'Episode 6' }),
      video('sixty', { title: 'Episode 60' }),
    ])
    const ids = (q: string, titles = false) => searchVideos(q, { titles }).map((v) => v.id)
    expect(ids('climate c')).toEqual(['change'])
    expect(ids('climate ch', true)).toEqual(['change'])
    expect(ids('cl')).toEqual(['change'])
    // A title typed up to here stays beside a video that has the letter as a word; a number is whole.
    expect(ids('managing s').sort()).toEqual(['managing', 's'])
    expect(ids('episode 6')).toEqual(['six'])
  })

  it('finds one word in its several spellings', () => {
    setCatalog([
      video('hyphen', { title: 'e-Learning Trends' }),
      video('joined', { title: 'Shifting to eLearning' }),
      video('child', { title: 'Caring for the Special Child' }),
      ...['a', 'b', 'c'].map((id) => video(id, { title: 'Teaching Online' })),
    ])
    const ids = (q: string) =>
      searchVideos(q)
        .map((v) => v.id)
        .sort()
    for (const q of ['e-learning', 'elearning', 'e-Lear'])
      expect(ids(q)).toEqual(['hyphen', 'joined'])
    expect(ids('e learning')).toEqual(['hyphen'])
    expect(ids('children')).toEqual(['child'])
    expect(ids('on-line')).toEqual(['a', 'b', 'c'])
    expect(searchCatalog('on-line').correction).toBe('online')
  })

  it('keeps every word required, each one allowed a near spelling', () => {
    setCatalog(fixtureVideos)
    expect(searchVideos('climte chnge').map((v) => v.id)).toEqual(['climate-basics'])
    expect(searchCatalog('climte chnge').correction).toBe('climate change')
    expect(searchVideos('climte zzzz')).toEqual([])
  })

  it('never fixes words of three letters or fewer', () => {
    setCatalog(fixtureVideos)
    expect(searchCatalog('arx')).toEqual({ videos: [], exact: 0, correction: undefined })
    expect(searchCatalog('artz').videos.length).toBeGreaterThan(0)
  })

  it("never suggests people's names", () => {
    setCatalog([...fixtureVideos, video('talk', { title: 'A Talk', tags: ['Dr. Myra Oruga'] })])
    expect(searchVideos('oruga').map((v) => v.id)).toEqual(['talk'])
    expect(searchCatalog('orugo')).toMatchObject({ videos: [], correction: undefined })
  })

  it('finds the videos a review found missing in the shipped catalog', () => {
    setCatalog(shipped)
    for (const [typed, fixed] of [
      ['nutritoin', 'nutrition'],
      ['gendr', 'gender'],
      ['mental helth', 'mental health'],
      ['climte change', 'climate change'],
    ]) {
      const found = searchCatalog(typed)
      expect(found.correction).toBe(fixed)
      expect(found.exact).toBe(0)
      expect(found.videos.length).toBeGreaterThan(2)
      expect(searchCatalog(fixed).exact).toBeGreaterThan(2)
    }
  })

  it('takes function words as optional, and two letters only as a whole word', () => {
    setCatalog([
      video('stats', { title: 'Introduction Statistics for Beginners' }),
      video('ai', { title: 'AI in the Classroom' }),
      video('train', { title: 'Training Facilitators on Sustainability' }),
    ])
    expect(searchVideos('introduction to statistics').map((v) => v.id)).toEqual(['stats'])
    expect(searchVideos('ai').map((v) => v.id)).toEqual(['ai'])
    // Only function words: they are all the query has, so they count.
    expect(searchVideos('in the').map((v) => v.id)).toEqual(['ai'])
  })

  it('matches possessives and plurals', () => {
    setCatalog([
      video('roles', { title: 'Teacher’s Roles in Flexible Learning' }),
      video('orient', { title: 'UPOU Student Orientation 2023' }),
    ])
    expect(searchVideos('teachers roles').map((v) => v.id)).toEqual(['roles'])
    expect(searchVideos("teacher's roles").map((v) => v.id)).toEqual(['roles'])
    expect(searchVideos('students').map((v) => v.id)).toEqual(['orient'])
  })

  it('files A–Z titles past their leading quotes', () => {
    const name = fixtureVideos[2].category
    setCatalog([
      video('w', { title: '“Wika, Kultura at Lipunan” Welcome Message' }),
      video('a', { title: 'Ang Pambansang Wika' }),
      video('z', { title: 'Zoology' }),
    ])
    expect(getCategoryVideos(slugifyCategory(name), 'title').map((v) => v.id)).toEqual([
      'a',
      'w',
      'z',
    ])
  })

  it('keeps function words and roots from pulling in other words', () => {
    setCatalog([
      video('heart', { title: 'Chronic Heart Failure' }),
      video('hearing', { title: 'Hearing Loss in Children' }),
      video('weak', { title: 'A Weak Industry' }),
      video('week', { title: 'Climate Week Opening' }),
      video('climate', { title: 'Climate Policy' }),
      video('seed', { title: 'Seed Banks' }),
      video('needs', { title: 'Special Needs' }),
      video('lesson', { title: 'Lesson 1: Basics' }),
      video('other1', { title: 'Episode 1 of Something' }),
    ])
    expect(searchVideos('hearing').map((v) => v.id)).toEqual(['hearing'])
    // "week" is a function word here: optional, and never read as "weak".
    expect(searchCatalog('climate week').correction).toBeUndefined()
    expect(searchVideos('climate week').map((v) => v.id)).toEqual(['week', 'climate'])
    expect(searchCatalog('seeds')).toMatchObject({ correction: undefined })
    expect(searchVideos('seeds').map((v) => v.id)).toEqual(['seed'])
    // Nothing but a number beside it: the function word stays required.
    expect(searchVideos('lesson 1').map((v) => v.id)).toEqual(['lesson'])
  })
})
