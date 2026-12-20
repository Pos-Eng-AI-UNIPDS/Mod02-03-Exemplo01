import { View } from './View.js';
import { GENRES } from '../model/features.js';

export class UserView extends View {
  #userSelect = document.querySelector('#userSelect');
  #favoriteGenre = document.querySelector('#favoriteGenre');
  #preferredDecade = document.querySelector('#preferredDecade');
  #preferredDuration = document.querySelector('#preferredDuration');
  #likedMoviesList = document.querySelector('#likedMoviesList');
  #likedTemplate;
  #onUserSelect;
  #onProfileChange;
  #onMovieUnlike;
  ready;

  constructor() {
    super();
    this.ready = this.init();
  }
  async init() {
    this.#likedTemplate = await this.loadTemplate('./src/view/templates/liked-movie.html');
    this.#favoriteGenre.innerHTML = GENRES.map(g => `<option value="${g}">${g}</option>`).join('');
    this.#userSelect.addEventListener('change', () => this.#onUserSelect?.(Number(this.#userSelect.value)));
    [this.#favoriteGenre, this.#preferredDecade, this.#preferredDuration].forEach(select => {
      select.addEventListener('change', () => this.#onProfileChange?.({
        favoriteGenre: this.#favoriteGenre.value,
        preferredDecade: Number(this.#preferredDecade.value),
        preferredDuration: this.#preferredDuration.value
      }));
    });
    this.#likedMoviesList.addEventListener('click', event => {
      const button = event.target.closest('button[data-id]');
      if (button) this.#onMovieUnlike?.(Number(button.dataset.id));
    });
  }
  registerUserSelectCallback(callback) { this.#onUserSelect = callback; }
  registerProfileChangeCallback(callback) { this.#onProfileChange = callback; }
  registerMovieUnlikeCallback(callback) { this.#onMovieUnlike = callback; }
  renderUserOptions(users) {
    this.#userSelect.innerHTML = users.map(user => `<option value="${user.id}">${user.name}</option>`).join('');
  }
  selectUser(id) { this.#userSelect.value = String(id); }
  renderUserDetails(user) {
    this.#favoriteGenre.value = user.favoriteGenre;
    this.#preferredDecade.value = String(user.preferredDecade);
    this.#preferredDuration.value = user.preferredDuration;
  }
  renderLikedMovies(movies) {
    this.#likedMoviesList.innerHTML = movies.length ? movies.map(movie => this.replaceTemplate(this.#likedTemplate, movie)).join('')
      : '<p class="text-muted">Ainda não há filmes curtidos.</p>';
  }
  getSelectedUserId() { return Number(this.#userSelect.value); }
}
