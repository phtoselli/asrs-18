// Interface do questionário. Todo o estado vive apenas na memória desta aba:
// nada é enviado, salvo em cookies, localStorage, URL ou qualquer outro lugar.
// O DOM é montado só com createElement/textContent (sem innerHTML).
import { QUESTIONS, SCALE, TEXTS } from './asrs.js';
import { isComplete, score } from './scoring.js';

// Texto do app (não é interpretação do instrumento): usado quando a Parte A
// fica abaixo do ponto de corte, sem afirmar nada além disso.
const PART_A_BELOW_TEXT = 'O resultado ficou abaixo do ponto de corte da Parte A.';

const $ = (id) => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Elemento #${id} não encontrado`);
  return element;
};

const el = (tag, { className, text, attrs } = {}, children = []) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = String(text);
  if (attrs) for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, String(value));
  node.append(...children);
  return node;
};

const screens = {
  inicio: $('tela-inicio'),
  questionario: $('tela-questionario'),
  resultado: $('tela-resultado'),
};

const ui = {
  parte: $('pergunta-parte'),
  contador: $('pergunta-contador'),
  progresso: $('progresso'),
  texto: $('pergunta-texto'),
  opcoes: $('opcoes'),
  form: $('form-pergunta'),
  aviso: $('aviso-pendente'),
  voltar: $('btn-voltar'),
  proxima: $('btn-proxima'),
};

const state = {
  answers: new Array(QUESTIONS.length).fill(null),
  index: 0,
};

function showScreen(name, focusTarget) {
  for (const [key, section] of Object.entries(screens)) section.hidden = key !== name;
  window.scrollTo(0, 0);
  if (focusTarget) focusTarget.focus({ preventScroll: true });
}

// ---------- Questionário ----------

function renderQuestion({ focus = true } = {}) {
  const question = QUESTIONS[state.index];
  const total = QUESTIONS.length;
  const position = state.index + 1;
  const isLast = state.index === total - 1;

  ui.parte.textContent = `Parte ${question.part}`;
  ui.contador.textContent = `Pergunta ${position} de ${total}`;
  ui.progresso.value = position;
  ui.progresso.textContent = `${position} de ${total}`;
  ui.texto.textContent = question.text;

  const radios = SCALE.map((option) => {
    const input = el('input', {
      attrs: { type: 'radio', name: 'resposta', value: option.value, id: `opcao-${option.value}` },
    });
    input.checked = state.answers[state.index] === option.value;
    return el('label', { className: 'option', attrs: { for: input.id } }, [input, el('span', { text: option.label })]);
  });
  ui.opcoes.replaceChildren(...radios);

  ui.proxima.textContent = isLast ? 'Analisar' : 'Próxima';
  updateNav();
  if (focus) ui.texto.focus({ preventScroll: true });
}

function updateNav() {
  const isLast = state.index === QUESTIONS.length - 1;
  const answered = state.answers[state.index] !== null;
  ui.proxima.disabled = isLast ? !isComplete(state.answers) : !answered;

  if (isLast && answered && !isComplete(state.answers)) {
    const missing = state.answers.flatMap((value, i) => (value === null ? [i + 1] : []));
    ui.aviso.textContent = `Responda todas as perguntas para analisar. Faltam: ${missing.join(', ')}.`;
    ui.aviso.hidden = false;
  } else if (!answered) {
    ui.aviso.textContent = 'Selecione uma resposta para continuar.';
    ui.aviso.hidden = false;
  } else {
    ui.aviso.hidden = true;
  }
}

// Avanço automático: ao escolher uma resposta com clique/toque (ou Espaço),
// vai para a próxima pergunta após uma pausa curta, para a seleção ficar visível.
// As setas do teclado só mudam a seleção (não avançam), para quem navega
// pelo teclado poder percorrer as opções; Enter confirma. Na última pergunta
// não avança sozinho: "Analisar" continua sendo um clique explícito.
const AUTO_ADVANCE_MS = 250;
let advanceTimer = null;
let explicitChoice = false;

function cancelAutoAdvance() {
  clearTimeout(advanceTimer);
  advanceTimer = null;
}

