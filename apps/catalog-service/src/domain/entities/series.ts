import { AggregateRoot, EntityProps } from '@cinescope/shared/domain'
import { SeriesCreated } from '../events/seriesCreated'
import { SeriesDeleted } from '../events/seriesDeleted'
import { SeriesUpdated } from '../events/seriesUpdated'
import { snapshotRelations } from '../snapshots/relationsSnapshot'
import { SeriesSnapshot } from '../snapshots/seriesSnapshot'
import { uniqueRelations } from '../shared/relations'
import { LanguageCode } from '../value-objects/languageCode'
import { Title } from '../value-objects/title'
import { Company } from './company'
import { Genre } from './genre'
import { Person } from './person'

export interface SeriesProps extends EntityProps {
  title: Title
  overview: string | null
  firstAirDate: Date | null
  lastAirDate: Date | null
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

export type CreateSeriesProps = Omit<SeriesProps, 'id' | 'createdAt' | 'updatedAt'>

/** Full replacement state (PUT semantics): the same fields as create. */
export type UpdateSeriesProps = CreateSeriesProps

export class Series extends AggregateRoot<SeriesProps> {
  private constructor(props: SeriesProps) {
    super(props)
  }

  static create(props: CreateSeriesProps): Series {
    const series = new Series({
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
      ...props,
      ...uniqueRelations(props),
    })

    series.addDomainEvent(new SeriesCreated(series.snapshot()))

    return series
  }

  /** Rehydrates a persisted series; records no event. */
  static restore(props: SeriesProps): Series {
    return new Series(props)
  }

  /**
   * Replaces every field but the id and creation time. Fields are assigned
   * one by one so that a wider argument (e.g. another series' `data`) cannot
   * overwrite the identity or the timestamps.
   *
   * Records SeriesUpdated even when nothing changed: consumers upsert the full
   * state, so a redundant event is harmless.
   */
  update(props: UpdateSeriesProps): void {
    const relations = uniqueRelations(props)

    this.props.title = props.title
    this.props.overview = props.overview
    this.props.firstAirDate = props.firstAirDate
    this.props.lastAirDate = props.lastAirDate
    this.props.originalLanguage = props.originalLanguage
    this.props.posterPath = props.posterPath
    this.props.backdropPath = props.backdropPath
    this.props.genres = relations.genres
    this.props.cast = relations.cast
    this.props.directors = relations.directors
    this.props.productionCompanies = relations.productionCompanies
    this.touch()

    this.addDomainEvent(new SeriesUpdated(this.snapshot()))
  }

  /** Records SeriesDeleted; removing the row is the repository's job. */
  delete(): void {
    this.addDomainEvent(new SeriesDeleted(this.id))
  }

  private snapshot(): SeriesSnapshot {
    const { title, firstAirDate, lastAirDate, originalLanguage, createdAt, updatedAt } = this.props

    return {
      id: this.id,
      title: title.value,
      overview: this.props.overview,
      firstAirDate: firstAirDate?.toISOString() ?? null,
      lastAirDate: lastAirDate?.toISOString() ?? null,
      originalLanguage: originalLanguage.value,
      posterPath: this.props.posterPath,
      backdropPath: this.props.backdropPath,
      ...snapshotRelations(this.props),
      createdAt: createdAt.toISOString(),
      updatedAt: updatedAt.toISOString(),
    }
  }
}
