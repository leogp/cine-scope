import { DomainEvent } from '@cinescope/shared/domain'
import { SeriesSnapshot } from '../snapshots/seriesSnapshot'

export class SeriesCreated extends DomainEvent<SeriesSnapshot> {
  readonly eventName = 'catalog.series.created'

  constructor(snapshot: SeriesSnapshot) {
    super(snapshot.id, snapshot)
  }
}
