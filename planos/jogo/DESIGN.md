# O Dono Vem Amanhã — design do jogo

> **Decidido em 23/12/2026, depois das pesquisas** (`PESQUISA-DESIGN.md` e `PESQUISA-FERRAMENTAS.md`). Onde este arquivo divergir, vale isto:
> - Nome: "Última Parada" sai (já existem jogos "Last Stop"). Fica **O Dono Vem Amanhã**.
> - O centro é o **prazo**: cada objeto tem etiqueta com data, e o que você vende volta. Vence quem é julgado digno de manter o balcão, na audiência da 15ª noite.
> - Estação do interior do Brasil. Um ofício completo primeiro (Negociante).
> - Phaser 4.3 + TypeScript; objetos e cenário em Blender por script; animação por camadas e código.
> - Prova da arte: `arte/mala.py` gerou `arte/mala-teste`. Aprovada para objetos. Falta provar os **personagens**, que são o maior risco.
> - Ordem: noites 1 a 3 jogáveis e divertidas, depois arte completa, depois as 15 noites.

*Pedido do Giuseppe (23/12/2026): na linha do Probably Stolen, sem ser cópia; dá para perder; design livre do começo ao fim. Ele só quer ver quando parecer **pronto para lançar**: arte, animação, interface e som de primeira linha. Nada de formas simples nem interface de protótipo.*

## O que aproveitar do Probably Stolen (lido em críticas; não joguei)
- Funciona: o balcão como palco, inspeção de objetos (selos, embalagens, falsificações), estoque em grade apertado, aluguel que sobe, meta de comprar a loja, tentação do ilegal, começos diferentes.
- Falha apontada: repetição depois de 20 a 30 dias, falas iguais, pouca história e pouca consequência. É aí que o nosso ganha.
- Não copiar: nome, cenário cyberpunk/estação espacial, personagens, textos, ratos, arte e tela.

## Conceito
Você herda o balcão de achados e perdidos de uma estação noturna onde param trens de lugares fora do mapa. Devolver ao dono dá confiança. Vender dá dinheiro. Tudo na estante é, talvez, de alguém.

## Um dia
1. **Chegada:** o carrinho traz objetos perdidos. Você encaixa cada um na estante em grade (formas de verdade; girar). O que não couber se perde.
2. **Balcão:** pessoas vêm buscar, vender, comprar, pedir favor ou fiscalizar. Você arrasta o objeto ao balcão, usa lupa, luz, balança e abridor, faz perguntas e decide: entregar, recusar, negociar.
3. **Negócio:** o que passou do prazo é seu por lei. Preço por pechincha: a pessoa tem humor, limite e pressa visíveis no rosto. Peças restauradas valem mais. Falsificações existem.
4. **Noite:** contas, cartas com as consequências das decisões, conserto, melhorias, escolha do que vem amanhã.

## Como se perde
Caixa negativo no dia da taxa; confiança zerada; interdição por suspeita alta. **Vence** quem compra o balcão até o 15º dia. A história da mala com o seu nome decide entre os finais.

## O que evita repetição
- 15 dias, com regra nova a cada dia.
- 12 personagens recorrentes escritos à mão, com arcos que reagem ao que você fez; os demais são gerados.
- Três grupos que puxam para lados opostos: Direção, Passageiros e Mercado Noturno.
- Três começos (herdeira, ex-ladrão, relojoeiro) e melhorias que mudam a estratégia.

## Direção de arte
Noite, azulejo verde-azulado, madeira cor de vinho, vapor, luz quente de lampião e vermelho de sinal. Ilustração pintada, com volume, textura, luz e sombra; silhuetas fortes; rostos com expressão. Objetos bonitos de perto, com defeitos **visíveis** na lupa, e não descritos em texto. Interface feita de coisas do lugar: livro-caixa, carimbo, etiqueta, bilhete, relógio da estação, gavetas.

## Barra de "pronto para lançar" (conferir por imagem e vídeo, não por opinião)
- Abertura, menu, salvar, três começos, tutorial jogado, opções (som, música, texto maior, menos movimento), créditos.
- Personagens respiram, piscam, entram, reagem e saem. Objetos têm peso ao arrastar. Carimbo, moedas, papel e gaveta animados. Trem, vapor, chuva e luz vivos ao fundo.
- Música e efeitos próprios, sem direito de terceiros.
- Celular e computador, 60 quadros por segundo na medida, sem erro de script, sem texto cortado.
- Equilíbrio medido por jogadores automáticos: jogo aleatório perde cedo; cuidadoso vence cerca de 6 em 10; ganancioso ganha mais, mas corre risco de verdade; nenhuma estratégia única domina.
- Um revisor que não fez o jogo compara a imagem com jogos à venda e responde: "eu pagaria?". Se não, volta.

## Limites
Sem gastar crédito nem dinheiro sem ok. Sem material com licença incerta. Ele entra quando houver decisão de gosto que muda o jogo, ou custo (ex.: arte paga, loja).
