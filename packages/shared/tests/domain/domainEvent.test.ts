import { DomainEvent } from '../../src/domain/domainEvent'

interface StubPayload {
  value: string
}

class StubHappened extends DomainEvent<StubPayload> {
  readonly eventName = 'stub.something.happened'

  constructor(aggregateId: string, value: string) {
    super(aggregateId, { value })
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

describe('DomainEvent', () => {
  it('exposes the aggregate id and the payload', () => {
    const event = new StubHappened('agg-1', 'hello')

    expect(event.aggregateId).toBe('agg-1')
    expect(event.payload).toEqual({ value: 'hello' })
    expect(event.eventName).toBe('stub.something.happened')
  })

  it('generates a UUID v4 event id', () => {
    expect(new StubHappened('agg-1', 'hello').eventId).toMatch(UUID)
  })

  it('gives every event its own id, even for the same aggregate and payload', () => {
    const first = new StubHappened('agg-1', 'hello')
    const second = new StubHappened('agg-1', 'hello')

    expect(first.eventId).not.toBe(second.eventId)
  })

  it('stamps occurredAt when the event is constructed', () => {
    const before = Date.now()
    const event = new StubHappened('agg-1', 'hello')
    const after = Date.now()

    expect(event.occurredAt).toBeInstanceOf(Date)
    expect(event.occurredAt.getTime()).toBeGreaterThanOrEqual(before)
    expect(event.occurredAt.getTime()).toBeLessThanOrEqual(after)
  })
})
