import { Movie, MovieProps, UpdateMovieProps } from '@catalog/domain/entities/movie'
import { Duration } from '@catalog/domain/value-objects/duration'
import { LanguageCode } from '@catalog/domain/value-objects/languageCode'
import { Title } from '@catalog/domain/value-objects/title'
import { buildCompany, buildGenre, buildMovie, buildPerson } from '../../helpers/builders'

const buildProps = (overrides: Partial<MovieProps> = {}): MovieProps => ({
  id: 'movie-1',
  title: new Title('Lady Bird'),
  overview: null,
  releaseDate: null,
  duration: null,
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

const buildReplacement = (overrides: Partial<UpdateMovieProps> = {}): UpdateMovieProps => ({
  title: new Title('Little Women'),
  overview: 'Four sisters come of age.',
  releaseDate: new Date('2019-12-25T00:00:00.000Z'),
  duration: Duration.create(135),
  originalLanguage: new LanguageCode('fr'),
  posterPath: '/little-women.jpg',
  backdropPath: '/little-women-backdrop.jpg',
  genres: [buildGenre()],
  cast: [buildPerson()],
  directors: [buildPerson()],
  productionCompanies: [buildCompany()],
  ...overrides,
})

const PAST = new Date('2020-01-01T00:00:00Z').getTime()

describe('Movie', () => {
  describe('create', () => {
    it('generates an id and timestamps', () => {
      const movie = buildMovie()

      expect(movie.id).toEqual(expect.any(String))
      expect(movie.id).not.toBe('')
      expect(movie.data.createdAt).toBeInstanceOf(Date)
      expect(movie.data.title.value).toBe('Lady Bird')
    })

    it('stores a copy of the relation collections', () => {
      const genres = [buildGenre()]
      const movie = buildMovie({ genres })

      genres.push(buildGenre())

      expect(movie.data.genres).toHaveLength(1)
    })
  })

  describe('restore', () => {
    it('preserves the supplied id and timestamps', () => {
      const props = buildProps({ duration: Duration.create(94) })
      const movie = Movie.restore(props)

      expect(movie.id).toBe('movie-1')
      expect(movie.data.duration?.value).toBe(94)
      expect(movie.data.createdAt).toBe(props.createdAt)
    })
  })

  describe('update', () => {
    it('replaces every field but the id and createdAt', () => {
      const movie = Movie.restore(buildProps())
      const replacement = buildReplacement()

      movie.update(replacement)

      expect(movie.data).toEqual({
        ...replacement,
        id: 'movie-1',
        createdAt: new Date('2020-01-01T00:00:00Z'),
        updatedAt: expect.any(Date),
      })
    })

    it('clears nullable fields', () => {
      const movie = Movie.restore(buildProps(buildReplacement()))

      movie.update(
        buildReplacement({
          overview: null,
          releaseDate: null,
          duration: null,
          posterPath: null,
          backdropPath: null,
        })
      )

      expect(movie.data.overview).toBeNull()
      expect(movie.data.releaseDate).toBeNull()
      expect(movie.data.duration).toBeNull()
      expect(movie.data.posterPath).toBeNull()
      expect(movie.data.backdropPath).toBeNull()
    })

    it('stores a copy of the relation collections', () => {
      const movie = Movie.restore(buildProps())
      const genres = [buildGenre()]

      movie.update(buildReplacement({ genres }))
      genres.push(buildGenre())

      expect(movie.data.genres).toHaveLength(1)
    })

    it('ignores an id or timestamps carried by a wider argument', () => {
      const movie = Movie.restore(buildProps())
      const other = Movie.restore(buildProps({ id: 'movie-2' }))

      movie.update(other.data)

      expect(movie.id).toBe('movie-1')
    })

    it('touches updatedAt', () => {
      const movie = Movie.restore(buildProps())

      movie.update(buildReplacement())

      expect(movie.data.updatedAt.getTime()).toBeGreaterThan(PAST)
    })
  })
})
