import { Series, SeriesProps, UpdateSeriesProps } from '@catalog/domain/entities/series'
import { LanguageCode } from '@catalog/domain/value-objects/languageCode'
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
})
