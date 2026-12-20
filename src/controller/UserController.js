export class UserController {
  #userService;
  #movieService;
  #userView;
  #events;
  #currentUser;
  constructor({ userView, userService, movieService, events }) {
    this.#userView = userView;
    this.#userService = userService;
    this.#movieService = movieService;
    this.#events = events;
    this.#userView.registerUserSelectCallback(this.handleUserSelect.bind(this));
    this.#userView.registerProfileChangeCallback(this.handleProfileChange.bind(this));
    this.#userView.registerMovieUnlikeCallback(this.handleMovieUnlike.bind(this));
    this.#events.onMovieLiked(this.handleMovieLike.bind(this));
  }
  static init(deps) { return new UserController(deps); }
  async renderUsers() {
    const users = await this.#userService.getUsers();
    this.#userView.renderUserOptions(users);
    this.#userView.selectUser(99);
    this.#events.dispatchUsersUpdated({ users });
    await this.handleUserSelect(99);
  }
  async handleUserSelect(userId) {
    const user = await this.#userService.getUserById(userId);
    if (!user) return;
    this.#currentUser = user;
    this.#userView.renderUserDetails(user);
    await this.displayLikedMovies(user);
    this.#events.dispatchUserSelected(user);
  }
  async handleProfileChange(preferences) {
    if (!this.#currentUser) return;
    const user = await this.#userService.updateUser({ ...this.#currentUser, ...preferences });
    this.#currentUser = user;
    this.#events.dispatchUserSelected(user);
    this.#events.dispatchUsersUpdated({ users: await this.#userService.getUsers() });
  }
  async handleMovieLike({ userId, movieId }) {
    const user = await this.#userService.getUserById(userId);
    if (!user || user.likedMovieIds.includes(movieId)) return;
    user.likedMovieIds.push(movieId);
    await this.#persistInteraction(user);
  }
  async handleMovieUnlike(movieId) {
    if (!this.#currentUser) return;
    const user = await this.#userService.getUserById(this.#currentUser.id);
    user.likedMovieIds = user.likedMovieIds.filter(id => id !== movieId);
    await this.#persistInteraction(user);
  }
  async #persistInteraction(user) {
    const updated = await this.#userService.updateUser(user);
    this.#currentUser = updated;
    await this.displayLikedMovies(updated);
    this.#events.dispatchUsersUpdated({ users: await this.#userService.getUsers() });
    this.#events.dispatchUserSelected(updated); // Retira filmes curtidos das recomendações.
  }
  async displayLikedMovies(user) {
    const movies = await this.#movieService.getMoviesByIds(user.likedMovieIds);
    this.#userView.renderLikedMovies(movies);
  }
}
