/**
 * Something that happened to an aggregate, recorded by the aggregate itself.
 *
 * `eventId` and `occurredAt` are fixed when the event is recorded, never when
 * it is published: the outbox relay and the consumer inbox rely on the id
 * staying the same across redeliveries.
 *
 * `payload` leaves the service, so it must survive a JSON round-trip
 * unchanged: strings, numbers, booleans, null, arrays and plain objects, with
 * dates as ISO 8601 strings.
 */
export abstract class DomainEvent<Payload = unknown> {
  /** Dot-namespaced name, e.g. `catalog.movie.created`. */
  abstract readonly eventName: string

  readonly eventId: string
  readonly occurredAt: Date
  readonly aggregateId: string
  readonly payload: Payload

  protected constructor(aggregateId: string, payload: Payload) {
    this.eventId = crypto.randomUUID()
    this.occurredAt = new Date()
    this.aggregateId = aggregateId
    this.payload = payload
  }
}
