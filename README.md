# como-funciona-3d

![Como funciona 3D: seu roteiro vira filme](guia/assets/banner.jpg)

**Você conta o assunto. A IA monta as peças. Sai um filme 3D.** Um motor grátis que faz filmes de desenho animado em 3D, daqueles que desmontam um objeto e mostram o que tem dentro.

[English](README.en.md) · [Español](README.es.md) · [Guia](https://inematds.github.io/como-funciona-3d/guia/) · [Construir do zero (playbook)](PLAYBOOK.md)

🎬 Vídeo: https://www.youtube.com/watch?v=1Xdqwu1oHAA

## O que é

O como-funciona-3d é um kit que transforma um roteiro em um filme 3D vertical (1080×1920). Serve para quem quer explicar como uma coisa funciona: um drone, uma lanterna, o seu produto. As peças são montadas por código, e a hélice cai na tela quando a narração diz "hélice". Nenhum gerador de vídeo com IA entra no filme, então a mesma cena sai igual toda vez. Você precisa de um computador com Node, Python e FFmpeg, e do Claude Code ou do Codex para escrever as peças junto com você.

O kit traz quatro filmes: **motor** (2 min 24 s, 21 falas), **geladeira** (1 min 46 s, 15 falas), **drone** (2 min 3 s, 25 falas) e **modelo** (uma lanterna, cerca de 9 s), que é o ponto de partida do seu.

## O método: a escada de problemas

Serve para explicar **qualquer** sistema, com ou sem vídeo. Começa pelo efeito mais simples, e cada peça nova só entra para
resolver o problema que a anterior deixou. No fim, o sistema inteiro dá uma volta e um número surpreende.

```
efeito simples → "só que…" → peça que resolve → "só que…" → próxima peça → … → sistema inteiro → número que surpreende
```

O passo a passo, o portão de conferência dos fatos e o **pedido pronto para colar na IA trocando só o assunto** estão em
[METODO.md](METODO.md). Dois filmes feitos com ele: `filmes/motor/` (da gota de gasolina ao motor inteiro) e
`filmes/geladeira/` (ela não fabrica frio, tira calor), cada um com a sua tabela de fatos em `FATOS.md`.

## Como começar: cole este pedido na sua IA

```
Leia o repositório https://github.com/inematds/como-funciona-3d (README.md, METODO.md, PLAYBOOK.md e CLAUDE.md).
Quero um filme 3D curto explicando como funciona: <SEU ASSUNTO>. Monte o roteiro pela escada de problemas do METODO.md.
Antes de mexer em qualquer coisa: confira se o meu computador tem o que precisa, diga em linguagem simples o que
falta e me mostre o roteiro com as falas e a lista de peças. Só instale ou crie arquivos depois do meu sim.
Depois siga o PLAYBOOK, me mostre as fotos das peças antes de animar e a folha de quadros antes do render.
```

---

## Instalação técnica

**Testado em:** Linux (Ubuntu, ARM64) com Node 24, Python 3.12, FFmpeg 6.1, Playwright 1.64 e placa NVIDIA. Windows e macOS não foram testados.

```bash
git clone https://github.com/inematds/como-funciona-3d && cd como-funciona-3d
sudo apt install python3-numpy ffmpeg
npm install -g playwright && npx playwright install --with-deps chromium
node ferramentas/novo.mjs meu-filme "Como funciona meu assunto"
python3 ferramentas/voz.py meu-filme --mudo      # ensaio sem voz
node ferramentas/render.mjs meu-filme            # imagem
python3 ferramentas/som.py meu-filme             # trilha, efeitos e MP4 final
bash testes/rodar.sh meu-filme                   # 3/3
```

O filme sai em `saida/meu-filme/meu-filme.mp4`.

| Pasta | Para que serve |
|---|---|
| `motor/` | o desenhista (cor, luz, sombra, contorno), as formas, os cenários, as legendas. Não conhece assunto nenhum |
| `filmes/<nome>/` | o seu filme: `roteiro.json` (falas), `pecas.js` (objetos), `filme.js` (o que aparece, quando, e a câmera) |
| `ferramentas/` | `novo.mjs`, `voz.py`, `prova.mjs`, `render.mjs`, `som.py` |
| `testes/` | o portão: motor sem assunto, falas e tempos batendo, quadro repetível |
| `vendor/three/` | three.js r187 (licença MIT na pasta) |

**Voz.** Três caminhos: grave a sua em `filmes/<nome>/voz/<id da fala>.wav` e rode `voz.py <nome> --so-montar` (m4a, mp3 e ogg viram WAV sozinhos); ensaie mudo com `--mudo`; ou use uma voz local pelo kit cardshorts (variável `CARDSHORTS`), que foi o caminho do filme do drone. As gravações não vão para o repositório: por isso, num clone, o filme do drone sai só com a imagem (`render.mjs drone`); o filme pronto, com voz, está em `guia/assets/drone.mp4`. O modelo também vem sem voz: rode `voz.py modelo --mudo` antes de `som.py modelo`.

Com a sua gravação, o tempo de cada palavra é **estimado** pelo tamanho dela dentro da fala. Medido palavra por palavra, só com a transcrição do kit cardshorts, que não vem junto.

**Sem placa de vídeo.** Funciona com `SEM_GPU=1`, bem mais devagar: uma cópia da lanterna em ensaio mudo, de 273 quadros, levou 277 s sem a placa e 11 s com ela (03/12/2026).

**Camadas.** (grava em `saida/drone/camada1.mp4`; trecho sem `--camada` vai para `trecho.mp4`. O filme não é tocado) `node ferramentas/render.mjs drone --de 112 --ate 118 --camada 1` mostra só a massa cinza; 2 = cor; 3 = luz e sombra; sem a opção = pronto, com contorno.

## O processo, do início ao fim

| # | Passo | Quem | Comando |
|---|---|---|---|
| 1 | Escolher o assunto, montar a escada de problemas e escrever as falas | 🧠 você com a IA | pedido do [METODO.md](METODO.md), `node ferramentas/novo.mjs <nome>` e editar `roteiro.json` |
| 1b | Portão dos fatos: cada número, ordem e causa com fonte ou conta | 🧠 você com a IA | `filmes/<nome>/FATOS.md` |
| 2 | Gravar ou ensaiar a voz e dar tempo às palavras | ⚙️ script | `python3 ferramentas/voz.py <nome> --mudo` ou `--so-montar` |
| 3 | Montar as peças | 🤖 Claude Code/Codex | editar `pecas.js` |
| 4 | Conferir as peças em fotos | 🧠 você | `node ferramentas/prova.mjs <nome>` → `saida/<nome>/prova/` |
| 5 | Montar as cenas e a câmera | 🤖 Claude Code/Codex | editar `filme.js` |
| 6 | Conferir a folha de quadros | 🧠 você | `node ferramentas/render.mjs <nome> --folha` |
| 7 | Render | ⚙️ script | `node ferramentas/render.mjs <nome>` |
| 8 | Som e MP4 | ⚙️ script | `python3 ferramentas/som.py <nome>` |
| 9 | Portão | ⚙️ script | `bash testes/rodar.sh <nome>` |
| 10 | Revisão por quem não fez | 🤖 outra sessão | pedido no PLAYBOOK, passo 8 |

## Medido (03/12/2026, NVIDIA GB10)

- Filme do drone: 3.714 quadros em 151 s de render.
- 7 instantes do filme pedidos em ordem trocada, em duas aberturas: diferença zero, pixel por pixel.
- Filmes do motor e da geladeira (16/12/2026): 4.323 quadros em 177 s e 3.168 quadros em 181 s. Revisão independente: motor 8,5, sem defeito; geladeira 8 com quatro apontamentos (ficha do termostato confusa, etiqueta sobre o compressor) e 8,5 na conferência depois dos consertos.
- Revisão independente do drone: 6,8 → 6,8 → 8,2. Uma das reprovações achou um erro de física (a hélice trocada subia). Os ajustes apontados na última nota foram feitos depois dela.

## O que ele não promete

- Não é um botão. Peça nova dá trabalho, e conferir faz parte.
- O estilo é desenho animado, não foto.

Licença MIT (código). Fonte Sora sob a SIL Open Font License. O logo INEMA.CLUB em `motor/marca/` é marca do INEMA: troque pelo seu.
