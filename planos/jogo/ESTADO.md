# Estado do jogo (28/12/2026, terceira etapa)

**Sete noites jogáveis do começo ao fim, com três finais ilustrados.** Entrega interna: espera a avaliação separada (`AVALIACAO.md`) e gente de verdade jogando.

**Rodar** (em `jogo/`): `npm ci`, `npm run build`, `npm run preview`. **Testar regras:** `npm run testar-regras`, `npm run robos`.
**Testar na tela** (com o preview aberto, `node --experimental-strip-types testes/X.mjs`):
| Teste | Confere |
|---|---|
| `novato.mjs todos` | segue só o que a tela manda na 1ª noite |
| `tela.mjs [em-pe\|deitado\|mesa] [cuidadoso\|misto\|ruim] [semente]` | campanha inteira com dedo ou mouse |
| `noites.mjs [formato] [pontos] [-g]` | cada cliente das noites 4 a 7, com foto; `-g` faz o gesto daquele ponto |
| `telas`, `rotacao`, `recarregar`, `teclado`, `toque`, `rostos` | corte e sobreposição, girar, fechar e voltar, só teclado, sem arrastar, rosto livre |
| `velocidade.mjs`, `som.mjs` | MB baixados e trabalho por quadro; estalo, pico e silêncio |

## Feito
- **Entrada:** tutorial com gesto e uma frase por vez, motivo para todo toque que não vale, esperas puláveis, os dois lados de cada oferta antes de decidir.
- **Noites 4 a 7** (desenho em `NOITES-4-A-7.md`): dois donos para um violino; você compra, com a lista do fiscal na mão; noite sem luz, em que a voz dá um nome e a lanterna mostra o rosto; audiência com o livro do que você fez, e o tio que volta pela mala.
- **Finais:** fica, viaja, mercado. Citam atos da partida e o que foi feito de cada pessoa.
- **Derrota:** o que pesou, quanto custou, um conselho e a noite sugerida para voltar.
- **Acabamento:** mãos com três gestos em 14 pessoas, segunda pessoa ao fundo na disputa e na audiência, luz, céu e chuva próprios de cada noite, relâmpago (desligado em "menos movimento").
- **Som** refeito por script: efeitos, vozes, música por noite e finais. **Ninguém ouviu.**
- **Salvar:** só no aparelho; volta na mesma noite e no mesmo cliente. Partidas da versão de três noites não abrem mais.
- Licenças em `LICENCAS.md` e no jogo, em Opções.

## Medido
| Robô (1.500 partidas) | Vence | Critério |
|---|---|---|
| aleatório | 0% | até 3%: passa |
| cuidadoso | 54% | 50 a 70%: passa |
| misto | 72% | até 75%: passa |
| ganancioso (vende tudo) | 0% | 10 a 35%: **não passa** |
| esperto (vende até a suspeita apertar) | 48% | até 75%: passa |
| perfeito (nunca erra) | 80% | até 75%: **não passa** |

- **Derrotas do misto:** cerca de 85% caem na 7ª noite (critério: até 60%). **Não passa.** As do afobado se espalham.
- Campanha inteira na tela: em pé com vitória, deitado e computador até a derrota da 7ª noite, sem erro no jogo (havia um caminho errado de imagem no final, já corrigido).
- Baixa 3,2 a 3,4 MB até o menu e 4,8 a 5,8 MB com música e som. Trabalho por quadro, com processador 4x mais lento: 1,5 ms em pé e 2,6 ms no computador. **Celular real não medido.**

## Não feito ou não provado
- **Diversão:** só gente jogando prova (`TESTE-COM-PESSOA.md`).
- **Som:** nenhuma nota até alguém ouvir.
- **Safari, iPhone e Firefox:** não testados; só Chromium.
- Economia: ganancioso, perfeito e a concentração na 7ª noite, acima.
- Texto a 150%: falas longas encolhem para caber e rótulos dos carimbos crescem pouco.

## Próximo passo
1. Corrigir o que a avaliação separada der abaixo de 8 e avaliar de novo.
2. Uma pessoa que nunca viu o jogo joga a 1ª noite num celular.

Refazer uma arte: `cd arte`, depois `python3 personagens.py iris`, `maos.py`, `objetos.py` ou `finais.py`, e `python3 preparar.py` (precisa de bpy, numpy, scikit-image e Pillow).
