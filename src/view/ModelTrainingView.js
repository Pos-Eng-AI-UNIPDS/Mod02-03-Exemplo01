import { View } from './View.js';

export class ModelView extends View {
  #trainModelBtn = document.querySelector('#trainModelBtn');
  #runRecommendationBtn = document.querySelector('#runRecommendationBtn');
  #trainingStatus = document.querySelector('#trainingStatus');
  #trainingProgress = document.querySelector('#trainingProgress');
  #allUsersLikesList = document.querySelector('#allUsersLikesList');
  #onTrainModel;
  #onRunRecommendation;
  constructor() {
    super();
    this.#trainModelBtn.addEventListener('click', () => this.#onTrainModel?.());
    this.#runRecommendationBtn.addEventListener('click', () => this.#onRunRecommendation?.());
  }
  registerTrainModelCallback(cb) { this.#onTrainModel = cb; }
  registerRunRecommendationCallback(cb) { this.#onRunRecommendation = cb; }
  enableRecommendButton() { this.#runRecommendationBtn.disabled = false; }
  startTraining() {
    this.#trainModelBtn.disabled = true;
    this.#runRecommendationBtn.disabled = true;
    this.#trainModelBtn.textContent = 'Treinando...';
    this.#trainingStatus.textContent = 'Preparando dados para o treinamento...';
    this.#trainingStatus.className = 'alert alert-info py-2';
    this.#trainingProgress.style.width = '0%';
  }
  updateTrainingProgress({ progress, epoch, loss, accuracy }) {
    const percent = Math.max(0, Math.min(100, Number(progress) || 0));
    this.#trainingProgress.style.width = `${percent}%`;
    this.#trainingStatus.textContent = epoch === undefined
      ? `Treinando... ${percent.toFixed(0)}%`
      : `Época ${epoch}/70 · Erro: ${loss.toFixed(4)} · Acurácia de treino: ${(accuracy * 100).toFixed(1)}%`;
  }
  trainingComplete({ trainingUsers, examples }) {
    this.#trainModelBtn.disabled = false;
    this.#trainModelBtn.textContent = 'Treinar novamente';
    this.#trainingProgress.style.width = '100%';
    this.#trainingStatus.className = 'alert alert-success py-2';
    this.#trainingStatus.textContent = `Modelo treinado: ${trainingUsers} usuários, ${examples} exemplos supervisionados. Agora é possível recomendar.`;
  }
  trainingError(message) {
    this.#trainModelBtn.disabled = false;
    this.#trainModelBtn.textContent = 'Tentar treinar novamente';
    this.#trainingStatus.className = 'alert alert-danger py-2';
    this.#trainingStatus.textContent = `Erro no treinamento: ${message}`;
  }
  renderAllUsersLikes(users, movies) {
    const byId = new Map(movies.map(movie => [movie.id, movie.name]));
    this.#allUsersLikesList.innerHTML = users.filter(user => user.id !== 99).map(user => `
      <div class="training-user">
        <strong>${user.name}</strong> · ${user.favoriteGenre} / ${user.preferredDecade} / ${user.preferredDuration}
        <div class="text-muted small">${user.likedMovieIds.map(id => byId.get(id) ?? id).join(', ') || 'Nenhum filme'}</div>
      </div>
    `).join('');
  }
}
