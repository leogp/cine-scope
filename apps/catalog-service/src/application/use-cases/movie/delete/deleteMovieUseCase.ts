import { UseCase } from '@cinescope/shared/application'
import { MovieNotFoundError } from '@catalog/domain/errors/movieNotFoundError'
import { MovieRepository } from '@catalog/domain/repositories/movieRepository'
import { DeleteMovieRequest } from './deleteMovieRequest'
import { DeleteMovieResponse } from './deleteMovieResponse'

export class DeleteMovieUseCase implements UseCase<DeleteMovieRequest, DeleteMovieResponse> {
  constructor(private readonly movieRepository: MovieRepository) {}

  async execute(request: DeleteMovieRequest): Promise<DeleteMovieResponse> {
    const movie = await this.movieRepository.findById(request.id)

    if (!movie) {
      throw new MovieNotFoundError()
    }

    movie.delete()

    await this.movieRepository.delete(movie)
  }
}
