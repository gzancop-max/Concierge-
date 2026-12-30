# Licenças: de onde vem cada coisa do jogo

Conferido em 28/12/2026, no arquivo de licença de cada pacote instalado (não em página da internet).

## O que é nosso

| O quê | Como foi feito | Onde está a fonte |
|---|---|---|
| Personagens, mãos, objetos, estação, trem, papéis | Modelados e pintados por fórmula, em Blender comandado por script. Nenhum modelo, foto ou textura de terceiros | `jogo/arte/*.py` |
| Sons e música | Gerados por programa nosso, nota a nota. Nenhuma gravação ou amostra de terceiros | `jogo/src/tela/som.ts`, `jogo/arte/som/` |
| Textos, nomes e história | Escritos para o jogo | `jogo/src/dados/` |

## O que é de terceiros e vai dentro do jogo

| O quê | Versão | Licença | O que ela pede |
|---|---|---|---|
| Phaser (motor) | 4.3.0 | MIT | Manter o aviso de autoria |
| eventemitter3 (vem com o Phaser) | 5.0.4 | MIT | Manter o aviso de autoria |
| Letra Alegreya | 5.3.1 | SIL OFL 1.1 | Manter o aviso; não vender a letra sozinha |
| Letra Alfa Slab One | 5.3.1 | SIL OFL 1.1 | Igual; o nome da letra é reservado |
| Letra Caveat | 5.3.1 | SIL OFL 1.1 | Igual |

Todas permitem uso comercial. Os avisos vão junto do jogo, em `jogo/public/licencas.txt`, com atalho nas Opções.

## O que só serve para construir (não vai no jogo)

Vite (MIT), TypeScript (Apache 2.0), Playwright (Apache 2.0), Blender e o módulo `bpy` (GPL), Pillow, NumPy e SciPy.
O Blender é GPL, mas as imagens feitas com ele são de quem as fez.

## Falta conferir antes de publicar

- O nome "O Dono Vem Amanhã" é provisório. Ninguém pesquisou se já existe marca ou jogo com esse nome.
