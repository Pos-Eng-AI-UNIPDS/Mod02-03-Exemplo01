export class ModelController {
  #modelView;
  #userService;
  #movieService;
  #events;
  #currentUser;
  #trained = false;
  constructor({ modelView, userService, movieService, events }) {
    this.#modelView = modelView;
    this.#userService = userService;
    this.#movieService = movieService;
    this.#events = events;
    modelView.registerTrainModelCallback(this.handleTrainModel.bind(this));
    modelView.registerRunRecommendationCallback(() => this.#events.dispatchRecommend(this.#currentUser));
    events.onUserSelected(user => {
      this.#currentUser = user;
      if (this.#trained) modelView.enableRecommendButton();
    });
    events.onTrainModel(() => {
      this.#trained = false;
      modelView.startTraining();
    });
    events.onProgressUpdate(progress => modelView.updateTrainingProgress(progress));
    events.onTrainingComplete(stats => {
      this.#trained = true;
      modelView.trainingComplete(stats);
      if (this.#currentUser) {
        modelView.enableRecommendButton();
        events.dispatchRecommend(this.#currentUser);
      }
    });
    events.onTrainingError(({ message }) => modelView.trainingError(message));
    events.onUsersUpdated(async ({ users }) => {
      const movies = await this.#movieService.getMovies();
      modelView.renderAllUsersLikes(users, movies);
    });
  }
  static init(deps) { return new ModelController(deps); }
  async handleTrainModel() {
    const users = await this.#userService.getUsers();
    this.#events.dispatchTrainModel(users);
  }
}
