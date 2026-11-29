import { DeleteMovieUseCase } from '@catalog/application/use-cases/movie/delete/deleteMovieUseCase'
import { MovieNotFoundError } from '@catalog/domain/errors/movieNotFoundError'
import { InMemoryMovieRepository } from '../fakes/inMemoryMovieRepository'
import { buildMovie } from '../helpers/builders'

const makeSut = () => {
  const movieRepository = new InMemoryMovieRepository()
  const useCase = new DeleteMovieUseCase(movieRepository)

  return { useCase, movieRepository }
}

describe('DeleteMovieUseCase', () => {
  it('loads the movie and deletes it through the repository', async () => {
    const { useCase, movieRepository } = makeSut()

    const movie = buildMovie()
    await movieRepository.save(movie)
    const deleteSpy = jest.spyOn(movieRepository, 'delete')

    await useCase.execute({ id: movie.id })

    expect(deleteSpy).toHaveBeenCalledWith(movie)
    expect(await movieRepository.findById(movie.id)).toBeNull()
  })

  it('throws MovieNotFoundError and deletes nothing when the movie is absent', async () => {
    const { useCase, movieRepository } = makeSut()
    await movieRepository.save(buildMovie())
    const deleteSpy = jest.spyOn(movieRepository, 'delete')

    await expect(useCase.execute({ id: 'missing' })).rejects.toThrow(MovieNotFoundError)
    expect(deleteSpy).not.toHaveBeenCalled()
    expect(movieRepository.size).toBe(1)
  })
})
