import { DomainEvent } from '@cinescope/shared/domain'

export interface SeriesDeletedPayload {
  id: string
}

export class SeriesDeleted extends DomainEvent<SeriesDeletedPayload> {
  readonly eventName = 'catalog.series.deleted'

  constructor(seriesId: string) {
    super(seriesId, { id: seriesId })
  }
}
