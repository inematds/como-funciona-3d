# como-funciona-3d

![Como funciona 3D: tu guion se convierte en película](guia/assets/banner-es.jpg)

**Tú cuentas el tema. La IA arma las piezas. Sale una película 3D.** Un motor gratis que hace películas de dibujos animados en 3D, de esas que desarman un objeto y muestran lo que tiene adentro.

[English](README.en.md) · [Español](README.es.md) · [Guía](https://inematds.github.io/como-funciona-3d/guia/es/) · [Construir desde cero (playbook)](PLAYBOOK.md) (en portugués)

🎬 Video (en portugués): https://www.youtube.com/watch?v=1Xdqwu1oHAA

## Qué es

como-funciona-3d es un kit que convierte un guion en una película 3D vertical (1080×1920). Sirve para quien quiere explicar cómo funciona algo: un dron, una linterna, tu producto. Las piezas se arman con código, y la hélice cae en la pantalla justo cuando la narración dice "hélice". Ningún generador de video con IA entra en la película, así que la misma escena sale igual todas las veces. Necesitas una computadora con Node, Python y FFmpeg, y Claude Code o Codex para escribir las piezas junto contigo.

El kit trae dos películas: **drone** (2 min 3 s, 25 frases) y **modelo** (una linterna, unos 9 s), que es el punto de partida de la tuya.

## Cómo empezar: pega este pedido en tu IA

```
Lee el repositorio https://github.com/inematds/como-funciona-3d (README.md, PLAYBOOK.md y CLAUDE.md).
Quiero una película 3D corta que explique cómo funciona: <TU TEMA>.
Antes de tocar cualquier cosa: revisa si mi computadora tiene lo que hace falta, dime en lenguaje simple lo que
falta y muéstrame el guion con las frases y la lista de piezas. Solo instala o crea archivos después de mi sí.
Después sigue el PLAYBOOK, muéstrame las fotos de las piezas antes de animar y la hoja de cuadros antes del render.
```

---

## Instalación técnica

**Probado en:** Linux (Ubuntu, ARM64) con Node 24, Python 3.12, FFmpeg 6.1, Playwright 1.64 y tarjeta NVIDIA. Windows y macOS no fueron probados.

```bash
git clone https://github.com/inematds/como-funciona-3d && cd como-funciona-3d
sudo apt install python3-numpy ffmpeg
npm install -g playwright && npx playwright install --with-deps chromium
node ferramentas/novo.mjs meu-filme "Cómo funciona mi tema"
python3 ferramentas/voz.py meu-filme --mudo      # ensayo sin voz
node ferramentas/render.mjs meu-filme            # imagen
python3 ferramentas/som.py meu-filme             # música, efectos y MP4 final
bash testes/rodar.sh meu-filme                   # 3/3
```

La película sale en `saida/meu-filme/meu-filme.mp4`.

| Carpeta | Para qué sirve |
|---|---|
| `motor/` | el dibujante (color, luz, sombra, contorno), las formas, los escenarios, los subtítulos. No conoce ningún tema |
| `filmes/<nombre>/` | tu película: `roteiro.json` (las frases), `pecas.js` (los objetos), `filme.js` (qué aparece, cuándo, y la cámara) |
| `ferramentas/` | `novo.mjs`, `voz.py`, `prova.mjs`, `render.mjs`, `som.py` |
| `testes/` | el control: motor sin tema, frases y tiempos que coinciden, cuadro repetible |
| `vendor/three/` | three.js r187 (licencia MIT en la carpeta) |

**Voz.** Tres caminos: graba la tuya en `filmes/<nombre>/voz/<id de la frase>.wav` y ejecuta `voz.py <nombre> --so-montar` (m4a, mp3 y ogg se convierten solos a WAV); ensaya en mudo con `--mudo`; o usa una voz local con el kit cardshorts (variable `CARDSHORTS`), que fue el camino de la película del dron. Las grabaciones no van al repositorio: por eso, en un clon, la película del dron sale solo con la imagen (`render.mjs drone`); la película terminada, con voz, está en `guia/assets/drone.mp4`. El modelo también viene sin voz: ejecuta `voz.py modelo --mudo` antes de `som.py modelo`.

Con tu grabación, el tiempo de cada palabra se **estima** por el largo de la palabra dentro de la frase. Medido palabra por palabra, solo con la transcripción del kit cardshorts, que no viene incluida.

**Sin tarjeta de video.** Funciona con `SEM_GPU=1`, bastante más lento: una copia de la linterna en ensayo mudo, de 273 cuadros, tardó 277 s sin la tarjeta y 11 s con ella (3 de diciembre de 2026).

**Capas.** (graba en `saida/drone/camada1.mp4`; un tramo sin `--camada` va a `trecho.mp4`. La película no se toca) `node ferramentas/render.mjs drone --de 112 --ate 118 --camada 1` muestra solo la masa gris; 2 = color; 3 = luz y sombra; sin la opción = terminado, con contorno.

## El proceso, de principio a fin

| # | Paso | Quién | Comando |
|---|---|---|---|
| 1 | Elegir el tema y escribir las frases | 🧠 tú con la IA | `node ferramentas/novo.mjs <nombre>` y editar `roteiro.json` |
| 2 | Grabar o ensayar la voz y dar tiempo a las palabras | ⚙️ script | `python3 ferramentas/voz.py <nombre> --mudo` o `--so-montar` |
| 3 | Armar las piezas | 🤖 Claude Code/Codex | editar `pecas.js` |
| 4 | Revisar las piezas en fotos | 🧠 tú | `node ferramentas/prova.mjs <nombre>` → `saida/<nombre>/prova/` |
| 5 | Armar las escenas y la cámara | 🤖 Claude Code/Codex | editar `filme.js` |
| 6 | Revisar la hoja de cuadros | 🧠 tú | `node ferramentas/render.mjs <nombre> --folha` |
| 7 | Render | ⚙️ script | `node ferramentas/render.mjs <nombre>` |
| 8 | Sonido y MP4 | ⚙️ script | `python3 ferramentas/som.py <nombre>` |
| 9 | Control | ⚙️ script | `bash testes/rodar.sh <nombre>` |
| 10 | Revisión por quien no lo hizo | 🤖 otra sesión | pedido en el PLAYBOOK, paso 8 |

## Medido (3 de diciembre de 2026, NVIDIA GB10)

- Película del dron: 3.714 cuadros en 151 s de render.
- 7 instantes de la película pedidos en orden cambiado, en dos ejecuciones: diferencia cero, píxel por píxel.
- Revisión independiente del dron: 6,8 → 6,8 → 8,2. Una de las revisiones reprobadas encontró un error de física (la hélice equivocada subía). Los ajustes señalados en la última nota se hicieron después de ella.

## Lo que no promete

- No es un botón. Una pieza nueva da trabajo, y revisar es parte del proceso.
- El estilo es dibujo animado, no foto.

Licencia MIT (código). Fuente Sora bajo la SIL Open Font License. El logo INEMA.CLUB en `motor/marca/` es marca de INEMA: cámbialo por el tuyo.
