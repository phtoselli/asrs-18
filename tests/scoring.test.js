import { test } from 'node:test';
import assert from 'node:assert/strict';

import { QUESTIONS, SCALE, TEXTS } from '../public/js/asrs.js';
import { isComplete, isShaded, score } from '../public/js/scoring.js';

const NUNCA = 0;
const QUASE_NUNCA = 1;
const DE_VEZ_EM_QUANDO = 2;
const QUASE_SEMPRE = 3;
const SEMPRE = 4;

const all = (value) => new Array(18).fill(value);

test('todas "Nunca": Parte A 0/6 e Parte B 0/12', () => {
  const result = score(all(NUNCA));
  assert.equal(result.partA.shaded, 0);
  assert.equal(result.partA.total, 6);
  assert.equal(result.partB.shaded, 0);
  assert.equal(result.partB.total, 12);
  assert.equal(result.partAAtOrAboveThreshold, false);
  assert.deepEqual(result.partB.shadedIds, []);
});

test('todas "Sempre": Parte A 6/6 e Parte B 12/12', () => {
  const result = score(all(SEMPRE));
  assert.equal(result.partA.shaded, 6);
  assert.equal(result.partB.shaded, 12);
  assert.equal(result.partAAtOrAboveThreshold, true);
  assert.deepEqual(result.partB.shadedIds, [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]);
});

test('fronteira da Parte A: exatamente 4 sombreadas atinge o ponto de corte', () => {
  // Itens 1-3 sombreiam com "De vez em quando"; 4-6 só com "Quase sempre".
  const answers = all(NUNCA);
  answers[0] = DE_VEZ_EM_QUANDO; // 1: sombreada
  answers[1] = DE_VEZ_EM_QUANDO; // 2: sombreada
  answers[2] = DE_VEZ_EM_QUANDO; // 3: sombreada
  answers[3] = QUASE_SEMPRE; //     4: sombreada
  answers[4] = DE_VEZ_EM_QUANDO; // 5: NÃO sombreada (corte em "Quase sempre")
  answers[5] = QUASE_NUNCA; //      6: NÃO sombreada
  const result = score(answers);
  assert.equal(result.partA.shaded, 4);
  assert.deepEqual(result.partA.shadedIds, [1, 2, 3, 4]);
  assert.equal(result.partAAtOrAboveThreshold, true);
});

test('fronteira da Parte A: 3 sombreadas fica abaixo do ponto de corte', () => {
  const answers = all(NUNCA);
  answers[0] = DE_VEZ_EM_QUANDO;
  answers[1] = DE_VEZ_EM_QUANDO;
  answers[3] = QUASE_SEMPRE;
  answers[4] = DE_VEZ_EM_QUANDO; // não sombreada
  const result = score(answers);
  assert.equal(result.partA.shaded, 3);
  assert.equal(result.partAAtOrAboveThreshold, false);
});

test('todas "De vez em quando": só os itens com corte em "De vez em quando" sombreiam', () => {
  const result = score(all(DE_VEZ_EM_QUANDO));
  assert.deepEqual(result.partA.shadedIds, [1, 2, 3]);
  assert.deepEqual(result.partB.shadedIds, [9, 12, 16, 18]);
});

test('pontos de corte conferem com as áreas sombreadas do documento oficial', () => {
  const deVezEmQuando = [1, 2, 3, 9, 12, 16, 18];
  const quaseSempre = [4, 5, 6, 7, 8, 10, 11, 13, 14, 15, 17];
  for (const question of QUESTIONS) {
    const expected = deVezEmQuando.includes(question.id) ? DE_VEZ_EM_QUANDO : QUASE_SEMPRE;
    assert.equal(question.cutoff, expected, `item ${question.id}`);
    assert.equal(isShaded(question, expected - 1), false, `item ${question.id} abaixo do corte`);
    assert.equal(isShaded(question, expected), true, `item ${question.id} no corte`);
  }
});

test('estrutura do instrumento: 18 itens, 6 na Parte A e 12 na Parte B, ordem oficial', () => {
  assert.equal(QUESTIONS.length, 18);
  assert.deepEqual(QUESTIONS.map((q) => q.id), Array.from({ length: 18 }, (_, i) => i + 1));
  assert.equal(QUESTIONS.filter((q) => q.part === 'A').length, 6);
  assert.equal(QUESTIONS.filter((q) => q.part === 'B').length, 12);
  assert.match(QUESTIONS[11].text, /levanta da cadeira/);
  assert.match(QUESTIONS[12].text, /inquieto/);
  assert.deepEqual(SCALE.map((o) => o.label), ['Nunca', 'Quase nunca', 'De vez em quando', 'Quase sempre', 'Sempre']);
  assert.ok(TEXTS.partAPositive.startsWith('Se quatro ou mais marcações'));
});

test('respostas incompletas ou inválidas são rejeitadas', () => {
  const incomplete = all(NUNCA);
  incomplete[17] = null;
  assert.equal(isComplete(incomplete), false);
  assert.throws(() => score(incomplete), TypeError);
  assert.throws(() => score(all(5)), TypeError);
  assert.throws(() => score(all('1')), TypeError);
  assert.throws(() => score(all(NUNCA).slice(1)), TypeError);
  assert.throws(() => score(undefined), TypeError);
});
