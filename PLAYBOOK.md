# PLAYBOOK — da pasta vazia ao seu filme 3D

## 1. O que você vai construir

Um filme 3D vertical que explica como uma coisa funciona, com cada peça entrando junto com a fala.

```
roteiro.json ──► voz.py ──► tempos.json ─┐
                                         ├─► render.mjs ─► imagem.mp4 ─┐
pecas.js ─► filme.js ────────────────────┘                             ├─► som.py ─► <nome>.mp4
                     filme.js (eventos) ─► efeitos e trilha ───────────┘
                                         testes/rodar.sh confere tudo
```

## 2. Antes de começar

- git, Node 24, Python 3.12 com numpy, FFmpeg 6.1, Playwright 1.64 com Chromium. Testado em Linux ARM64 com placa NVIDIA em 03/12/2026.
- Custo do motor: nenhum. Claude Code ou Codex entram pela assinatura que você já tiver.

## 3. A árvore de pastas

```
motor/                 o desenhista: não conhece o assunto
  palco.js             abre o filme e desenha o quadro do segundo t
  tinta.js             cor, luz, sombra e contorno
  oficina.js           caixa, tubo, chapa, fio, vidro, materiais, mola e trecho
  cenarios.js          praça e sala
  cartela.js           legenda, etiqueta, ficha, manchete
filmes/modelo/         a lanterna, ponto de partida
  roteiro.json  pecas.js  filme.js  index.html  prova.html
ferramentas/           novo · voz · prova · render · som
testes/rodar.sh        o portão
```

## 4. Passos

### Passo 1 — Baixar e preparar · 🧠 você
```bash
git clone https://github.com/inematds/como-funciona-3d && cd como-funciona-3d
sudo apt install python3-numpy ffmpeg
npm install -g playwright && npx playwright install --with-deps chromium
```
O Node 24 vem de nodejs.org e tem de estar instalado antes. O numpy vem pelo apt porque o Ubuntu 24.04 recusa `pip install` fora de um ambiente próprio.
Conferência: `node -e "console.log(process.version)"` → `v24…` · `ffmpeg -version` → `ffmpeg version 6…` · `python3 -c "import numpy; print('ok')"` → `ok` · `npx playwright --version` → `Version 1.…` · `node ferramentas/prova.mjs modelo` → `pilha`, `corpo`, `botao`, `lampada` e `feixe` com o tempo de cada foto: é a prova de que o navegador abre

### Passo 2 — Criar o filme · ⚙️ script
```bash
node ferramentas/novo.mjs meu-filme "Como funciona meu assunto"
```
Conferência → `ok: filmes/meu-filme/ (roteiro.json, pecas.js, filme.js)`

### Passo 3 — Escrever as falas · 🤖 com você
Cada fala tem `id` (dois dígitos que não se repetem e um nome: `01-abertura`, `02-motor`), `texto` e, se quiser, `cores` (palavra → `a` azul ou `y` amarelo). Pedido:
```
Leia METODO.md. Reescreva filmes/meu-filme/roteiro.json para explicar como funciona <ASSUNTO> pela escada de problemas,
em 6 a 10 falas curtas (12 a 22 para um filme de 2 minutos). Comece pelo efeito mais simples que já funciona; cada peça
nova resolve o problema que a anterior deixou. Uma ideia por fala. Cada id começa com dois dígitos em ordem (01-abertura, 02-motor). 
Escreva filmes/meu-filme/FATOS.md: cada número, ordem, sentido e causa, com a fonte ou a conta. Sem fonte, tire da fala.
Não mexa em motor/.
```
Conferência: `python3 -m json.tool filmes/meu-filme/roteiro.json > /dev/null && echo ok` → `ok` (os ids são conferidos no passo 4). **Portão dos fatos:** só siga para a voz com toda linha de `FATOS.md` preenchida. Voz gravada trava os tempos.

### Passo 4 — Dar tempo às palavras · ⚙️ script
```bash
python3 ferramentas/voz.py meu-filme --mudo        # ensaio em silêncio
python3 ferramentas/voz.py meu-filme --so-montar   # com a sua gravação em filmes/meu-filme/voz/<id>.wav
```
Grave uma faixa por fala com o nome do id (`02-motor.m4a`, `.mp3`, `.ogg` ou `.wav`) em `filmes/meu-filme/voz/` e rode com `--so-montar`: a conversão é automática. Mudou o texto depois do ensaio? Rode `--mudo` de novo, ele refaz só o silêncio daquela fala e não mexe na sua gravação. Trocou o ensaio pela sua voz? Os tempos mudam: refaça a folha de quadros (passo 6) e o passo 7.
Com a sua gravação, o tempo de cada palavra é **estimado** pelo tamanho dela dentro da fala. Medido palavra por palavra, só com a transcrição do kit cardshorts, que não vem junto.
Conferência → `ok: duração … s`

