# Estado do jogo (23/12/2026)

Noites 1 a 3 jogáveis do começo ao fim, em `jogo/`. Entrega interna: ainda não é para mostrar ao dono.

**Rodar:** `npm ci`, `npm run dev` (ou `npm run build` e `npm run preview`). **Testar:** `npm run testar-regras`, `npm run robos`; com o preview aberto, `node testes/tela.mjs todos misto 7` (estilos: cuidadoso, misto, ruim). As fotos saem em `testes/fotos/` (fora do git).

## Funciona
- Tutorial na noite 1, estante com girar e encaixar, virar/abrir/lupa, pergunta sobre o que foi visto, carimbo de segurar com Desfazer, pechincha, prazo, cartas, taxa, fiado, três ganchos, vitória e derrota, refazer a noite, salvar e recarregar no meio.
- Três formatos (390x844, 844x390, 1440x900), toque e mouse: as três noites completas, sem erro de console, com vitória e com derrota.
- Regras puras com semente: 2.000 campanhas conferidas, nenhuma fala repetida.
- Vitória dos robôs (4.000 partidas cada): aleatório 10%, afobado 24%, cuidadoso 58%, ganancioso 50%, misto 73% (vende cedo só quando falta dinheiro).

## Provisório
- Personagens: bonecos em contraluz, sem expressão no rosto; só cabeça e corpo se mexem.
- Som e música: sintetizados em código. Nunca foram ouvidos por ninguém.

## Problemas conhecidos
- **Diversão não provada.** Só robôs jogaram. Eles mostram que ceder à Íris às vezes compensa, não que alguém hesita.
- Na noite 1 a taxa quase já está paga ao recusar a Íris: ali a tentação é fraca. Ela aperta nas noites 2 e 3.
- Vender cedo com moderação é a melhor estratégia (73% contra 58%): a punição talvez esteja leve.
- O relógio não aperta: o jogador automático fechou a noite 3 bem antes do último trem.
- Velocidade não medida em celular real (aqui só há vídeo por software).
- Objetos grandes tapam parte do rosto do cliente; a placa "Achados e perdidos" tem reflexo sobre as letras; no computador o bilhete da fala cobre o relógio.
- No celular em pé, os recortes para perguntar aparecem sem nome escrito.
- "Texto maior" e "menos movimento" existem, mas não foram conferidos tela por tela.

## Próximo passo
1. Uma pessoa que nunca viu o jogo joga as três noites num celular; observar onde trava e se hesita com a Íris.
2. Ajustar a economia em `src/dados/economia.ts` com isso.
3. Expressões dos personagens, som definitivo, e só então as noites 4 em diante.
