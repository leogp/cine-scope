import { AggregateRoot, EntityProps } from '@cinescope/shared/domain'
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
  // the collections; create() and update() store copies instead.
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
    return new Series({
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
      ...props,
      genres: [...props.genres],
      cast: [...props.cast],
      directors: [...props.directors],
      productionCompanies: [...props.productionCompanies],
    })
  }

  static restore(props: SeriesProps): Series {
    return new Series(props)
  }

  /**
   * Replaces every field but the id and creation time. Fields are assigned
   * one by one so that a wider argument (e.g. another series' `data`) cannot
   * overwrite the identity or the timestamps.
   */
  update(props: UpdateSeriesProps): void {
    this.props.title = props.title
    this.props.overview = props.overview
    this.props.firstAirDate = props.firstAirDate
    this.props.lastAirDate = props.lastAirDate
    this.props.originalLanguage = props.originalLanguage
    this.props.posterPath = props.posterPath
    this.props.backdropPath = props.backdropPath
    this.props.genres = [...props.genres]
    this.props.cast = [...props.cast]
    this.props.directors = [...props.directors]
    this.props.productionCompanies = [...props.productionCompanies]
    this.touch()
  }
}
