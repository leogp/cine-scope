import { RelationsSnapshot } from './relationsSnapshot'

/**
 * A series' full state in JSON-safe primitives: what SeriesCreated and
 * SeriesUpdated carry. Dates are ISO 8601 strings.
 */
export interface SeriesSnapshot extends RelationsSnapshot {
  id: string
  title: string
  overview: string | null
  firstAirDate: string | null
  lastAirDate: string | null
  originalLanguage: string
  posterPath: string | null
  backdropPath: string | null
  createdAt: string
  updatedAt: string
}
