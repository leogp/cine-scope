import { RelationsSnapshot } from './relationsSnapshot'

/**
 * A movie's full state in JSON-safe primitives: what MovieCreated and
 * MovieUpdated carry. Dates are ISO 8601 strings, durations are minutes.
 */
export interface MovieSnapshot extends RelationsSnapshot {
  id: string
  title: string
  overview: string | null
  releaseDate: string | null
  duration: number | null
  originalLanguage: string
  posterPath: string | null
  backdropPath: string | null
  createdAt: string
  updatedAt: string
}
