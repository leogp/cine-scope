import { Company } from '../entities/company'
import { Genre } from '../entities/genre'
import { Person } from '../entities/person'

/** A related genre, person or company, reduced to what a consumer shows. */
export interface RelationSnapshot {
  id: string
  name: string
}

/** The relation collections Movie and Series share, as event payload fields. */
export interface RelationsSnapshot {
  genres: RelationSnapshot[]
  cast: RelationSnapshot[]
  directors: RelationSnapshot[]
  productionCompanies: RelationSnapshot[]
}

interface Relations {
  readonly genres: readonly Genre[]
  readonly cast: readonly Person[]
  readonly directors: readonly Person[]
  readonly productionCompanies: readonly Company[]
}

/**
 * Deduped by id, first occurrence wins: the aggregate accepts repeated ids,
 * but the repositories persist each relation once, and a projection built
 * from these events must match what catalog stores.
 */
const toRelationSnapshots = (
  entities: readonly (Genre | Person | Company)[]
): RelationSnapshot[] => {
  const seen = new Set<string>()

  return entities.flatMap((entity) => {
    if (seen.has(entity.id)) return []

    seen.add(entity.id)

    return [{ id: entity.id, name: entity.data.name.value }]
  })
}

export const snapshotRelations = (relations: Relations): RelationsSnapshot => ({
  genres: toRelationSnapshots(relations.genres),
  cast: toRelationSnapshots(relations.cast),
  directors: toRelationSnapshots(relations.directors),
  productionCompanies: toRelationSnapshots(relations.productionCompanies),
})
