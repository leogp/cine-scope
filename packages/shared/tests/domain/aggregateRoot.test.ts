import { AggregateRoot } from '../../src/domain/aggregateRoot'
import { DomainEvent } from '../../src/domain/domainEvent'
import { EntityProps } from '../../src/domain/entity'

class StubHappened extends DomainEvent<{ step: number }> {
  readonly eventName = 'stub.something.happened'

  constructor(aggregateId: string, step: number) {
    super(aggregateId, { step })
  }
}

class StubAggregate extends AggregateRoot<EntityProps> {
  constructor(id: string) {
    super({ id })
  }

  doSomething(step: number): void {
    this.addDomainEvent(new StubHappened(this.id, step))
  }
}

describe('AggregateRoot', () => {
  it('records domain events in order', () => {
    const aggregate = new StubAggregate('agg-1')

    aggregate.doSomething(1)
    aggregate.doSomething(2)

    const events = aggregate.pullDomainEvents()

    expect(events).toHaveLength(2)
    expect(events[0]).toBeInstanceOf(StubHappened)
    expect(events[0].eventName).toBe('stub.something.happened')
    expect(events[0].aggregateId).toBe('agg-1')
    expect(events.map((event) => event.payload)).toEqual([{ step: 1 }, { step: 2 }])
  })

  it('pullDomainEvents clears the buffer', () => {
    const aggregate = new StubAggregate('agg-1')

    aggregate.doSomething(1)
    aggregate.pullDomainEvents()

    expect(aggregate.pullDomainEvents()).toHaveLength(0)
  })

  it('starts with no events', () => {
    const aggregate = new StubAggregate('agg-1')

    expect(aggregate.pullDomainEvents()).toHaveLength(0)
  })
})
