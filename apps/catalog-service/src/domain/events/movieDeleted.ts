import { DomainEvent } from '@cinescope/shared/domain'

export interface MovieDeletedPayload {
  id: string
}

export class MovieDeleted extends DomainEvent<MovieDeletedPayload> {
  readonly eventName = 'catalog.movie.deleted'

  constructor(movieId: string) {
    super(movieId, { id: movieId })
  }
}
