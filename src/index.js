import { UserController } from './controller/UserController.js';
import { MovieController } from './controller/MovieController.js';
import { ModelController } from './controller/ModelTrainingController.js';
import { TFVisorController } from './controller/TFVisorController.js';
import { WorkerController } from './controller/WorkerController.js';
import { TFVisorView } from './view/TFVisorView.js';
import { UserView } from './view/UserView.js';
import { MovieView } from './view/MovieView.js';
import { ModelView } from './view/ModelTrainingView.js';
import { UserService } from './service/UserService.js';
import { MovieService } from './service/MovieService.js';
import Events from './events/events.js';

async function main() {
  const userService = new UserService();
  const movieService = new MovieService();
  const userView = new UserView();
  const movieView = new MovieView();
  const modelView = new ModelView();
  const tfVisorView = new TFVisorView();

  // ALTERADO: aguardamos os templates carregarem antes de renderizar os cards.
  await Promise.all([userView.ready, movieView.ready]);
  const newUser = {
    id: 99,
    name: 'Usuário novo (sem histórico)',
    favoriteGenre: 'Ficção científica',
    preferredDecade: 2010,
    preferredDuration: 'longo',
    likedMovieIds: []
  };
  await userService.initialize(newUser);

  // MANTIDO: Service -> Controller -> View, CustomEvents e Web Worker.
  const worker = new Worker('./src/workers/modelTrainingWorker.js', { type: 'module' });
  WorkerController.init({ worker, events: Events });
  ModelController.init({ modelView, userService, movieService, events: Events });
  TFVisorController.init({ tfVisorView, events: Events });
  MovieController.init({ movieView, movieService, events: Events });
  const userController = UserController.init({ userView, userService, movieService, events: Events });
  await userController.renderUsers();
  // MANTIDO: treinamento automático inicial; ALTERADO: perfis/filmes como dados.
  Events.dispatchTrainModel(await userService.getUsers());
}

main().catch(error => {
  console.error(error);
  const target = document.querySelector('#appError');
  target.classList.remove('d-none');
  target.textContent = `Erro ao iniciar aplicação: ${error.message}`;
});
