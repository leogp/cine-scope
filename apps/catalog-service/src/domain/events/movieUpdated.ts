import { DomainEvent } from '@cinescope/shared/domain'
import { MovieSnapshot } from '../snapshots/movieSnapshot'

/** Carries the full state after the update, not a diff: consumers upsert it. */
export class MovieUpdated extends DomainEvent<MovieSnapshot> {
  readonly eventName = 'catalog.movie.updated'

  constructor(snapshot: MovieSnapshot) {
    super(snapshot.id, snapshot)
  }
}
