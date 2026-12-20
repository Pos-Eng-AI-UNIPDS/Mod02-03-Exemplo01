// MANTIDO: TensorFlow.js roda em Web Worker para não bloquear a interface.
// O arquivo UMD disponibiliza tf em self.tf, como no projeto original.
import 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js';
import { workerEvents } from '../events/constants.js';
import { makeContext, makePairFeatures, createTrainingExamples } from '../model/features.js';

const tf = self.tf;
const EPOCHS = 70;
let model = null;
let context = null;
let catalog = [];
let trainingInProgress = false;

function configureNeuralNet(inputDimension) {
  // MANTIDO: mesma sequência de camadas do exemplo de e-commerce: 128/64/32/1.
  const network = tf.sequential();
  network.add(tf.layers.dense({ inputShape: [inputDimension], units: 128, activation: 'relu' }));
  network.add(tf.layers.dense({ units: 64, activation: 'relu' }));
  network.add(tf.layers.dense({ units: 32, activation: 'relu' }));
  network.add(tf.layers.dense({ units: 1, activation: 'sigmoid' }));
  network.compile({
    optimizer: tf.train.adam(0.002),
    loss: 'binaryCrossentropy',
    metrics: ['accuracy']
  });
  return network;
}

async function trainModel({ users }) {
  if (trainingInProgress) return;
  trainingInProgress = true;
  let xs, ys, nextModel;
  try {
    if (!tf) throw new Error('TensorFlow.js não carregou. Verifique a conexão com a internet.');
    postMessage({ type: workerEvents.progressUpdate, progress: { progress: 1 } });
    const response = await fetch('/data/movies.json');
    if (!response.ok) throw new Error('Falha ao carregar data/movies.json');
    const movies = await response.json();
    const nextContext = makeContext(movies);
    const data = createTrainingExamples(users, movies, nextContext);

    // MANTIDO: pares [atributos do usuário | atributos do filme] -> rótulo 0 ou 1.
    xs = tf.tensor2d(data.inputs, [data.inputs.length, data.inputDimension]);
    ys = tf.tensor2d(data.labels, [data.labels.length, 1]);
    nextModel = configureNeuralNet(data.inputDimension);
    await nextModel.fit(xs, ys, {
      epochs: EPOCHS,
      batchSize: 16,
      shuffle: true,
      callbacks: {
        onEpochEnd(epoch, logs) {
          const accuracy = logs.acc ?? logs.accuracy ?? 0;
          postMessage({ type: workerEvents.trainingLog, epoch, loss: logs.loss, accuracy });
          postMessage({
            type: workerEvents.progressUpdate,
            progress: { progress: Math.round(((epoch + 1) / EPOCHS) * 100),
              epoch: epoch + 1, loss: logs.loss, accuracy }
          });
        }
      }
    });

    model?.dispose();
    model = nextModel;
    nextModel = null;
    context = nextContext;
    catalog = movies;
    postMessage({
      type: workerEvents.trainingComplete,
      stats: { trainingUsers: data.trainingUsers, examples: data.inputs.length, movies: movies.length }
    });
  } catch (error) {
    postMessage({ type: workerEvents.trainingError, message: error.message });
  } finally {
    xs?.dispose();
    ys?.dispose();
    nextModel?.dispose();
    trainingInProgress = false;
  }
}

function recommend({ user }) {
  if (!model || !context || trainingInProgress) return;
  let inputTensor, predictedTensor;
  try {
    // ALTERADO: perfis explícitos permitem prever para usuários sem filmes curtidos.
    const inputs = catalog.map(movie => makePairFeatures(user, movie, context));
    inputTensor = tf.tensor2d(inputs);
    predictedTensor = model.predict(inputTensor);
    const scores = Array.from(predictedTensor.dataSync());
    const likedIds = new Set(user.likedMovieIds || []);
    const recommendations = catalog.map((movie, index) => ({ ...movie, score: scores[index] }))
      .filter(movie => !likedIds.has(movie.id))
      .sort((a, b) => b.score - a.score)
      .slice(0, 12);
    postMessage({ type: workerEvents.recommend, user, recommendations });
  } catch (error) {
    postMessage({ type: workerEvents.trainingError, message: error.message });
  } finally {
    inputTensor?.dispose();
    predictedTensor?.dispose();
  }
}

const handlers = {
  [workerEvents.trainModel]: trainModel,
  [workerEvents.recommend]: recommend
};
self.onmessage = event => {
  const { action, ...data } = event.data;
  if (handlers[action]) Promise.resolve(handlers[action](data)).catch(error => {
    postMessage({ type: workerEvents.trainingError, message: error.message });
  });
};