### Passo 5 — Montar as peças · 🤖
```
Leia motor/oficina.js e filmes/modelo/pecas.js. Escreva em filmes/meu-filme/pecas.js uma função por peça de <ASSUNTO>,
só com as formas da oficina, cada uma recebendo só `em`. Nada de Math.random nem relógio. Depois rode prova.mjs e me mostre as fotos.
```
Conferência: `node ferramentas/prova.mjs meu-filme` → uma foto por peça em `saida/meu-filme/prova/`. A prova não usa o roteiro nem as cenas, então funciona antes do passo 6.

### Passo 6 — Montar as cenas · 🤖
```
Reescreva filmes/meu-filme/filme.js (hoje ele é o da lanterna) com as peças e as falas novas. Prenda cada entrada a uma palavra com f('02', 'palavra', -0.2). Tudo tem de ser conta de t:
toda peça recebe posição, giro e visibilidade em todo quadro. Uma câmera por ideia. Nenhuma peça atravessa outra.
Movimento que depende de outro sai da mesma conta (no motor, um ângulo só manda em pistão, biela, comando, válvulas e faísca).
```
Conferência: `node ferramentas/render.mjs meu-filme --folha` → duas fotos de cada fala em `saida/meu-filme/folha/` (a "folha de quadros"). Contador, número que sobe e etiqueta que fica menos de 2 s não aparecem nessa folha: peça os instantes de perto com `--tempos 93.4,93.6,93.8,94.0` e veja se o número final fica na tela tempo de ler, antes do corte. `fala 02: não achei "…"` quer dizer que o filme.js cita uma palavra que não está naquela fala.

### Passo 7 — Render, som e portão · ⚙️
```bash
node ferramentas/render.mjs meu-filme
python3 ferramentas/som.py meu-filme
bash testes/rodar.sh meu-filme
```
Conferência → `3/3` e o arquivo `saida/meu-filme/meu-filme.mp4`. Sem placa de vídeo: ponha `SEM_GPU=1` na frente do render e espere: uma lanterna de 9 s levou quase 5 minutos aqui.

### Passo 8 — Revisão por quem não fez · 🤖 sessão nova
```
Você não participou deste filme. Olhe só os quadros de saida/meu-filme/folha e o roteiro. Dê nota de 0 a 10 para peças,
física, encenação, leitura das legendas e abertura. Pergunte em cada fala: a tela contradiz o que é dito? Liste cada defeito com o segundo e onde está na tela. Não elogie.
```
Corrija e peça a outra sessão nova. Conferência: a resposta traz nota e lista de defeitos com o segundo. Com 8 ou mais e nenhum erro de fato ou de física, corrija o que sobrou e pare. Abaixo disso, corrija, refaça o passo 7 e chame outra sessão nova.

## 5. Agendamento e monitoramento

Não há nada agendado: o filme é feito quando você pede. O render mostra os quadros e o tempo na última linha.

## 6. Quando der errado

| O que aconteceu | Correção |
|---|---|
| `DIVERGEM em …` no teste | alguma peça guarda valor do quadro anterior: defina posição, giro e visibilidade em todo quadro |
| Linhas finas mudando entre dois renders iguais | o navegador trocava de desenhista no meio; já fixado em `ferramentas/nav.mjs` |
| `fala 02: não achei "…"` | a palavra do `f('02', …)` não está na fala 02: troque a palavra em `filme.js` |
| `erro: cada id começa com…` | corrija os ids em `roteiro.json` |
| `motor/ cita o assunto` | leve a palavra para `filmes/<nome>/` |
| `externally-managed-environment` | você usou `pip`: instale com `sudo apt install python3-numpy` |
| `EACCES` no `npm install -g` | o Node foi instalado pelo administrador: repita o comando com `sudo` |
| Chromium não abre, falta `lib…so` | `npx playwright install --with-deps chromium` |
| Render muito lento | a primeira linha do render diz a placa usada; `SwiftShader` = sem placa |

A lista completa está em `FALHAS.md`.

## 7. Próximos passos

- Outro cenário: acrescente uma função em `motor/cenarios.js`, sem citar o assunto.
- Outra marca no fim: troque `motor/marca/logo.png`.
- Estude `filmes/drone/`: 25 falas, motor aberto, placa, giroscópio e sala.
- Estude `filmes/motor/` (um ângulo manda em tudo) e `filmes/geladeira/` (gás andando num circuito fechado): os dois seguem o [METODO.md](METODO.md).
