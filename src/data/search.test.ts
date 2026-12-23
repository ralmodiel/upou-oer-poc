import { afterEach, describe, expect, it, vi } from 'vitest'
import { fixtureVideos } from '../components/test-fixtures'
import { buildVocabulary, matchTier } from '../lib/fuzzy'
import type { Video } from '../types'
import {
  getCategoryVideos,
  queryParts,
  searchCatalog,
  searchVideos,
  slugifyCategory,
  topicOf,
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

  it('looks through the catalog for the last word only, while a longer query is typed', () => {
    setCatalog(shipped)
    const query = 'advantages and disadvantages of online learnin'
    searchCatalog(query)
    vi.mocked(matchTier).mockClear()
    searchCatalog(`${query}g`)
    // Three texts per video, and the scores of the videos found.
    expect(vi.mocked(matchTier).mock.calls.length).toBeLessThan(5 * shipped.length)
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

  it('reads letters with points between them as one word only where that is the usual way', () => {
    setCatalog([
      video('ai', { title: 'AI in Schools' }),
      video('other', { title: 'A Is for Apple' }),
      video('rd', { title: 'R&D at Work' }),
      video('road', { title: 'Lopez Rd' }),
    ])
    expect(searchVideos('A.I.').map((v) => v.id)).toEqual(['ai'])
    expect(searchVideos('R&D').map((v) => v.id)).toEqual(['rd'])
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

  it('leaves a word some video has as it is, unless it is a slip or a longer form of a common one', () => {
    const titles = (word: string, n: number) =>
      Array.from({ length: n }, (_, i) => video(`${word}${i}`, { title: word }))
    setCatalog(
      ['Mountain', 'Goverment', 'Organizational', 'SDGs', 'Poet']
        .flatMap((word) => titles(word, 1))
        .concat(
          ['Mounting', 'Government', 'Organization', 'SDG', 'Post'].flatMap((w) => titles(w, 3)),
        ),
    )
    const found = (q: string) => searchVideos(q, { limit: Infinity }).length
    expect(['mountain', 'poet'].map(found)).toEqual([1, 1])
    expect(['goverment', 'organizational', 'sdgs'].map(found)).toEqual([4, 4, 4])
    expect(searchCatalog('mountain').correction).toBeUndefined()
    expect(searchCatalog('goverment').correction).toBe('government')
  })

  it('only offers a near spelling that may well be another word', () => {
    setCatalog([
      video('dead', { title: 'The Dead Sea Scrolls' }),
      video('christian', { title: 'Christian Churches' }),
      video('odel', { title: 'ODeL Basics' }),
      video('models', { title: 'Climate Modelling' }),
    ])
    expect(searchCatalog('deaf')).toMatchObject({ videos: [], correction: 'dead' })
    expect(searchCatalog('christmas')).toMatchObject({ videos: [], correction: 'christian' })
    expect(queryParts('deaf christian')).toEqual(['christian'])
    expect(searchCatalog('introduction to deaf')).toMatchObject({ videos: [], correction: 'dead' })
    // A plain slip finds its videos at once, also one that is part of another word ("modelling").
    expect(searchVideos('daed').map((v) => v.id)).toEqual(['dead'])
    expect(searchVideos('christiann').map((v) => v.id)).toEqual(['christian'])
    expect(searchVideos('odell').map((v) => v.id)).toContain('odel')
  })

  it('never fixes words of three letters or fewer', () => {
    setCatalog(fixtureVideos)
    expect(searchCatalog('arx')).toEqual({ videos: [], exact: 0, correction: undefined })
    expect(searchCatalog('atrs').videos.length).toBeGreaterThan(0)
  })

  it("never suggests people's names", () => {
    setCatalog([...fixtureVideos, video('talk', { title: 'A Talk', tags: ['Dr. Myra Oruga'] })])
    expect(searchVideos('oruga').map((v) => v.id)).toEqual(['talk'])
    expect(searchCatalog('orugo')).toMatchObject({ videos: [], correction: undefined })
  })

  it('finds a speaker however the name is written', () => {
    setCatalog(shipped)
    const all = searchVideos('Melinda Bandalaria', { limit: Infinity }).length
    expect(all).toBeGreaterThan(50)
    for (const name of ['Chancellor Melinda dP. Bandalaria', 'melinda bandelaria', 'M. Bandalaria'])
      expect(searchVideos(name, { limit: Infinity }).length).toBeGreaterThanOrEqual(all)
    // Maybe no name at all: Dr. Habito's is only offered.
    expect(searchCatalog('study habits')).toMatchObject({ videos: [], correction: 'habito' })
  })

  it('leaves out words for the kind of video only when no video has every word', () => {
    setCatalog([
      video('climate', { title: 'Climate Change and Cities', publishedAt: '2023-05-02' }),
      video('webinar', { title: 'A Writing Webinar' }),
      video('intro', { title: 'Introduction to Statistics' }),
      video('nurses', { title: 'Statistics for Nurses' }),
    ])
    const climate = searchCatalog('webinar on climate change')
    expect(climate.videos.map((v) => v.id)).toEqual(['climate'])
    expect(climate).toMatchObject({ exact: 0, correction: 'climate change' })
    expect(searchCatalog('climate 2023')).toMatchObject({ exact: 1, correction: undefined })
    const intro = searchCatalog('introduction to statistics')
    expect(intro.videos.map((v) => v.id)).toEqual(['intro'])
    expect(intro).toMatchObject({ exact: 1, correction: undefined })
    expect(topicOf('introduction to statistics')).toBe('statistics')
    expect(topicOf('statistics')).toBeUndefined()
    // Two topics no video has together: each on its own, words found side by side as one.
    expect(searchVideos('climate change statistics webinar')).toEqual([])
    expect(queryParts('climate change statistics webinar')).toEqual([
      'climate change',
      'statistics',
    ])
  })

  it('drops the words around a topic before those that are part of it', () => {
    setCatalog([
      video('online', { title: 'Online Learning Basics' }),
      video('doing', { title: 'Advantages of Learning by Doing' }),
      video('webinar', { title: 'A Writing Webinar' }),
    ])
    for (const typed of ['advantages of online learning', 'pros and cons of online learning'])
      expect(searchCatalog(typed)).toMatchObject({ exact: 0, correction: 'online learning' })
    // A word for the kind of video alone is no topic to go on with.
    expect(queryParts('zebra webinar on online learning')).toEqual(['online learning'])
    setCatalog(shipped)
    expect(topicOf('effects of online learning on students')).toMatch(/^online learning/)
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
