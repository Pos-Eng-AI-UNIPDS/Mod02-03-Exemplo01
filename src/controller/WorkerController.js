import { workerEvents } from '../events/constants.js';

export class WorkerController {
  #worker;
  #events;
  #trained = false;
  constructor({ worker, events }) {
    this.#worker = worker;
    this.#events = events;
    this.setupCallbacks();
  }
  static init(deps) { return new WorkerController(deps); }
  setupCallbacks() {
    this.#events.onTrainModel(users => {
      this.#trained = false;
      this.#worker.postMessage({ action: workerEvents.trainModel, users });
    });
    this.#events.onRecommend(user => {
      if (this.#trained && user) this.#worker.postMessage({ action: workerEvents.recommend, user });
    });
    this.#worker.addEventListener('message', ({ data }) => {
      switch (data.type) {
        case workerEvents.progressUpdate: this.#events.dispatchProgressUpdate(data.progress); break;
        case workerEvents.trainingLog: this.#events.dispatchTFVisLogs(data); break;
        case workerEvents.trainingComplete:
          this.#trained = true;
          this.#events.dispatchTrainingComplete(data.stats);
          break;
        case workerEvents.trainingError:
          this.#trained = false;
          this.#events.dispatchTrainingError({ message: data.message });
          break;
        case workerEvents.recommend:
          this.#events.dispatchRecommendationsReady(data);
          break;
      }
    });
    this.#worker.addEventListener('error', event => {
      this.#trained = false;
      this.#events.dispatchTrainingError({ message: event.message || 'Falha ao carregar o Worker.' });
    });
  }
}
