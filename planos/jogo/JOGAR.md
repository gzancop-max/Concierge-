# Como abrir e jogar (marco de 30/12/2026)

Precisa de Node 22 e Chrome (ou outro navegador baseado em Chromium). Nada é publicado nem enviado: roda só no aparelho.

```
git clone --depth 1 --branch claude/jogo-o-dono-vem-amanha https://github.com/gzancop-max/Concierge-.git
cd Concierge-/jogo
npm ci && npm run build && npm run preview
```
Abra **http://localhost:4173** e toque em "Assumir o balcão". Abrir `dist/index.html` com dois cliques não funciona: precisa do endereço acima.

- **Uma partida:** 7 noites. Fechou no meio? Volta na mesma noite e no mesmo cliente.
- **Ver como celular:** no Chrome, F12 e depois Ctrl+Shift+M; em pé 390 × 844 ou deitado 844 × 390. Recarregue depois de mudar.
- **Se perder:** a tela diz o que pesou e aponta a melhor noite para voltar.
- **Agente sem tela:** com o preview aberto, `node testes/tela.mjs mesa bem 94` joga as 7 noites e deixa as fotos em `testes/fotos/`.

## O que ainda não está em nível de lançamento
1. **Diversão não provada.** Nenhuma pessoa de fora jogou. Avaliador da frota mede clareza e defeito, não vontade de jogar outra noite.
2. **Ninguém ouviu o som.** Só foi medido que não estala, não estoura e obedece aos volumes.
3. **Nenhum aparelho real, Safari, iPhone ou Firefox.** Só Chromium numa máquina sem placa de vídeo.
4. **Letra a 125% e 150% em tela pequena é apertada:** as fichas cobrem parte da estante; "Lista" encosta em "não vender" (5ª e 6ª noites, deitado); a etiqueta do cachorro tem letra perto de 10 px. A última nota de fora para "nada tapado" foi 7,5; o defeito que a segurava foi corrigido, sem nova nota.
5. **Animação simples em alguns pontos:** as pessoas saem deslizando, as rodas do carrinho não giram, a derrota é só papel.
6. **Dificuldade ajustada por robôs, com folga pequena.** A 3ª noite pesa muito conforme o trem escolhido na véspera. A primeira advertência do fiscal ainda compensa para quem vende demais, porque a suspeita cai para 20.
7. **Em parte das derrotas**, as linhas de "O que pesou" explicam menos de 40% do que faltou.
8. **Publicar** é decisão do Giuseppe. A hospedagem precisa comprimir texto (perto de 3,5 MB para começar a jogar; sem isso, 4,8 MB).

## Pacote para página privada (celular)
`npm ci && npm run build` em `jogo/` deixa tudo na pasta `jogo/dist`: **158 arquivos, 14,8 MB** (o maior tem 1,8 MB). A página de entrada é `dist/index.html`.

- Só caminhos relativos e nenhum pedido a outro endereço: letras, imagens e som vão junto.
- Mantenha as pastas `arte/`, `assets/` e `som/` com os mesmos nomes. Não junte tudo num HTML só.
- A página precisa poder ler os próprios arquivos (`fetch` e módulos). Se rodar em moldura isolada, o servidor tem de mandar `Access-Control-Allow-Origin` nos arquivos.
- Se o navegador não deixar guardar, o menu e a pausa avisam. A partida segue na memória e se perde ao fechar a página.
- A moldura deve ocupar a tela toda: o jogo usa o tamanho dela para escolher entre em pé, deitado e mesa.

**Testado** com `testes/moldura.mjs`, que imita essa página: moldura isolada, sem armazenamento e com tudo de fora bloqueado. **Não testado:** a página de verdade no claude.ai, o aplicativo do Claude e um celular real.