function goNext() {
  cancelAutoAdvance();
  if (state.answers[state.index] === null) return;
  if (state.index < QUESTIONS.length - 1) {
    state.index += 1;
    renderQuestion();
  } else if (isComplete(state.answers)) {
    renderResult();
  }
}

ui.opcoes.addEventListener('pointerdown', () => {
  explicitChoice = true;
});

ui.opcoes.addEventListener('keydown', (event) => {
  explicitChoice = event.key === ' ';
});

ui.opcoes.addEventListener('change', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement) || target.name !== 'resposta') return;
  const value = Number(target.value);
  if (!SCALE.some((option) => option.value === value)) return;
  state.answers[state.index] = value;
  updateNav();
});

// "click" também dispara ao clicar na resposta já marcada (ao revisar uma pergunta).
ui.opcoes.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement) || target.name !== 'resposta') return;
  const isExplicit = explicitChoice;
  explicitChoice = false;
  if (!isExplicit || state.index === QUESTIONS.length - 1) return;
  cancelAutoAdvance();
  advanceTimer = setTimeout(goNext, AUTO_ADVANCE_MS);
});

ui.form.addEventListener('submit', (event) => {
  event.preventDefault();
  goNext();
});

ui.voltar.addEventListener('click', () => {
  cancelAutoAdvance();
  if (state.index === 0) {
    showScreen('inicio', $('titulo-inicio'));
    return;
  }
  state.index -= 1;
  renderQuestion();
});

// ---------- Resultado ----------

function renderResult() {
  const result = score(state.answers);

  $('data-resultado').textContent = new Intl.DateTimeFormat('pt-BR').format(new Date());

  // Parte A
  $('parte-a-total').textContent = String(result.partA.shaded);
  $('parte-a-meter').replaceChildren(
    ...Array.from({ length: result.partA.total }, (_, i) =>
      el('span', { className: i < result.partA.shaded ? 'meter__seg is-on' : 'meter__seg' }),
    ),
  );
  $('parte-a-texto').textContent = result.partAAtOrAboveThreshold ? TEXTS.partAPositive : PART_A_BELOW_TEXT;

  // Parte B
  $('parte-b-total').textContent = String(result.partB.shaded);
  $('parte-b-lista').replaceChildren(
    ...result.partB.shadedIds.map((id) => el('li', { className: 'chip', text: id })),
  );
  $('parte-b-lista-wrap').hidden = result.partB.shaded === 0;
  $('parte-b-texto').textContent = TEXTS.partBInfo;

  // Tabela com todas as respostas
  $('tabela-respostas').replaceChildren(
    ...result.items.map((item, i) =>
      el('tr', { className: item.shaded ? 'is-shaded' : '', attrs: { role: 'row' } }, [
        el('td', { className: 'col-n', text: item.id, attrs: { role: 'cell', 'data-label': 'Nº' } }),
        el('td', { className: 'col-q', text: QUESTIONS[i].text, attrs: { role: 'cell', 'data-label': 'Pergunta' } }),
        el('td', { className: 'col-a', text: item.label, attrs: { role: 'cell', 'data-label': 'Resposta' } }),
        el('td', { className: 'col-s', attrs: { role: 'cell', 'data-label': 'Área sombreada' } }, [
          el('span', { className: item.shaded ? 'badge badge--on' : 'badge', text: item.shaded ? 'Sombreada' : 'Não sombreada' }),
        ]),
      ]),
    ),
  );

  showScreen('resultado', $('titulo-resultado'));
}

function restart() {
  cancelAutoAdvance();
  state.answers.fill(null);
  state.index = 0;
  for (const id of ['parte-a-meter', 'parte-b-lista', 'tabela-respostas']) $(id).replaceChildren();
  for (const id of ['parte-a-texto', 'parte-b-texto', 'data-resultado']) $(id).textContent = '';
  showScreen('inicio', $('titulo-inicio'));
}

// ---------- Botões ----------

$('btn-iniciar').addEventListener('click', () => {
  state.index = 0;
  showScreen('questionario');
  renderQuestion();
});
$('btn-imprimir').addEventListener('click', () => window.print());
$('btn-refazer').addEventListener('click', restart);
