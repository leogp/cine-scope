import { DeleteSeriesUseCase } from '@catalog/application/use-cases/series/delete/deleteSeriesUseCase'
import { SeriesNotFoundError } from '@catalog/domain/errors/seriesNotFoundError'
import { InMemorySeriesRepository } from '../fakes/inMemorySeriesRepository'
import { buildSeries } from '../helpers/builders'

const makeSut = () => {
  const seriesRepository = new InMemorySeriesRepository()
  const useCase = new DeleteSeriesUseCase(seriesRepository)

  return { useCase, seriesRepository }
}

describe('DeleteSeriesUseCase', () => {
  it('loads the series and deletes it through the repository', async () => {
    const { useCase, seriesRepository } = makeSut()

    const series = buildSeries()
    await seriesRepository.save(series)
    const deleteSpy = jest.spyOn(seriesRepository, 'delete')

    await useCase.execute({ id: series.id })

    expect(deleteSpy).toHaveBeenCalledWith(series)
    expect(await seriesRepository.findById(series.id)).toBeNull()
  })

  it('throws SeriesNotFoundError and deletes nothing when the series is absent', async () => {
    const { useCase, seriesRepository } = makeSut()
    await seriesRepository.save(buildSeries())
    const deleteSpy = jest.spyOn(seriesRepository, 'delete')

    await expect(useCase.execute({ id: 'missing' })).rejects.toThrow(SeriesNotFoundError)
    expect(deleteSpy).not.toHaveBeenCalled()
    expect(seriesRepository.size).toBe(1)
  })
})
