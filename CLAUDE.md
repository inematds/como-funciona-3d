# CLAUDE.md — como-funciona-3d

- Baixou o kit? Trabalhe na sua cópia, com o seu próprio git. Não é preciso publicar nada para fazer um filme.
- Só para quem mantém `inematds/como-funciona-3d`: autor dos commits `inematds`, publicar = git push.
- **motor/ não conhece o assunto.** Tudo que é do filme mora em `filmes/<nome>/`. `bash testes/rodar.sh <filme>` confere.
- **Roteiro pela escada de problemas** (`METODO.md`) e fatos com fonte em `filmes/<nome>/FATOS.md` antes da voz.
- Tudo é conta pura de `t`: nada de `Math.random()`, relógio ou estado acumulado entre quadros.
- Mudou o fluxo → atualizar "O processo, do início ao fim" do README e o PLAYBOOK.md no mesmo commit.
- Voz e render pesados passam por fila de vaga da máquina quando houver uma.
- Portões: fotos das peças (`prova.mjs <nome>`) antes de animar; folha de quadros antes do render; revisor independente antes de publicar.
