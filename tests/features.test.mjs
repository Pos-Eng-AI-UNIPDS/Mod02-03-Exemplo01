import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  GENRES, normalize, durationGroup, makeContext, encodeMovie,
  encodeUser, makePairFeatures, createTrainingExamples
} from '../src/model/features.js';

const movies = JSON.parse(readFileSync(new URL('../data/movies.json', import.meta.url)));
const users = JSON.parse(readFileSync(new URL('../data/users.json', import.meta.url)));
const context = makeContext(movies);
const newUser = { id: 99, favoriteGenre: 'Ficção científica', preferredDecade: 2010, preferredDuration: 'longo', likedMovieIds: [] };

test('catálogo e perfis possuem referências válidas', () => {
  assert.equal(movies.length, 30);
  assert.ok(users.length >= 20);
  assert.equal(new Set(movies.map(movie => movie.id)).size, movies.length);
  for (const movie of movies) {
    assert.ok(movie.genres.every(genre => GENRES.includes(genre)));
    assert.ok(movie.year >= 1990 && movie.duration > 0);
  }
  for (const user of users) {
    assert.ok(GENRES.includes(user.favoriteGenre));
    assert.ok([1990, 2000, 2010, 2020].includes(user.preferredDecade));
    assert.ok(['curto', 'medio', 'longo'].includes(user.preferredDuration));
    assert.ok(user.likedMovieIds.every(id => movies.some(movie => movie.id === id)));
  }
});

test('normalização e duração mantêm intervalos consistentes', () => {
  assert.equal(normalize(10, 0, 20), 0.5);
  assert.equal(normalize(-5, 0, 20), 0);
  assert.equal(normalize(25, 0, 20), 1);
  assert.equal(durationGroup(100), 'curto');
  assert.equal(durationGroup(101), 'medio');
  assert.equal(durationGroup(141), 'longo');
});

test('vetores de usuários novos têm dimensão idêntica à dos usuários treinados', () => {
  assert.equal(encodeUser(newUser, context).length, context.dimension);
  assert.equal(encodeMovie(movies[0], context).length, context.dimension);
  assert.equal(makePairFeatures(newUser, movies[0], context).length, context.dimension * 2 + 3);
});

test('compatibilidade explícita identifica gênero, década e duração', () => {
  const movie = movies.find(movie => movie.name === 'Interestelar');
  assert.deepEqual(makePairFeatures(newUser, movie, context).slice(-3), [1, 1, 1]);
});

test('treinamento rotula curtidos como 1 e amostra negativos 0', () => {
  const data = createTrainingExamples([...users, newUser], movies, context);
  const positives = data.labels.filter(label => label === 1).length;
  const negatives = data.labels.filter(label => label === 0).length;
  assert.equal(data.trainingUsers, users.length); // usuário novo não participa, pois não tem curtidas
  assert.equal(positives, users.reduce((total, user) => total + user.likedMovieIds.length, 0));
  assert.equal(negatives, positives * 2);
  assert.ok(data.inputs.every(row => row.length === data.inputDimension));
});
