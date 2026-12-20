import { events } from './constants.js';

// MANTIDO: comunicação desacoplada via eventos de documento (CustomEvent).
export default class Events {
  static listen(type, callback) { document.addEventListener(type, event => callback(event.detail)); }
  static emit(type, detail) { document.dispatchEvent(new CustomEvent(type, { detail })); }

  static onUserSelected(cb) { this.listen(events.userSelected, cb); }
  static dispatchUserSelected(data) { this.emit(events.userSelected, data); }
  static onUsersUpdated(cb) { this.listen(events.usersUpdated, cb); }
  static dispatchUsersUpdated(data) { this.emit(events.usersUpdated, data); }

  static onMovieLiked(cb) { this.listen(events.movieLiked, cb); }
  static dispatchMovieLiked(data) { this.emit(events.movieLiked, data); }
  static onMovieUnliked(cb) { this.listen(events.movieUnliked, cb); }
  static dispatchMovieUnliked(data) { this.emit(events.movieUnliked, data); }

  static onTrainModel(cb) { this.listen(events.modelTrain, cb); }
  static dispatchTrainModel(data) { this.emit(events.modelTrain, data); }
  static onTrainingComplete(cb) { this.listen(events.trainingComplete, cb); }
  static dispatchTrainingComplete(data) { this.emit(events.trainingComplete, data); }
  static onTrainingError(cb) { this.listen(events.trainingError, cb); }
  static dispatchTrainingError(data) { this.emit(events.trainingError, data); }
  static onProgressUpdate(cb) { this.listen(events.modelProgressUpdate, cb); }
  static dispatchProgressUpdate(data) { this.emit(events.modelProgressUpdate, data); }

  static onRecommend(cb) { this.listen(events.recommend, cb); }
  static dispatchRecommend(data) { this.emit(events.recommend, data); }
  static onRecommendationsReady(cb) { this.listen(events.recommendationsReady, cb); }
  static dispatchRecommendationsReady(data) { this.emit(events.recommendationsReady, data); }
  static onTFVisLogs(cb) { this.listen(events.tfVisLogs, cb); }
  static dispatchTFVisLogs(data) { this.emit(events.tfVisLogs, data); }
}
