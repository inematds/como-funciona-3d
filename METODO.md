# MÉTODO: explique qualquer sistema pela escada de problemas

Serve para motor, geladeira, freio, Pix, rim, rede de água, o seu produto. A ideia é uma só:
**ninguém entende uma peça antes de sentir o problema que ela resolve.** Então a explicação não lista peças. Ela cria um
problema, põe a peça que resolve, e mostra o problema novo que essa peça deixou.

## Os 6 passos

| # | Passo | Pergunta que você responde | No motor | Na geladeira |
|---|---|---|---|---|
| 1 | **Efeito** | Qual é a coisa mais simples que já funciona, e que cabe numa frase? | uma gota de gasolina explode e a tampa voa | álcool na mão, sopro, gelou |
| 2 | **Falta** | Por que só isso não serve? | tampa voando não empurra nada | o líquido evapora e acaba |
| 3 | **Peça** | Qual é a menor peça que resolve essa falta? Só agora ela ganha nome | o pistão | o evaporador |
| 4 | **Sobe o degrau** | Que problema novo essa peça deixou? Volte ao passo 3 | pistão desce e sobe, roda gira | o gás está mais frio que a cozinha |
| 5 | **Sistema inteiro** | Com tudo montado, como é uma volta completa? | os quatro tempos, quatro cilindros | ferve, aperta, solta o calor, despenca |
| 6 | **Número que surpreende** | Que conta, feita com o que a pessoa acabou de ver, dá espanto? | 25 explosões por segundo em cada pistão | um botijão daria para mais de 80 geladeiras |

## As regras da escada

1. **"Só que…" entre os degraus.** Se entre duas falas cabe um "e também", a segunda é item de lista: corte ou troque de lugar.
   Teste: tire um degrau. Se o seguinte continua fazendo sentido, ele não era um degrau.
2. **O nome vem por último.** Primeiro o que a peça faz, depois "é o virabrequim".
3. **Uma peça por fala, uma imagem por peça.** A peça aparece na tela na palavra que fala dela.
4. **Compare com o que a pessoa já pegou na mão**: moedor de café, bomba de encher pneu, álcool na pele.
5. **O movimento tem de ser verdadeiro.** A posição de cada peça sai de uma conta, não do olho. No motor, um ângulo só manda
   em tudo: pistão, biela, comando (metade da velocidade), válvulas e faísca. Na geladeira, o gás anda sempre no mesmo sentido.
6. **De 12 a 22 degraus em 80 a 150 segundos.** Passou disso, são dois filmes.

## O portão dos fatos (antes de gravar a voz)

Nenhuma fala é gravada sem passar por aqui. Voz gravada trava os tempos; consertar depois custa o filme inteiro.

1. Liste **toda afirmação que pode ser falsa**: número, ordem, sentido, causa, nome.
2. Para cada uma, escreva a **fonte** ou a **conta**. "Todo mundo sabe" não é fonte.
3. Escolha a forma da frase que continua certa no caso ruim: "no máximo três", "mais de mil vezes", "em muita geladeira nova".
4. Não achou fonte? **Tire o número** ou troque por outro que você consiga provar.
5. Guarde a tabela em `filmes/<nome>/FATOS.md`. Exemplos prontos: [motor](filmes/motor/FATOS.md) e [geladeira](filmes/geladeira/FATOS.md).

| Afirmação | Fonte ou conta | Como ficou na fala |
|---|---|---|
| 25 explosões por segundo | 3.000 voltas ÷ 60 = 50 por segundo; uma explosão a cada 2 voltas = 25 | "cada pistão leva vinte e cinco explosões por segundo" |

Depois do filme montado, há um segundo portão: em cada fala, alguém que não fez pergunta **"a tela contradiz o que é dito?"**.

## O pedido pronto (troque só o assunto)

```
Quero explicar como funciona: <ASSUNTO>. Público: gente curiosa que nunca abriu um. Use a escada de problemas:

1. Comece pelo EFEITO mais simples que já funciona, em uma frase, com algo que a pessoa já viu ou pegou na mão.
2. Diga por que só isso NÃO serve. Ponha a menor peça que resolve. Só depois diga o nome dela.
3. Cada peça nova tem de resolver o problema que a anterior deixou. Ligue os degraus com "só que…", nunca com "e também".
4. Feche com o sistema inteiro dando uma volta completa e com um número que surpreende, calculado com o que foi mostrado.
5. Termine com uma pergunta de verdade sobre a vida de quem assiste.

Entregue, nesta ordem, e pare para eu aprovar:
a) a escada em tabela: degrau | problema | peça | o que aparece na tela | que problema ela deixa;
b) as falas, de 12 a 22, curtas, para ler em voz alta, com uma ideia cada;
c) a tabela de fatos: cada número, ordem, sentido e causa, com a fonte ou a conta. Marque "não confirmei" no que não achar,
   e reescreva a fala sem isso;
d) o que se move: para cada peça, de que conta sai a posição dela e em que ordem as coisas acontecem.
```

Para virar filme 3D com este kit, acrescente no fim:

```
Depois do meu sim, siga o PLAYBOOK.md deste repositório: grave as falas em filmes/<nome>/roteiro.json, a tabela de fatos em
filmes/<nome>/FATOS.md, me mostre as fotos das peças antes de animar e a folha de quadros antes do render.
```

## Serve sem vídeo?

Serve. A mesma escada dá uma aula, um carrossel, uma página ou a explicação do seu produto para um cliente: cada degrau vira
um slide, com o problema em cima e a peça embaixo.
