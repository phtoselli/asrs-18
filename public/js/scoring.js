// Lógica de pontuação do ASRS-18. Funções puras, sem DOM: testáveis em Node.
import { QUESTIONS, SCALE, PART_A_THRESHOLD } from './asrs.js';

const VALID_VALUES = new Set(SCALE.map((option) => option.value));

/** true se a resposta atinge o ponto de corte do item (área sombreada). */
export function isShaded(question, value) {
  return value >= question.cutoff;
}

/** true quando todas as 18 perguntas têm uma resposta válida. */
export function isComplete(answers) {
  return (
    Array.isArray(answers) &&
    answers.length === QUESTIONS.length &&
    answers.every((value) => VALID_VALUES.has(value))
  );
}

/**
 * Pontua as respostas.
 * @param {number[]} answers 18 valores (0 a 4), na ordem das perguntas.
 */
export function score(answers) {
  if (!isComplete(answers)) {
    throw new TypeError('São necessárias 18 respostas, cada uma entre 0 e 4.');
  }

  const items = QUESTIONS.map((question, index) => {
    const value = answers[index];
    return Object.freeze({
      id: question.id,
      part: question.part,
      value,
      label: SCALE[value].label,
      shaded: isShaded(question, value),
    });
  });

  const summarize = (part) => {
    const partItems = items.filter((item) => item.part === part);
    const shadedIds = partItems.filter((item) => item.shaded).map((item) => item.id);
    return Object.freeze({ total: partItems.length, shaded: shadedIds.length, shadedIds: Object.freeze(shadedIds) });
  };

  const partA = summarize('A');
  return Object.freeze({
    items: Object.freeze(items),
    partA,
    partB: summarize('B'),
    partAAtOrAboveThreshold: partA.shaded >= PART_A_THRESHOLD,
  });
}
