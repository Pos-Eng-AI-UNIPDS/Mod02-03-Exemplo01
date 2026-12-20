export class MovieController {
  #movieView;
  #movieService;
  #events;
  #currentUser;
  constructor({ movieView, movieService, events }) {
    this.#movieView = movieView;
    this.#movieService = movieService;
    this.#events = events;
    this.#movieView.registerLikeMovieCallback(id => {
      if (this.#currentUser) this.#events.dispatchMovieLiked({ userId: this.#currentUser.id, movieId: id });
    });
    this.#events.onUserSelected(async user => {
      this.#currentUser = user;
      await this.showCatalog();
      this.#events.dispatchRecommend(user);
    });
    this.#events.onRecommendationsReady(({ user, recommendations }) => {
      if (this.#currentUser?.id === user.id) this.#movieView.render(recommendations, this.#currentUser, true);
    });
  }
  static init(deps) { return new MovieController(deps); }
  async showCatalog() {
    const movies = await this.#movieService.getMovies();
    this.#movieView.render(movies, this.#currentUser, false);
  }
}
