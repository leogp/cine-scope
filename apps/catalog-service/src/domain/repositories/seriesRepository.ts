import { Series } from '../entities/series'

export interface SeriesRepository {
  findById(id: string): Promise<Series | null>

  // Neutral primitives on purpose: the domain port must not depend on the
  // application layer's pagination types. The use-case maps the window params
  // in and wraps the { items, total } window into a PaginatedResult out.
  findAll(params: { limit: number; offset: number }): Promise<{ items: Series[]; total: number }>

  save(series: Series): Promise<void>

  exists(id: string): Promise<boolean>

  // Takes the aggregate rather than its id: deletion goes through
  // series.delete(), which records SeriesDeleted for the repository to
  // persist alongside the removal once the outbox exists.
  delete(series: Series): Promise<void>
}
