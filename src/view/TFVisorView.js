import { View } from './View.js';

// MANTIDO: acompanhamento de loss e accuracy com TensorFlow.js Vis.
export class TFVisorView extends View {
  #accPoints = [];
  #lossPoints = [];
  resetDashboard() {
    this.#accPoints = [];
    this.#lossPoints = [];
  }
  handleTrainingLog({ epoch, loss, accuracy }) {
    if (!globalThis.tfvis) return; // Vis é opcional; o treino continua se o CDN falhar.
    this.#accPoints.push({ x: epoch + 1, y: accuracy * 100 });
    this.#lossPoints.push({ x: epoch + 1, y: loss });
    const visor = tfvis.visor();
    if (!visor.isOpen()) visor.open();
    tfvis.render.linechart({ name: 'Acurácia', tab: 'Treinamento' },
      { values: this.#accPoints, series: ['Acurácia'] },
      { xLabel: 'Época', yLabel: 'Acurácia (%)', height: 280 });
    tfvis.render.linechart({ name: 'Perda (loss)', tab: 'Treinamento' },
      { values: this.#lossPoints, series: ['Perda'] },
      { xLabel: 'Época', yLabel: 'Binary crossentropy', height: 280 });
  }
}
