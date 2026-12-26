# Estado do jogo (23/12/2026, segunda etapa)

Noites 1 a 3 jogáveis do começo ao fim, em `jogo/`, agora com personagens de verdade. Entrega interna: ainda não é para mostrar ao dono.

**Rodar:** `npm ci`, `npm run dev` (ou `npm run build` e `npm run preview`). **Testar:** `npm run testar-regras`, `npm run robos`; com o preview aberto, `node testes/tela.mjs todos cuidadoso 259` (vitória), `misto 7` e `ruim 5` (derrotas), e `node testes/rostos.mjs todos` (11 pessoas x 4 caras; acusa objeto ou fala sobre o rosto ou o relógio). Fotos em `testes/fotos/` (fora do git).

## Funciona
- Tutorial, estante, virar/abrir/lupa, pergunta, carimbo com Desfazer, pechincha, prazo, cartas, taxa, fiado, vitória e derrota, refazer a noite, salvar e recarregar.
- **Personagens:** 11 bonecos esculpidos por script (`arte/escultura.py`, `rosto.py`, `personagens.py`), 4 expressões cada. Piscam, respiram, mexem a boca enquanto falam e reagem ao objeto, à lupa, à pergunta e ao carimbo (`src/tela/gente.ts`).
  - Na chegada e na pergunta, quem mente e quem não mente fazem a mesma cara: o rosto não entrega a resposta. O movimento da cabeça ainda é um pouco diferente.
- **Tela:** nos três formatos nada tapa o rosto e a fala não cobre o relógio. Placa sem reflexo. No celular em pé, os recortes têm nome.
- Tela conferida em 390x844, 844x390 e 1440x900: três noites completas com vitória e com derrota, sem erro de console.

## Economia (4.000 partidas por robô)
| Robô | Antes | Agora |
|---|---|---|
| aleatório | 10% | 1% |
| afobado | 24% | 30% |
| cuidadoso (nunca vende cedo) | 58% | 66% |
| misto (vende cedo quando falta dinheiro) | 73% | 63% |
| vende cedo uma vez só, na primeira oferta | não medido | 53% |
| ganancioso | 50% | 0% |

- Noite 1: ao recusar a Íris faltam 8 para a taxa, e ela oferece 45 (55 se insistir). Antes a taxa já estava quase paga.
- Vender cedo rende menos, levanta suspeita conforme o valor e, na noite 2, o dono cobra parte de manhã (a carta diz quanto).
- O fiado agora vale duas vezes, com juros de 30% em vez de 50%.
- Relógio: último trem às 22h48 (noite 2) e 23h06 (noite 3). Quem examina tudo e pergunta a todos perde o último da fila em 61% das partidas.

## Ainda ruim
- **Diversão não provada.** Só robôs jogaram. Os números mostram que a oferta tem preço dos dois lados, não que alguém hesita.
- O ganancioso agora sempre perde por interdição. Talvez esteja duro demais para quem quer jogar sujo.
- Todo cuidadoso termina a noite 1 pendurando a taxa: pode parecer injusto a quem acertou tudo. Observar com gente de verdade.
- Quase toda derrota vem só na terceira noite; o jogador ruim demora a descobrir que perdeu.
- **Celular deitado:** a placa "Achados e perdidos" e o relógio da parede ficam fora do quadro (a hora aparece no alto).
- Celular em pé: a fala cobre o chapéu de quem fala. No computador, abas de chapéu (Íris, Otacílio, Bento) encostam no relógio.
- Personagens: só cabeça e rosto se mexem, sem braços nem mãos. Golas em blocos, costeletas do Bento em bloco, bolinhas da Zulmira irregulares.
- O pisca e a boca foram vistos em fotos; ninguém avaliou o movimento em vídeo.
- Som e música sintetizados, nunca ouvidos por ninguém. Velocidade não medida em celular real.
- "Texto maior" e "menos movimento" não foram conferidos tela por tela.

## Próximo passo
Roteiro do teste e do avaliador separado: `TESTE-COM-PESSOA.md`.
1. Uma pessoa que nunca viu o jogo joga as três noites num celular; observar onde trava e se hesita com a Íris.
2. Ajustar a economia em `src/dados/economia.ts` com isso.
3. Som definitivo, mãos e gestos, e só então as noites 4 em diante.

Refazer um personagem: `cd arte && python3 personagens.py iris [--so=neutro]` e depois `python3 preparar.py gente` (precisa de bpy, numpy, scikit-image e Pillow; uns 10 minutos por pessoa).

## Acabamento visual, a testar (Reel que o Giuseppe mandou em 26/12, @adilet.fndr)
O vídeo mostra um jogo 3D simples ficando com cara de cinema em seis camadas, pedidas uma a uma: cópias em massa de objetos, texturas físicas (PBR), reflexo no chão, brilho das luzes (bloom), luz visível no ar e correção de cor.
- **Servem aqui:** texturas físicas no balcão e nos objetos, brilho só na luminária, poeira na luz e correção de cor por noite (cada noite com um tom).
- **Não agora:** reflexo no chão e cópias em massa; o cenário é um balcão, e reflexo pesa no celular.
- **Como:** uma camada por vez, foto antes e depois, e medir a velocidade num celular. Se não melhorar a leitura do rosto ou pesar, volta atrás. Vem depois do teste com pessoa: beleza não conserta jogo chato.
