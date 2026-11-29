import { Movie, MovieProps, UpdateMovieProps } from '@catalog/domain/entities/movie'
import { Genre } from '@catalog/domain/entities/genre'
import { Person } from '@catalog/domain/entities/person'
import { MovieCreated } from '@catalog/domain/events/movieCreated'
import { MovieDeleted } from '@catalog/domain/events/movieDeleted'
import { MovieUpdated } from '@catalog/domain/events/movieUpdated'
import { Duration } from '@catalog/domain/value-objects/duration'
import { GenreName } from '@catalog/domain/value-objects/genreName'
import { LanguageCode } from '@catalog/domain/value-objects/languageCode'
import { PersonName } from '@catalog/domain/value-objects/personName'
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

    it('keeps each relation once, by id, in first-occurrence order', () => {
      const drama = buildGenre()
      const comedy = buildGenre({ name: new GenreName('Comedy') })
      const actor = buildPerson()
      const company = buildCompany()

      const movie = buildMovie({
        genres: [drama, comedy, Genre.restore(drama.data)],
        cast: [actor, actor],
        directors: [actor, Person.restore(actor.data)],
        productionCompanies: [company, company],
      })

      expect(movie.data.genres.map((g) => g.id)).toEqual([drama.id, comedy.id])
      expect(movie.data.genres[0]).toBe(drama)
      expect(movie.data.cast.map((p) => p.id)).toEqual([actor.id])
      expect(movie.data.directors.map((p) => p.id)).toEqual([actor.id])
      expect(movie.data.productionCompanies.map((c) => c.id)).toEqual([company.id])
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

    it('keeps each relation once, by id, in first-occurrence order', () => {
      const movie = Movie.restore(buildProps())
      const drama = buildGenre()
      const comedy = buildGenre({ name: new GenreName('Comedy') })
      const actor = buildPerson()
      const company = buildCompany()

      movie.update(
        buildReplacement({
          genres: [drama, comedy, Genre.restore(drama.data)],
          cast: [actor, Person.restore(actor.data)],
          directors: [actor, actor],
          productionCompanies: [company, company],
        })
      )

      expect(movie.data.genres.map((g) => g.id)).toEqual([drama.id, comedy.id])
      expect(movie.data.genres[0]).toBe(drama)
      expect(movie.data.cast.map((p) => p.id)).toEqual([actor.id])
      expect(movie.data.directors.map((p) => p.id)).toEqual([actor.id])
      expect(movie.data.productionCompanies.map((c) => c.id)).toEqual([company.id])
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

  describe('domain events', () => {
    it('create records one MovieCreated carrying the full snapshot', () => {
      const genre = buildGenre({ name: new GenreName('Drama') })
      const actor = buildPerson({ name: new PersonName('Saoirse Ronan') })
      const director = buildPerson()
      const company = buildCompany()

      const movie = buildMovie({
        overview: 'A coming-of-age story.',
        releaseDate: new Date('2017-11-03T00:00:00.000Z'),
        duration: Duration.create(94),
        posterPath: '/lady-bird.jpg',
        genres: [genre],
        cast: [actor],
        directors: [director],
        productionCompanies: [company],
      })

      const events = movie.pullDomainEvents()

      expect(events).toHaveLength(1)
      expect(events[0]).toBeInstanceOf(MovieCreated)
      expect(events[0].eventName).toBe('catalog.movie.created')
      expect(events[0].aggregateId).toBe(movie.id)
      expect(events[0].payload).toStrictEqual({
        id: movie.id,
        title: 'Lady Bird',
        overview: 'A coming-of-age story.',
        releaseDate: '2017-11-03T00:00:00.000Z',
        duration: 94,
        originalLanguage: 'en',
        posterPath: '/lady-bird.jpg',
        backdropPath: null,
        genres: [{ id: genre.id, name: 'Drama' }],
        cast: [{ id: actor.id, name: 'Saoirse Ronan' }],
        directors: [{ id: director.id, name: 'Greta Gerwig' }],
        productionCompanies: [{ id: company.id, name: 'A24' }],
        createdAt: movie.data.createdAt.toISOString(),
        updatedAt: movie.data.updatedAt.toISOString(),
      })
    })

    it('restore records no event', () => {
      expect(Movie.restore(buildProps()).pullDomainEvents()).toHaveLength(0)
    })

    it('update records one MovieUpdated carrying the full new state', () => {
      const movie = Movie.restore(buildProps())
      const genre = buildGenre({ name: new GenreName('Comedy') })

      movie.update(
        buildReplacement({ genres: [genre], cast: [], directors: [], productionCompanies: [] })
      )

      const events = movie.pullDomainEvents()

      expect(events).toHaveLength(1)
      expect(events[0]).toBeInstanceOf(MovieUpdated)
      expect(events[0].eventName).toBe('catalog.movie.updated')
      expect(events[0].aggregateId).toBe('movie-1')
      expect(events[0].payload).toStrictEqual({
        id: 'movie-1',
        title: 'Little Women',
        overview: 'Four sisters come of age.',
        releaseDate: '2019-12-25T00:00:00.000Z',
        duration: 135,
        originalLanguage: 'fr',
        posterPath: '/little-women.jpg',
        backdropPath: '/little-women-backdrop.jpg',
        genres: [{ id: genre.id, name: 'Comedy' }],
        cast: [],
        directors: [],
        productionCompanies: [],
        createdAt: '2020-01-01T00:00:00.000Z',
        updatedAt: movie.data.updatedAt.toISOString(),
      })
      // touch() ran before the snapshot was taken.
      expect(movie.data.updatedAt.getTime()).toBeGreaterThan(PAST)
    })

    it('update records MovieUpdated even when nothing changed', () => {
      const movie = Movie.restore(buildProps())

      movie.update(movie.data)

      const events = movie.pullDomainEvents()
      expect(events).toHaveLength(1)
      expect(events[0]).toBeInstanceOf(MovieUpdated)
    })

    it('delete records one MovieDeleted identifying the movie', () => {
      const movie = Movie.restore(buildProps())

      movie.delete()

      const events = movie.pullDomainEvents()
      expect(events).toHaveLength(1)
      expect(events[0]).toBeInstanceOf(MovieDeleted)
      expect(events[0].eventName).toBe('catalog.movie.deleted')
      expect(events[0].aggregateId).toBe('movie-1')
      expect(events[0].payload).toStrictEqual({ id: 'movie-1' })
    })

    it('carries each relation once when the input repeats it', () => {
      const genre = buildGenre()
      const actor = buildPerson()

      const [event] = buildMovie({
        genres: [genre, Genre.restore(genre.data)],
        cast: [actor, actor],
      }).pullDomainEvents()

      expect(event.payload).toMatchObject({
        genres: [{ id: genre.id, name: 'Drama' }],
        cast: [{ id: actor.id, name: 'Greta Gerwig' }],
      })
    })

    it('never gives two events the same id', () => {
      const movie = buildMovie()
      movie.update(buildReplacement())
      movie.update(buildReplacement())
      movie.delete()

      const ids = movie.pullDomainEvents().map((event) => event.eventId)

      expect(ids).toHaveLength(4)
      expect(new Set(ids).size).toBe(4)
    })

    it('carries only JSON-safe primitives', () => {
      const movie = buildMovie(buildReplacement())
      movie.update(buildReplacement())
      movie.delete()

      for (const { payload } of movie.pullDomainEvents()) {
        expect(JSON.parse(JSON.stringify(payload))).toStrictEqual(payload)
      }
    })
  })
})
