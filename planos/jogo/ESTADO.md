# Estado do jogo (31/12/2026, décima nona etapa)

**Sete noites jogáveis do começo ao fim, com três finais ilustrados.** Entrega interna: dezessete rodadas de avaliação separada feitas e corrigidas (`AVALIACAO.md`); os últimos consertos ainda não foram reavaliados; falta gente de verdade jogando.

**Jogar e o que falta para lançar:** `JOGAR.md`.
**Rodar** (em `jogo/`): `npm ci`, `npm run build`, `npm run preview`. **Testar regras:** `npm run testar-regras`, `npm run robos`.
**Testar na tela** (com o preview aberto, `node --experimental-strip-types testes/X.mjs`):
| Teste | Confere |
|---|---|
| `novato.mjs todos` | segue só o que a tela manda na 1ª noite |
| `ofertas.mjs [formato] [visitas]` | nas 7 noites, o que o cliente quer está à vista e se pega com um toque, de 100% a 150%, com e sem dicas |
| `tela.mjs [em-pe\|deitado\|mesa] [bem\|cuidadoso\|misto\|ruim] [semente]` | `bem 94` vence, os outros costumam perder; joga a campanha na tela e repete cada jogada nas regras: a gaveta tem de bater |
| `parado.mjs [formato] [visita]` | jogador parado: nenhuma dica que aparece sozinha tapa algo, em 54 visitas e 6 carrinhos das 7 noites, de 100% a 150% |
| `dicas.mjs [formato\|todos]` | seguir a mão com mouse ou dedo faz a lupa ler a marca; lupa solta depressa avisa; dois objetos iguais têm nome diferente na dica; a mão não tapa nome de botão nem rótulo de carimbo |
| `pressa.mjs [formato]` | bater sem parar, ou segurar o toque ou o Enter, não pula fechamento, cartas, derrota nem final, e não apaga a partida |
| `seguir.mjs [formato]` | faz a dica na hora em que ela aparece, em 18 situações incomuns; girar quatro vezes no mesmo lugar |
| `moldura.mjs dist 4330` e `sem-guardar.mjs` | serve o pacote como uma página isolada, sem armazenamento; perder e voltar a uma noite funciona assim. Com `MOLDURA=1 PORTA=4330`, `tela.mjs` e `novato.mjs` jogam lá dentro |
| `teclas.mjs [visitas]` | noites 4 a 7 só com o teclado: tudo se alcança e se decide |
| `noites.mjs [formato] [pontos\|tudo] [-g] [grande]` | cada cliente das noites 4 a 7, com foto; `-g` faz o gesto daquele ponto; `grande` usa letra a 150% |
| `telas`, `rotacao`, `recarregar`, `teclado`, `toque`, `rostos` | corte e sobreposição, girar, fechar e voltar, só teclado, sem arrastar, rosto livre |
| `cantos.mjs [formato]` | letra grande, toque apressado, abrir com carga, pouso sem salto, lupa e recarga na audiência |
| `derrota.mjs [formato\|todos]` | fecha cada uma das 7 noites sem dinheiro e chega à derrota |
| `velocidade.mjs`, `som.mjs` | MB baixados e trabalho por quadro; estalo, pico e silêncio |

## Feito
- **Entrada:** tutorial com gesto e uma frase por vez, motivo para todo toque que não vale, esperas puláveis, os dois lados de cada oferta antes de decidir.
- **Noites 4 a 7** (desenho em `NOITES-4-A-7.md`): dois donos para um violino; você compra, com a lista do fiscal na mão; noite sem luz, em que todos são o mesmo vulto, a voz dá um nome e a lanterna mostra um rosto só; audiência em que nem tudo o que o fiscal pergunta aconteceu, com o livro aberto uma vez só, e o tio que volta pela mala.
- **Finais:** fica, viaja, mercado. Citam atos da partida e o que foi feito de cada pessoa.
- **Derrota:** o que pesou, quanto custou, a noite em que nasceu, um conselho que segue a maior perda e a noite sugerida para voltar.
- **Acabamento:** mãos com três gestos em 14 pessoas, segunda pessoa ao fundo na disputa e na audiência, luz, céu e chuva próprios de cada noite, relâmpago (desligado em "menos movimento").
- **Som** refeito por script: efeitos, vozes, música por noite e finais. **Ninguém ouviu.**
- **Salvar:** só no aparelho; volta na mesma noite e no mesmo cliente. Partidas da versão de três noites não abrem mais; as de 8 versões seguintes abrem e seguem (conferido em 31/12, 67 partidas).
- Licenças em `LICENCAS.md` e no jogo, em Opções.

## Medido
| Robô (40.000 partidas) | Vence | Critério |
|---|---|---|
| aleatório | 0% | até 3%: passa |
| cuidadoso | 52,5% | 50 a 70%: passa |
| misto | 71% | até 75%: passa |
| ganancioso (vende tudo) | 10,2% | 10 a 35%: passa raspando |
| esperto (vende até a suspeita apertar) | 63% | até 75%: passa |
| perfeito (nunca erra) | 74,9% | até 75%: passa, no limite |

Três jeitos de jogar, na conferência das regras (1.500 partidas cada): lendo tudo certo, 66%; ignorando as regras das noites 4 a 7, 17%; dizendo sim a tudo, 2%. Quem lê tudo, acha o que está na lista do fiscal e ainda vende duas coisas para Íris vence perto de 80% (medido por um avaliador).

- A margem do sorteio é de cerca de 0,25 ponto. O critério não foi mudado para caber.
- **Derrotas:** o afobado tem 59% das derrotas na 3ª noite e o misto, 52% na 7ª (limite: 60%).
- **Campanha inteira jogada na tela:** vitória nos três formatos, sem erro. Derrota conferida nas 7 noites e nos 3 formatos.
- **Peso:** 3,0 a 4,0 MB até o menu; 3,3 a 3,5 MB até poder jogar, com o texto comprimido como em qualquer hospedagem (4,7 a 4,8 MB sem comprimir). O resto chega durante o jogo.
- **Trabalho por quadro**, com processador 4x mais lento: 3,0 ms em pé e 3,4 ms no computador. **Celular real não medido.**

## Não feito ou não provado
- **Diversão:** só gente jogando prova (`TESTE-COM-PESSOA.md`).
- **Som:** nenhuma nota até alguém ouvir.
- **Safari, iPhone e Firefox:** não testados; só Chromium.
- **A 3ª noite depende do trem que a pessoa escolhe na véspera.** Quem nunca vende antes do prazo perde ali 40% das vezes com o cargueiro e 2% com o expresso; quem vende uma coisa no aperto perde 13% com o cargueiro. A tela agora diz qual rende pouco. Se isso parece escolha difícil ou azar, só gente jogando diz.
- **Robô mede conta, não gosto.** O perfeito, o ganancioso e o afobado passam com pouca folga; gente jogando é que vai dizer se está difícil demais.

## Próximo passo
1. Uma nota de fora para "nada tapado" (A2) depois do último conserto: levou 7,5 na 17ª rodada, e o defeito que segurava a nota foi corrigido. A derrota que ensina (J4) passou, com 8.
2. Uma pessoa que nunca viu o jogo joga a 1ª noite num celular.

Refazer uma arte: `cd arte`, depois `python3 personagens.py iris`, `maos.py`, `objetos.py` ou `finais.py`, e `python3 preparar.py` (precisa de bpy, numpy, scikit-image e Pillow).
