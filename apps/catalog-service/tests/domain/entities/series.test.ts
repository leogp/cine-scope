import { Series, SeriesProps, UpdateSeriesProps } from '@catalog/domain/entities/series'
import { Genre } from '@catalog/domain/entities/genre'
import { Person } from '@catalog/domain/entities/person'
import { SeriesCreated } from '@catalog/domain/events/seriesCreated'
import { SeriesDeleted } from '@catalog/domain/events/seriesDeleted'
import { SeriesUpdated } from '@catalog/domain/events/seriesUpdated'
import { GenreName } from '@catalog/domain/value-objects/genreName'
import { LanguageCode } from '@catalog/domain/value-objects/languageCode'
import { PersonName } from '@catalog/domain/value-objects/personName'
import { Title } from '@catalog/domain/value-objects/title'
import { buildCompany, buildGenre, buildPerson, buildSeries } from '../../helpers/builders'

const buildProps = (overrides: Partial<SeriesProps> = {}): SeriesProps => ({
  id: 'series-1',
  title: new Title('Fleabag'),
  overview: null,
  firstAirDate: null,
  lastAirDate: null,
  originalLanguage: new LanguageCode('en'),
  posterPath: null,
  backdropPath: null,
  genres: [],
  cast: [],
  directors: [],
  productionCompanies: [],
  createdAt: new Date('2020-01-01T00:00:00Z'),
  updatedAt: new Date('2020-01-01T00:00:00Z'),
  ...overrides,
})

const buildReplacement = (overrides: Partial<UpdateSeriesProps> = {}): UpdateSeriesProps => ({
  title: new Title('Succession'),
  overview: 'A media dynasty fights over its future.',
  firstAirDate: new Date('2018-06-03T00:00:00.000Z'),
  lastAirDate: new Date('2023-05-28T00:00:00.000Z'),
  originalLanguage: new LanguageCode('fr'),
  posterPath: '/succession.jpg',
  backdropPath: '/succession-backdrop.jpg',
  genres: [buildGenre()],
  cast: [buildPerson()],
  directors: [buildPerson()],
  productionCompanies: [buildCompany()],
  ...overrides,
})

const PAST = new Date('2020-01-01T00:00:00Z').getTime()

