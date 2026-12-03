// Conteúdo oficial do instrumento ASRS-18 (ASRS-v1.1, 18 perguntas).
//
// Texto em português: documento "TDAH: autoavaliação para adultos — ASRS-18",
// Senado Federal (SIS): https://www12.senado.leg.br/institucional/sis/pdfs/asrs-18-tdah-adultos
// Ordem das perguntas e áreas sombreadas conferidas com esse documento e com o
// "Adult ADHD Self-Report Scale (ASRS-v1.1) Symptom Checklist" (Harvard / OMS).
//
// Nada aqui é interpretação própria: os textos são reproduzidos do documento oficial.

/** Valores da escala de frequência (0 a 4), na ordem do documento. */
export const SCALE = Object.freeze([
  Object.freeze({ value: 0, label: 'Nunca' }),
  Object.freeze({ value: 1, label: 'Quase nunca' }),
  Object.freeze({ value: 2, label: 'De vez em quando' }),
  Object.freeze({ value: 3, label: 'Quase sempre' }),
  Object.freeze({ value: 4, label: 'Sempre' }),
]);

/** Ponto de corte: a resposta está na área sombreada a partir deste valor. */
const DE_VEZ_EM_QUANDO = 2;
const QUASE_SEMPRE = 3;

const q = (id, part, cutoff, text) => Object.freeze({ id, part, cutoff, text });

/** As 18 perguntas, na ordem e com o texto do documento oficial. */
export const QUESTIONS = Object.freeze([
  // Parte A
  q(1, 'A', DE_VEZ_EM_QUANDO, 'Com que frequência você deixa um projeto pela metade depois de já ter feito as partes mais difíceis?'),
  q(2, 'A', DE_VEZ_EM_QUANDO, 'Com que frequência você tem dificuldade para fazer um trabalho que exige organização?'),
  q(3, 'A', DE_VEZ_EM_QUANDO, 'Com que frequência você tem dificuldade para lembrar de compromissos ou obrigações?'),
  q(4, 'A', QUASE_SEMPRE, 'Quando você precisa fazer algo que exige muita concentração, com que frequência você evita ou adia o início?'),
  q(5, 'A', QUASE_SEMPRE, 'Com que frequência você fica se mexendo na cadeira ou balançando as mãos ou os pés quando precisa ficar sentado (a) por muito tempo?'),
  q(6, 'A', QUASE_SEMPRE, 'Com que frequência você se sente ativo (a) demais e necessitando fazer coisas, como se estivesse "com um motor ligado"?'),
  // Parte B
  q(7, 'B', QUASE_SEMPRE, 'Com que frequência você comete erros bobos por falta de atenção quando tem de trabalhar num projeto chato ou difícil?'),
  q(8, 'B', QUASE_SEMPRE, 'Com que frequência você tem dificuldade para manter a atenção quando está fazendo um trabalho chato ou repetitivo?'),
  q(9, 'B', DE_VEZ_EM_QUANDO, 'Com que frequência você tem dificuldade para se concentrar no que as pessoas dizem, mesmo quando elas estão falando diretamente com você?'),
  q(10, 'B', QUASE_SEMPRE, 'Com que frequência você coloca as coisas fora do lugar ou tem dificuldade de encontrar as coisas em casa ou no trabalho?'),
  q(11, 'B', QUASE_SEMPRE, 'Com que frequência você se distrai com atividades ou barulho a sua volta?'),
  q(12, 'B', DE_VEZ_EM_QUANDO, 'Com que frequência você se levanta da cadeira em reuniões ou em outras situações onde deveria ficar sentado (a)?'),
  q(13, 'B', QUASE_SEMPRE, 'Com que frequência você se sente inquieto (a) ou agitado (a)?'),
  q(14, 'B', QUASE_SEMPRE, 'Com que frequência você tem dificuldade para sossegar e relaxar quando tem tempo livre para você?'),
  q(15, 'B', QUASE_SEMPRE, 'Com que frequência você se pega falando demais em situações sociais?'),
  q(16, 'B', DE_VEZ_EM_QUANDO, 'Quando você está conversando, com que frequência você se pega terminando as frases das pessoas antes delas?'),
  q(17, 'B', QUASE_SEMPRE, 'Com que frequência você tem dificuldade para esperar nas situações onde cada um tem a sua vez?'),
  q(18, 'B', DE_VEZ_EM_QUANDO, 'Com que frequência você interrompe os outros quando eles estão ocupados?'),
]);

/** Parte A: quatro ou mais marcações na área sombreada. */
export const PART_A_THRESHOLD = 4;

/** Textos oficiais de interpretação (documento do Senado, "Instruções"). */
export const TEXTS = Object.freeze({
  partAPositive:
    'Se quatro ou mais marcações estiverem na área sombreada (mais escura), os sintomas são altamente compatíveis com um diagnóstico e por isso uma investigação mais precisa deve ser feita.',
  partBInfo:
    'A Parte B fornece informações mais minuciosas para auxiliar o diagnóstico de sintomas do paciente, com especial atenção às marcações de áreas sombreadas. Não existe pontuação mínima na parte B.',
});
