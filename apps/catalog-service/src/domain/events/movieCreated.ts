import { DomainEvent } from '@cinescope/shared/domain'
import { MovieSnapshot } from '../snapshots/movieSnapshot'

export class MovieCreated extends DomainEvent<MovieSnapshot> {
  readonly eventName = 'catalog.movie.created'

  constructor(snapshot: MovieSnapshot) {
    super(snapshot.id, snapshot)
  }
}
