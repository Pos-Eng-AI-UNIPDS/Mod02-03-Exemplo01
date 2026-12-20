/**
 * Engenharia de atributos: código JS puro, compartilhado pelo Web Worker e testes Node.
 * ALTERADO: preço/cor/idade foram substituídos por gênero/ano/duração de filmes.
 * MANTIDO: normalização, one-hot, ponderação e concatenação usuário + item.
 */
export const GENRES = [
  'Ação', 'Animação', 'Aventura', 'Comédia', 'Drama',
  'Fantasia', 'Ficção científica', 'Romance', 'Suspense', 'Terror'
];

export const WEIGHTS = Object.freeze({ genre: 0.5, year: 0.3, duration: 0.2 });
export const DURATION_PREFERENCE_MINUTES = Object.freeze({ curto: 90, medio: 120, longo: 165 });

export function normalize(value, min, max) {
  return Math.min(1, Math.max(0, (Number(value) - min) / ((max - min) || 1)));
}

export function durationGroup(minutes) {
  return minutes <= 100 ? 'curto' : minutes <= 140 ? 'medio' : 'longo';
}

export function makeContext(movies) {
  if (!Array.isArray(movies) || movies.length === 0) throw new Error('Catálogo de filmes vazio.');
  const years = movies.map(movie => movie.year);
  const minutes = movies.map(movie => movie.duration);
  const genres = [...new Set(movies.flatMap(movie => movie.genres))].sort();
  const minYear = Math.min(...years), maxYear = Math.max(...years);
  const minDuration = Math.min(...minutes), maxDuration = Math.max(...minutes);
  return { genres, minYear, maxYear, minDuration, maxDuration, dimension: genres.length + 2 };
}

function oneHotGenre(genre, context) {
  return context.genres.map(value => Number(value === genre) * WEIGHTS.genre);
}

export function encodeUser(user, context) {
  return [
    ...oneHotGenre(user.favoriteGenre, context),
    normalize(Number(user.preferredDecade) + 5, context.minYear, context.maxYear) * WEIGHTS.year,
    normalize(DURATION_PREFERENCE_MINUTES[user.preferredDuration] ?? 120,
      context.minDuration, context.maxDuration) * WEIGHTS.duration
  ];
}

export function encodeMovie(movie, context) {
  return [
    ...context.genres.map(genre => Number(movie.genres.includes(genre)) * WEIGHTS.genre),
    normalize(movie.year, context.minYear, context.maxYear) * WEIGHTS.year,
    normalize(movie.duration, context.minDuration, context.maxDuration) * WEIGHTS.duration
  ];
}

export function makePairFeatures(user, movie, context) {
  // MANTIDO: o modelo recebe um par (usuário, item).
  // ALTERADO: acrescentamos 3 sinais de compatibilidade para dados pequenos.
  const genreMatch = Number(movie.genres.includes(user.favoriteGenre));
  const decadeMatch = Number(Math.floor(movie.year / 10) * 10 === Number(user.preferredDecade));
  const runtimeMatch = Number(durationGroup(movie.duration) === user.preferredDuration);
  return [
    ...encodeUser(user, context),
    ...encodeMovie(movie, context),
    genreMatch, decadeMatch, runtimeMatch
  ];
}

export function createTrainingExamples(users, movies, context) {
  const inputs = [], labels = [];
  let trainingUsers = 0;
  for (const user of users) {
    const likedIds = new Set(user.likedMovieIds || []);
    if (!likedIds.size) continue; // Um usuário novo sem interações não dá rótulos de treino.
    const positives = movies.filter(movie => likedIds.has(movie.id));
    if (!positives.length) continue;
    trainingUsers++;
    for (const movie of positives) {
      inputs.push(makePairFeatures(user, movie, context));
      labels.push(1);
    }
    // Demonstração: itens não curtidos são amostrados como negativos SINTÉTICOS.
    // Não são avaliações ruins reais. Para produção, usar feedback explícito.
    const negatives = movies.filter(movie => !likedIds.has(movie.id))
      .sort((a, b) => {
        const score = movie => Number(movie.genres.includes(user.favoriteGenre)) * 4
          + Number(Math.floor(movie.year / 10) * 10 === Number(user.preferredDecade)) * 2
          + Number(durationGroup(movie.duration) === user.preferredDuration);
        return score(a) - score(b) || a.id - b.id;
      }).slice(0, positives.length * 2);
    for (const movie of negatives) {
      inputs.push(makePairFeatures(user, movie, context));
      labels.push(0);
    }
  }
  if (!inputs.length) throw new Error('Não há filmes curtidos para treinar.');
  return { inputs, labels, inputDimension: context.dimension * 2 + 3, trainingUsers };
}
