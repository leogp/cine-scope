import { DomainEvent } from '@cinescope/shared/domain'
import { SeriesSnapshot } from '../snapshots/seriesSnapshot'

/** Carries the full state after the update, not a diff: consumers upsert it. */
export class SeriesUpdated extends DomainEvent<SeriesSnapshot> {
  readonly eventName = 'catalog.series.updated'

  constructor(snapshot: SeriesSnapshot) {
    super(snapshot.id, snapshot)
  }
}
