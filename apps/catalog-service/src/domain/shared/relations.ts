import { Company } from '../entities/company'
import { Genre } from '../entities/genre'
import { Person } from '../entities/person'

/** The relation collections Movie and Series share. */
export interface Relations {
  readonly genres: readonly Genre[]
  readonly cast: readonly Person[]
  readonly directors: readonly Person[]
  readonly productionCompanies: readonly Company[]
}

/**
 * Keeps the first occurrence of each id. Relations are resolved one id at a
 * time, so a repeated id arrives as a distinct instance: comparing by
 * reference would miss it.
 */
const uniqueById = <E extends { readonly id: string }>(entities: readonly E[]): E[] => {
  const seen = new Set<string>()

  return entities.filter((entity) => {
    if (seen.has(entity.id)) return false

    seen.add(entity.id)

    return true
  })
}

/**
 * Movie and Series hold each related entity at most once. Returns new
 * arrays, so the caller's own arrays never alias the aggregate's state.
 */
export const uniqueRelations = (relations: Relations): Relations => ({
  genres: uniqueById(relations.genres),
  cast: uniqueById(relations.cast),
  directors: uniqueById(relations.directors),
  productionCompanies: uniqueById(relations.productionCompanies),
})
