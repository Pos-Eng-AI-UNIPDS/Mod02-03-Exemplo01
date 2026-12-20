import { View } from './View.js';

export class MovieView extends View {
  #movieList = document.querySelector('#movieList');
  #movieSectionTitle = document.querySelector('#movieSectionTitle');
  #recommendationInfo = document.querySelector('#recommendationInfo');
  #movieTemplate;
  #onLikeMovie;
  ready;
  constructor() {
    super();
    this.ready = this.init();
  }
  async init() {
    this.#movieTemplate = await this.loadTemplate('./src/view/templates/movie-card.html');
    this.#movieList.addEventListener('click', event => {
      const button = event.target.closest('.like-movie-btn');
      if (button && !button.disabled) this.#onLikeMovie?.(Number(button.dataset.id));
    });
  }
  registerLikeMovieCallback(callback) { this.#onLikeMovie = callback; }
  render(movies, user, isRecommendation = false) {
    const likedIds = new Set(user?.likedMovieIds ?? []);
    this.#movieSectionTitle.textContent = isRecommendation ? 'Filmes recomendados' : 'Catálogo de filmes';
    this.#recommendationInfo.textContent = isRecommendation
      ? `Ranking da rede neural para ${user.name} (sem filmes já curtidos).`
      : 'Após o treinamento, os filmes aparecerão em ordem de recomendação.';
    this.#movieList.innerHTML = movies.length ? movies.map(movie => {
      const liked = likedIds.has(movie.id);
      const scoreText = typeof movie.score === 'number'
        ? `Pontuação do modelo: ${(movie.score * 100).toFixed(1)} / 100`
        : 'Aguardando recomendação';
      return this.replaceTemplate(this.#movieTemplate, {
        ...movie,
        genres: movie.genres.join(' / '),
        scoreText,
        buttonClass: liked ? 'btn-outline-secondary' : 'btn-outline-primary',
        buttonText: liked ? 'Já curtiu' : 'Curtir filme',
        disabled: liked || !user ? 'disabled' : ''
      });
    }).join('') : '<p class="text-muted">Nenhum filme disponível para recomendar.</p>';
  }
}