describe('Series', () => {
  describe('create', () => {
    it('generates an id and timestamps', () => {
      const series = Series.create({
        title: new Title('The Bear'),
        overview: null,
        firstAirDate: null,
        lastAirDate: null,
        originalLanguage: new LanguageCode('en'),
        posterPath: null,
        backdropPath: null,
        genres: [],
        cast: [],
        directors: [],
        productionCompanies: [],
      })

      expect(series.id).toEqual(expect.any(String))
      expect(series.id).not.toBe('')
      expect(series.data.title.value).toBe('The Bear')
      expect(series.data.createdAt).toBeInstanceOf(Date)
    })

    it('stores a copy of the relation collections', () => {
      const cast = [buildPerson()]
      const series = buildSeries({ cast })

      cast.push(buildPerson())

      expect(series.data.cast).toHaveLength(1)
    })

    it('keeps each relation once, by id, in first-occurrence order', () => {
      const comedy = buildGenre({ name: new GenreName('Comedy') })
      const drama = buildGenre()
      const actor = buildPerson()
      const company = buildCompany()

      const series = buildSeries({
        genres: [comedy, drama, Genre.restore(comedy.data)],
        cast: [actor, Person.restore(actor.data)],
        directors: [actor, actor],
        productionCompanies: [company, company],
      })

      expect(series.data.genres.map((g) => g.id)).toEqual([comedy.id, drama.id])
      expect(series.data.genres[0]).toBe(comedy)
      expect(series.data.cast.map((p) => p.id)).toEqual([actor.id])
      expect(series.data.directors.map((p) => p.id)).toEqual([actor.id])
      expect(series.data.productionCompanies.map((c) => c.id)).toEqual([company.id])
    })
  })

  describe('restore', () => {
    it('preserves the supplied id and timestamps', () => {
      const props = buildProps()
      const series = Series.restore(props)

      expect(series.id).toBe('series-1')
      expect(series.data.createdAt).toBe(props.createdAt)
    })
  })

  describe('update', () => {
    it('replaces every field but the id and createdAt', () => {
      const series = Series.restore(buildProps())
      const replacement = buildReplacement()

      series.update(replacement)

      expect(series.data).toEqual({
        ...replacement,
        id: 'series-1',
        createdAt: new Date('2020-01-01T00:00:00Z'),
        updatedAt: expect.any(Date),
      })
    })

    it('clears nullable fields', () => {
      const series = Series.restore(buildProps(buildReplacement()))

      series.update(
        buildReplacement({
          overview: null,
          firstAirDate: null,
          lastAirDate: null,
          posterPath: null,
          backdropPath: null,
        })
      )

      expect(series.data.overview).toBeNull()
      expect(series.data.firstAirDate).toBeNull()
      expect(series.data.lastAirDate).toBeNull()
      expect(series.data.posterPath).toBeNull()
      expect(series.data.backdropPath).toBeNull()
    })

    it('stores a copy of every relation collection', () => {
      const series = Series.restore(buildProps())
      const genres = [buildGenre()]
      const cast = [buildPerson()]
      const directors = [buildPerson()]
      const productionCompanies = [buildCompany()]

      series.update(buildReplacement({ genres, cast, directors, productionCompanies }))
      genres.push(buildGenre())
      cast.push(buildPerson())
      directors.push(buildPerson())
      productionCompanies.push(buildCompany())

      expect(series.data.genres.map((g) => g.id)).toEqual([genres[0].id])
      expect(series.data.cast.map((p) => p.id)).toEqual([cast[0].id])
      expect(series.data.directors.map((p) => p.id)).toEqual([directors[0].id])
      expect(series.data.productionCompanies.map((c) => c.id)).toEqual([productionCompanies[0].id])
    })

    it('keeps each relation once, by id, in first-occurrence order', () => {
      const series = Series.restore(buildProps())
      const comedy = buildGenre({ name: new GenreName('Comedy') })
      const drama = buildGenre()
      const actor = buildPerson()
      const company = buildCompany()

      series.update(
        buildReplacement({
          genres: [comedy, drama, Genre.restore(comedy.data)],
          cast: [actor, actor],
          directors: [actor, Person.restore(actor.data)],
          productionCompanies: [company, company],
        })
      )

      expect(series.data.genres.map((g) => g.id)).toEqual([comedy.id, drama.id])
      expect(series.data.genres[0]).toBe(comedy)
      expect(series.data.cast.map((p) => p.id)).toEqual([actor.id])
      expect(series.data.directors.map((p) => p.id)).toEqual([actor.id])
      expect(series.data.productionCompanies.map((c) => c.id)).toEqual([company.id])
    })

    it('ignores an id or timestamps carried by a wider argument', () => {
      const series = Series.restore(buildProps())
      const other = Series.restore(buildProps({ id: 'series-2' }))

      series.update(other.data)

      expect(series.id).toBe('series-1')
    })

    it('touches updatedAt', () => {
      const series = Series.restore(buildProps())

      series.update(buildReplacement())

      expect(series.data.updatedAt.getTime()).toBeGreaterThan(PAST)
    })
  })

  describe('domain events', () => {
    it('create records one SeriesCreated carrying the full snapshot', () => {
      const genre = buildGenre({ name: new GenreName('Comedy') })
      const actor = buildPerson({ name: new PersonName('Phoebe Waller-Bridge') })
      const director = buildPerson({ name: new PersonName('Harry Bradbeer') })
      const company = buildCompany()

      const series = buildSeries({
        overview: 'A woman navigating grief in London.',
        firstAirDate: new Date('2016-07-21T00:00:00.000Z'),
        lastAirDate: new Date('2019-04-08T00:00:00.000Z'),
        backdropPath: '/fleabag-backdrop.jpg',
        genres: [genre],
        cast: [actor],
        directors: [director],
        productionCompanies: [company],
      })

      const events = series.pullDomainEvents()

      expect(events).toHaveLength(1)
      expect(events[0]).toBeInstanceOf(SeriesCreated)
      expect(events[0].eventName).toBe('catalog.series.created')
      expect(events[0].aggregateId).toBe(series.id)
      expect(events[0].payload).toStrictEqual({
        id: series.id,
        title: 'Fleabag',
        overview: 'A woman navigating grief in London.',
        firstAirDate: '2016-07-21T00:00:00.000Z',
        lastAirDate: '2019-04-08T00:00:00.000Z',
        originalLanguage: 'en',
        posterPath: null,
        backdropPath: '/fleabag-backdrop.jpg',
        genres: [{ id: genre.id, name: 'Comedy' }],
        cast: [{ id: actor.id, name: 'Phoebe Waller-Bridge' }],
        directors: [{ id: director.id, name: 'Harry Bradbeer' }],
        productionCompanies: [{ id: company.id, name: 'A24' }],
        createdAt: series.data.createdAt.toISOString(),
        updatedAt: series.data.updatedAt.toISOString(),
      })
    })

    it('restore records no event', () => {
      expect(Series.restore(buildProps()).pullDomainEvents()).toHaveLength(0)
    })

    it('update records one SeriesUpdated carrying the full new state', () => {
      const series = Series.restore(buildProps())
      const genre = buildGenre({ name: new GenreName('Drama') })

      series.update(
        buildReplacement({
          lastAirDate: null,
          genres: [genre],
          cast: [],
          directors: [],
          productionCompanies: [],
        })
      )

      const events = series.pullDomainEvents()

      expect(events).toHaveLength(1)
      expect(events[0]).toBeInstanceOf(SeriesUpdated)
      expect(events[0].eventName).toBe('catalog.series.updated')
      expect(events[0].aggregateId).toBe('series-1')
      expect(events[0].payload).toStrictEqual({
        id: 'series-1',
        title: 'Succession',
        overview: 'A media dynasty fights over its future.',
        firstAirDate: '2018-06-03T00:00:00.000Z',
        lastAirDate: null,
        originalLanguage: 'fr',
        posterPath: '/succession.jpg',
        backdropPath: '/succession-backdrop.jpg',
        genres: [{ id: genre.id, name: 'Drama' }],
        cast: [],
        directors: [],
        productionCompanies: [],
        createdAt: '2020-01-01T00:00:00.000Z',
        updatedAt: series.data.updatedAt.toISOString(),
      })
      // touch() ran before the snapshot was taken.
      expect(series.data.updatedAt.getTime()).toBeGreaterThan(PAST)
    })

    it('update records SeriesUpdated even when nothing changed', () => {
      const series = Series.restore(buildProps())

      series.update(series.data)

      const events = series.pullDomainEvents()
      expect(events).toHaveLength(1)
      expect(events[0]).toBeInstanceOf(SeriesUpdated)
    })

    it('delete records one SeriesDeleted identifying the series', () => {
      const series = Series.restore(buildProps())

      series.delete()

      const events = series.pullDomainEvents()
      expect(events).toHaveLength(1)
      expect(events[0]).toBeInstanceOf(SeriesDeleted)
      expect(events[0].eventName).toBe('catalog.series.deleted')
      expect(events[0].aggregateId).toBe('series-1')
      expect(events[0].payload).toStrictEqual({ id: 'series-1' })
    })

    it('carries each relation once when the input repeats it', () => {
      const series = Series.restore(buildProps())
      const genre = buildGenre()
      const company = buildCompany()

      series.update(
        buildReplacement({
          genres: [genre, Genre.restore(genre.data)],
          cast: [],
          directors: [],
          productionCompanies: [company, company],
        })
      )

      const [event] = series.pullDomainEvents()

      expect(event.payload).toMatchObject({
        genres: [{ id: genre.id, name: 'Drama' }],
        cast: [],
        directors: [],
        productionCompanies: [{ id: company.id, name: 'A24' }],
      })
    })

    it('never gives two events the same id', () => {
      const series = buildSeries()
      series.update(buildReplacement())
      series.update(buildReplacement())
      series.delete()

      const ids = series.pullDomainEvents().map((event) => event.eventId)

      expect(ids).toHaveLength(4)
      expect(new Set(ids).size).toBe(4)
    })

    it('carries only JSON-safe primitives', () => {
      const series = buildSeries(buildReplacement())
      series.update(buildReplacement())
      series.delete()

      for (const { payload } of series.pullDomainEvents()) {
        expect(JSON.parse(JSON.stringify(payload))).toStrictEqual(payload)
      }
    })
  })
})
