# Falhas

| data | o que quebrou | menor correção | prompt \| infra |
|---|---|---|---|
| 2026-12-03 | Física invertida: a hélice trocada subia em vez de afundar, e as % da correção aceleravam o lado que já estava alto | A conta passou a sair da altura real de cada motor; revisor pergunta "a tela contradiz a fala?" | prompt |
| 2026-12-03 | Drone capotado atravessava a mesa | Altura mínima pela inclinação (`1.35 * sen`) | prompt |
| 2026-12-03 | Peças em instâncias não desenhavam (telhas, flores) e um ponto vermelho sobrava no chão | `USE_INSTANCING` no pincel com `instancias: 1` | infra |
| 2026-12-03 | Navegador sem janela desenhava só pelo processador | Variável `__EGL_VENDOR_LIBRARY_FILENAMES` apontando para a NVIDIA (`ferramentas/nav.mjs`) | infra |
| 2026-12-03 | QA reprovou a cartela final por ficar parada | Logo com zoom lento, traço e pontos em movimento | prompt |
| 2026-12-03 | O teste de repetição só usava 7 instantes fixos e passou com 3 erros reais (seta virada pela câmera do quadro anterior, motor sem giro definido, estado do canvas que vazava) | Instantes em fração da duração, duas aberturas em ordem trocada, câmera antes da cena | infra |
| 2026-12-03 | O Chrome trocava o canvas 2D de GPU para CPU no meio e as linhas finas mudavam | `--disable-accelerated-2d-canvas` em `ferramentas/nav.mjs` | infra |
| 2026-12-03 | O PLAYBOOK travava com assunto novo (o teste em clone só tinha copiado a lanterna, sem trocar falas) | `prova.html` genérica no modelo, `voz.py` confere os ids, teste com outro assunto (caneta) | prompt |
| 2026-12-03 | Um teste de trecho gravou por cima de `imagem.mp4` (o filme final não foi atingido) | Trecho vai para `trecho.mp4` e camada para `camadaN.mp4` por padrão | infra |
