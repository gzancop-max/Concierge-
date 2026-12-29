# Estado do jogo (29/12/2026, décima etapa)

**Sete noites jogáveis do começo ao fim, com três finais ilustrados.** Entrega interna: nove rodadas de avaliação separada feitas e corrigidas (`AVALIACAO.md`); os últimos consertos ainda não foram reavaliados; falta gente de verdade jogando.

**Rodar** (em `jogo/`): `npm ci`, `npm run build`, `npm run preview`. **Testar regras:** `npm run testar-regras`, `npm run robos`.
**Testar na tela** (com o preview aberto, `node --experimental-strip-types testes/X.mjs`):
| Teste | Confere |
|---|---|
| `novato.mjs todos` | segue só o que a tela manda na 1ª noite |
| `tela.mjs [em-pe\|deitado\|mesa] [cuidadoso\|misto\|ruim] [semente]` | campanha inteira com dedo ou mouse |
| `noites.mjs [formato] [pontos] [-g]` | cada cliente das noites 4 a 7, com foto; `-g` faz o gesto daquele ponto |
| `telas`, `rotacao`, `recarregar`, `teclado`, `toque`, `rostos` | corte e sobreposição, girar, fechar e voltar, só teclado, sem arrastar, rosto livre |
| `cantos.mjs [formato]` | letra grande, toque apressado, abrir com carga, pouso sem salto, lupa e recarga na audiência |
| `derrota.mjs [formato\|todos]` | fecha cada uma das 7 noites sem dinheiro e chega à derrota |
| `velocidade.mjs`, `som.mjs` | MB baixados e trabalho por quadro; estalo, pico e silêncio |

## Feito
- **Entrada:** tutorial com gesto e uma frase por vez, motivo para todo toque que não vale, esperas puláveis, os dois lados de cada oferta antes de decidir.
- **Noites 4 a 7** (desenho em `NOITES-4-A-7.md`): dois donos para um violino; você compra, com a lista do fiscal na mão; noite sem luz, em que todos são o mesmo vulto, a voz dá um nome e a lanterna mostra um rosto só; audiência em que nem tudo o que o fiscal pergunta aconteceu, com o livro aberto uma vez só, e o tio que volta pela mala.
- **Finais:** fica, viaja, mercado. Citam atos da partida e o que foi feito de cada pessoa.
- **Derrota:** o que pesou, quanto custou, um conselho e a noite sugerida para voltar.
- **Acabamento:** mãos com três gestos em 14 pessoas, segunda pessoa ao fundo na disputa e na audiência, luz, céu e chuva próprios de cada noite, relâmpago (desligado em "menos movimento").
- **Som** refeito por script: efeitos, vozes, música por noite e finais. **Ninguém ouviu.**
- **Salvar:** só no aparelho; volta na mesma noite e no mesmo cliente. Partidas da versão de três noites não abrem mais.
- Licenças em `LICENCAS.md` e no jogo, em Opções.

## Medido
| Robô (40.000 partidas) | Vence | Critério |
|---|---|---|
| aleatório | 0% | até 3%: passa |
| cuidadoso | 53% | 50 a 70%: passa |
| misto | 72% | até 75%: passa |
| ganancioso (vende tudo) | 13% | 10 a 35%: passa |
| esperto (vende até a suspeita apertar) | 46% | até 75%: passa |
| perfeito (nunca erra) | 74% | até 75%: passa, no limite |

- A margem do sorteio é de cerca de 0,25 ponto. O critério não foi mudado para caber.
- **Derrotas:** o afobado tem 59% das derrotas na 3ª noite (limite: 60%, passa raspando); o misto, menos da metade.
- **Campanha inteira jogada na tela:** vitória nos três formatos, sem erro. Derrota conferida nas 7 noites e nos 3 formatos.
- **Peso:** 3,0 a 4,0 MB até o menu; 3,3 a 3,5 MB até poder jogar, com o texto comprimido como em qualquer hospedagem (4,7 a 4,8 MB sem comprimir). O resto chega durante o jogo.
- **Trabalho por quadro**, com processador 4x mais lento: 3,0 ms em pé e 3,4 ms no computador. **Celular real não medido.**

## Não feito ou não provado
- **Diversão:** só gente jogando prova (`TESTE-COM-PESSOA.md`).
- **Som:** nenhuma nota até alguém ouvir.
- **Safari, iPhone e Firefox:** não testados; só Chromium.
- **A 3ª noite depende do trem que a pessoa escolhe na véspera.** Quem nunca vende antes do prazo perde ali 46% das vezes com o cargueiro e 3% com o expresso; quem vende uma coisa no aperto perde 18% com o cargueiro. A tela agora diz qual rende pouco. Se isso parece escolha difícil ou azar, só gente jogando diz.
- **Robô mede conta, não gosto.** O perfeito e o afobado passam com pouca folga; gente jogando é que vai dizer se está difícil demais.

## Próximo passo
1. Décima avaliação de Animação, de Tensão e justiça e de "nada tapado", os três pontos ainda abaixo de 8, com avaliadores novos, na versão já corrigida.
2. Uma pessoa que nunca viu o jogo joga a 1ª noite num celular.

Refazer uma arte: `cd arte`, depois `python3 personagens.py iris`, `maos.py`, `objetos.py` ou `finais.py`, e `python3 preparar.py` (precisa de bpy, numpy, scikit-image e Pillow).
