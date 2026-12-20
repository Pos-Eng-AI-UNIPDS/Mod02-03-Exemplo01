// ALTERADO: ProductService -> MovieService, products.json -> movies.json.
export class MovieService {
  async getMovies() {
    const response = await fetch('./data/movies.json');
    if (!response.ok) throw new Error('Não foi possível carregar os filmes.');
    return response.json();
  }
  async getMovieById(id) {
    const movies = await this.getMovies();
    return movies.find(movie => movie.id === Number(id));
  }
  async getMoviesByIds(ids) {
    const movies = await this.getMovies();
    return movies.filter(movie => ids.includes(movie.id));
  }
}
