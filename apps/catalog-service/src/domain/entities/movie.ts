import { AggregateRoot, EntityProps } from '@cinescope/shared/domain'
import { MovieCreated } from '../events/movieCreated'
import { MovieDeleted } from '../events/movieDeleted'
import { MovieUpdated } from '../events/movieUpdated'
import { MovieSnapshot } from '../snapshots/movieSnapshot'
import { snapshotRelations } from '../snapshots/relationsSnapshot'
import { uniqueRelations } from '../shared/relations'
import { LanguageCode } from '../value-objects/languageCode'
import { Title } from '../value-objects/title'
import { Company } from './company'
import { Genre } from './genre'
import { Person } from './person'
import { Duration } from '../value-objects/duration'

export interface MovieProps extends EntityProps {
  title: Title
  overview: string | null
  releaseDate: Date | null
  duration: Duration | null
  originalLanguage: LanguageCode
  posterPath: string | null
  backdropPath: string | null
  // readonly at the type level: external readers (via `data`) cannot mutate
  // the collections. create() and update() store deduplicated copies (one
  // entry per id, first occurrence kept); restore() trusts persistence,
  // whose composite keys already forbid repeats.
  genres: readonly Genre[]
  cast: readonly Person[]
  directors: readonly Person[]
  productionCompanies: readonly Company[]
  createdAt: Date
  updatedAt: Date
}

export type CreateMovieProps = Omit<MovieProps, 'id' | 'createdAt' | 'updatedAt'>

/** Full replacement state (PUT semantics): the same fields as create. */
export type UpdateMovieProps = CreateMovieProps

export class Movie extends AggregateRoot<MovieProps> {
  private constructor(props: MovieProps) {
    super(props)
  }

  static create(props: CreateMovieProps): Movie {
    const movie = new Movie({
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
      ...props,
      ...uniqueRelations(props),
    })

    movie.addDomainEvent(new MovieCreated(movie.snapshot()))

    return movie
  }

  /** Rehydrates a persisted movie; records no event. */
  static restore(props: MovieProps): Movie {
    return new Movie(props)
  }

  /**
   * Replaces every field but the id and creation time. Fields are assigned
   * one by one so that a wider argument (e.g. another movie's `data`) cannot
   * overwrite the identity or the timestamps.
   *
   * Records MovieUpdated even when nothing changed: consumers upsert the full
   * state, so a redundant event is harmless.
   */
  update(props: UpdateMovieProps): void {
    const relations = uniqueRelations(props)

    this.props.title = props.title
    this.props.overview = props.overview
    this.props.releaseDate = props.releaseDate
    this.props.duration = props.duration
    this.props.originalLanguage = props.originalLanguage
    this.props.posterPath = props.posterPath
    this.props.backdropPath = props.backdropPath
    this.props.genres = relations.genres
    this.props.cast = relations.cast
    this.props.directors = relations.directors
    this.props.productionCompanies = relations.productionCompanies
    this.touch()

    this.addDomainEvent(new MovieUpdated(this.snapshot()))
  }

  /** Records MovieDeleted; removing the row is the repository's job. */
  delete(): void {
    this.addDomainEvent(new MovieDeleted(this.id))
  }

  private snapshot(): MovieSnapshot {
    const { title, releaseDate, duration, originalLanguage, createdAt, updatedAt } = this.props

    return {
      id: this.id,
      title: title.value,
      overview: this.props.overview,
      releaseDate: releaseDate?.toISOString() ?? null,
      duration: duration?.value ?? null,
      originalLanguage: originalLanguage.value,
      posterPath: this.props.posterPath,
      backdropPath: this.props.backdropPath,
      ...snapshotRelations(this.props),
      createdAt: createdAt.toISOString(),
      updatedAt: updatedAt.toISOString(),
    }
  }
}
