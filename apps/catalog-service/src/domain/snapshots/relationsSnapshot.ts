import { Company } from '../entities/company'
import { Genre } from '../entities/genre'
import { Person } from '../entities/person'
import { Relations } from '../shared/relations'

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

// No dedupe here: the aggregates already hold each relation once.
const toRelationSnapshots = (entities: readonly (Genre | Person | Company)[]): RelationSnapshot[] =>
  entities.map((entity) => ({ id: entity.id, name: entity.data.name.value }))

export const snapshotRelations = (relations: Relations): RelationsSnapshot => ({
  genres: toRelationSnapshots(relations.genres),
  cast: toRelationSnapshots(relations.cast),
  directors: toRelationSnapshots(relations.directors),
  productionCompanies: toRelationSnapshots(relations.productionCompanies),
})
