export const events = {
  userSelected: 'user:selected', usersUpdated: 'users:updated',
  movieLiked: 'movie:liked', movieUnliked: 'movie:unliked',
  modelTrain: 'training:train', trainingComplete: 'training:complete',
  trainingError: 'training:error', modelProgressUpdate: 'model:progress-update',
  recommendationsReady: 'recommendations:ready', recommend: 'recommend',
  tfVisLogs: 'tfvis:logs'
};
export const workerEvents = {
  trainModel: 'train:model', trainingComplete: 'training:complete',
  trainingError: 'training:error', recommend: 'recommend',
  progressUpdate: 'progress:update', trainingLog: 'training:log'
};
