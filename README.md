# ASRS-18

Escala de Autoavaliação de TDAH para Adultos (**ASRS-v1.1**, 18 perguntas), em português do Brasil.

App estático: a pessoa responde às 18 perguntas, uma por tela, e vê a pontuação das Partes A e B
com o texto de interpretação **oficial** do instrumento. Todo o cálculo roda no navegador.

> O questionário é apenas um ponto de partida. O diagnóstico só pode ser feito por um profissional
> médico especializado (psiquiatra, neurologista, neuropediatra).

Produção: https://asrs18.pedrotoselli.com

## Privacidade

- Sem backend, cadastro, cookies, `localStorage`, analytics ou fontes externas.
- As respostas existem só na memória da aba; recarregar a página apaga tudo.
- A Content Security Policy tem `connect-src 'none'`: o navegador **bloqueia qualquer requisição de rede**
  feita pelo JavaScript da página, então nenhuma resposta pode ser enviada, nem por engano.

## Estrutura

```
public/                 tudo o que é publicado (e nada além disso)
  index.html            as três telas: início, questionário, resultado
  404.html
  _headers              cabeçalhos de segurança (CSP, HSTS, etc.)
  css/styles.css        estilos mobile-first + CSS de impressão
  js/asrs.js            conteúdo do instrumento: escala, 18 perguntas, pontos de corte, textos oficiais
  js/scoring.js         pontuação (funções puras, sem DOM)
  js/app.js             interface (DOM montado só com createElement/textContent)
tests/scoring.test.js   testes da pontuação (node:test, sem dependências)
wrangler.toml           Worker só com assets estáticos + domínio próprio
```

Separação em três camadas: **dados** (`asrs.js`) → **regra** (`scoring.js`) → **tela** (`app.js`).
Para conferir o instrumento, basta ler `asrs.js`.

## Rodar localmente

Requer Node 20+.

```sh
npm install
npm run dev      # http://localhost:8787 (wrangler dev, já aplica o _headers)
npm test         # testes da pontuação
```

## Deploy (Cloudflare Workers + static assets)

A zona `pedrotoselli.com` precisa estar na mesma conta Cloudflare.

```sh
npx wrangler login     # uma vez
npm run check          # wrangler deploy --dry-run
npm run deploy         # publica e cria o custom domain asrs18.pedrotoselli.com
```

O `wrangler.toml` desliga `workers.dev` e as URLs de preview: o site só responde no domínio próprio.
Depois do deploy, confira se a zona não injeta scripts (ex.: Web Analytics/RUM automático); a CSP
bloquearia, mas o ideal é deixar desativado para este hostname.

## Pontuação

Uma resposta está na **área sombreada** quando atinge o ponto de corte do item:

| Ponto de corte | Itens |
|---|---|
| "De vez em quando" ou mais | 1, 2, 3, 9, 12, 16, 18 |
| "Quase sempre" ou mais | 4, 5, 6, 7, 8, 10, 11, 13, 14, 15, 17 |

- **Parte A** (itens 1–6): com 4 ou mais na área sombreada, exibe o texto oficial. Abaixo disso, informa
  apenas que ficou abaixo do ponto de corte.
- **Parte B** (itens 7–18): mostra quantas e quais ficaram na área sombreada. Não existe pontuação mínima.

Ordem das perguntas e áreas sombreadas conferidas no documento do Senado (que reproduz o sombreado do
formulário) e na ordem do *Symptom Checklist* original em inglês. A Parte A também confere com o
*ASRS v1.1 Screener* (6 perguntas) de Harvard.

## Fontes

- Versão em português: [Senado Federal · TDAH: autoavaliação para adultos — ASRS-18](https://www12.senado.leg.br/institucional/sis/pdfs/asrs-18-tdah-adultos)
- [Harvard Medical School · Adult ADHD Self-Report Scales (ASRS)](https://www.hcp.med.harvard.edu/ncs/asrs.php)
- [ASRS-v1.1 Symptom Checklist (PDF, inglês)](https://www.hcp.med.harvard.edu/ncs/ftpdir/adhd/18Q_ASRS_English.pdf)
- Kessler RC, Adler L, et al. *The World Health Organization Adult ADHD Self-Report Scale (ASRS): a short
  screening scale for use in the general population*. Psychological Medicine, 2005;35(2):245-256.
  [PubMed 15841682](https://pubmed.ncbi.nlm.nih.gov/15841682/)
- [www.tdah.org.br](https://www.tdah.org.br)

## Licença

O **código** deste repositório está sob a licença MIT (veja `LICENSE`).

O **instrumento** (perguntas, escala e textos) não é coberto por essa licença:
Adult ADHD Self-Report Scale (ASRS-v1.1). Copyright © New York University and President and Fellows of
Harvard College. All rights reserved. O uso do *18-question Symptom Checklist* é concedido pela NYU
([license.tov.med.nyu.edu](https://license.tov.med.nyu.edu/product/asrs-v11-18-question-symptom-checklist)).
