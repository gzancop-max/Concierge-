# Pesquisa e decisões de design (23/12/2026)

**Decisão principal:** manter a estação e o balcão, trocar o motor. O jogo gira em torno do **prazo**: tudo na estante tem etiqueta com data, e o dono pode aparecer antes ou depois de você vender. Nome recomendado: **O Dono Vem Amanhã**.

**Base e limites.** Li a loja, 6 imagens oficiais, críticas, posts do criador e 20 análises da Steam (as 10 positivas e 10 negativas em destaque, em inglês; não é amostra representativa). **Não joguei nada e não assisti a nenhum vídeo.** O Reddit não abriu; não achei entrevista formal com o criador, só textos dele; a crítica da Softpedia bloqueou a leitura. Palestras: li resumos, não vi as gravações. **[E]** = estimativa ou decisão minha, a testar.

## 1. Os cinco prazeres e a nossa versão

O jogo saiu em 28/10/2026, da Questing Goose, com a tinyBuild ([Wikipedia](https://en.wikipedia.org/wiki/Probably_Stolen)). Passou de [1 milhão de cópias, segundo o estúdio](https://steamstore-a.akamaihd.net/news/externalpost/steam_community_announcements/1848664643346998). O criador diz que a versão antiga prendia quem jogava, mas pouca gente queria experimentar antes da reforma visual ([texto dele](https://steamstore-a.akamaihd.net/news/externalpost/steam_community_announcements/1850460853003344)). Lição: **a arte vende a primeira partida; o sistema segura as outras.**

| Prazer | Evidência | Nosso jeito |
|---|---|---|
| Virar perito | "a primeira vez que senti ter ganho uma habilidade" ([Bonus Action](https://bonus-action.com/review/probably-stolen-review-a-highly-addictive-cyberpunk-shop-sim-that-is-probably-legal/)) | Saber ler **uso**: de quem é a coisa, não só se é falsa. O caderno só registra o que você viu |
| Arrumar o estoque | Destacado por [Player.One](https://www.player.one/probably-stolen-space-station-shopkeeping-sim-became-steam-sensation-heres-why-164681) | Estante de madeira com vizinhança: úmido estraga papel, relógio perto de ímã para |
| Tentação | Água tóxica vendida por desespero, e vergonha real ([análise, 132 h](https://steamcommunity.com/app/4348910/positivereviews/?browsefilter=toprated)) | Vender antes do prazo. A vítima tem rosto e volta |
| Crescer do nada | "mais um dia", 162 h ([mesma página](https://steamcommunity.com/app/4348910/positivereviews/?browsefilter=toprated)) | Cada melhoria muda uma regra, não uma porcentagem |
| Ofício próprio | [12 especializações](https://www.dualshockers.com/probably-stolen-review-a-repetitive-futuristic-shopkeeping-simulator/) | Três ofícios com vitória própria: Zelador, Negociante, Atravessador |

**Livre:** balcão, grade, lupa, pechincha, facções, taxa crescente.
**Evitar, por ser a cara deles:** pixel art roxa e verde-água; janela central com cliente de frente; grade escura embaixo ao centro; botões verde e vermelho sobre ela; cartaz "Wanted" 3×3; saco de dormir laranja; guia de identificação de "augs"; arma no balcão; "comprar a loja do senhorio" como meta.
**Composição nossa:** balcão em três quartos, cliente à esquerda, plataforma viva atrás, estante física à direita, objeto grande no centro.

## 2. Reclamações e solução

| Reclamação | Solução concreta |
|---|---|
| Falas repetidas ([DualShockers, 6,5](https://www.dualshockers.com/probably-stolen-review-a-repetitive-futuristic-shopkeeping-simulator/)) | Nenhuma fala repete na campanha. Fala gerada = motivo + objeto + humor + memória. Teste automático acusa repetição |
| Depois de achar a fonte de renda, vira tarefa; o aluguel deixa de pesar ([análises de 13,6, 24,4 e 27,8 h](https://steamcommunity.com/app/4348910/negativereviews/?browsefilter=toprated)) | Saturação: 2ª venda do mesmo tipo na noite −15%, 3ª −30%. Acaba em 15 noites, sem platô |
| Final é só "você venceu"; escolhas somem (13,6 h) | Audiência final com pessoas e objetos que passaram por você |
| Dinheiro compra reputação com todos os lados (78,5 h) | Confiança não se compra. Ajudar um grupo fecha uma porta do outro |
| História igual em toda partida, clientela aleatória (34,1 h) | Inverter: elenco sorteia 8 de 12 arcos; a clientela é **prevista** no quadro da véspera, e você escolhe um dos 2 trens |
| Clientes pedem o que você não vende (13,4 h) | O trem escolhido define 70% dos pedidos |
| Excesso de sistemas no começo ([Gamescreed](https://www.gamescreed.com/reviews/probably-stolen-cyberpunk-shopkeeper-sim-review)) | Uma regra por noite |
| Janelas cobrem clientes e avisos ([Kotaku](https://kotaku.com/cyberpunk-shopkeeping-sim-probably-stolen-is-a-surprise-steam-hit-thats-as-good-as-everyone-says-2001000023)) | Zero janela flutuante; cada coisa tem lugar fixo |
| Só salvava ao dormir (Gamescreed); corrigido em [dezembro](https://steamstore-a.akamaihd.net/news/externalpost/steam_community_announcements/1852363463755242), só sem fila | Salvar após cada cliente |
| Botão verde dispensa troca sem querer (51,3 h) | Carimbo de segurar 0,4 s; desfazer até a pessoa sair |

**Lições dos parentes**
- **Papers, Please:** mecânica primeiro, narrativa depois; não mostre o que o jogador pode fazer ([Pope](https://reason.com/2013/09/26/papers-please-politics-in-games-and-the/)). Não dê aviso quando alguém já está falando ([análise de design](https://www.gamedeveloper.com/design/designing-the-bleak-genius-of-i-papers-please-i-)).
- **Potion Craft:** pechinchar era sempre melhor, e virou tédio ([discussão](https://steamcommunity.com/app/1210320/discussions/0/4197887985815602584)). A nossa custa tempo e pode ofender.
- **Moonlighter:** testar preço até o rosto certo vira rotina ([análise, 4,9 h](https://steamcommunity.com/app/606150/negativereviews/?browsefilter=toprated)). Aqui cada pessoa tem limite próprio.
- **Recettear:** falhar custa a partida, mas algo fica ([análise](https://www.gamedeveloper.com/design/saving-the-world-through-profit-recettear-an-item-shop-s-tale-analysis-)). Aqui ficam o caderno e as histórias descobertas, nunca bônus de dinheiro.
- **Potionomics:** pechincha deve imitar conversa ([entrevista](https://www.gamedeveloper.com/road-to-igf-2023/how-potionomics-turned-price-haggling-into-a-card-game)). Argumentos nascem do que você **viu**.
- **Strange Horticulture:** mapa e gavetas físicos, detalhes para quem repara, e um gato que todos amaram ([criador](https://gamedeveloper.com/design/deep-dive-strange-horticulture)). Aqui, um cachorro que chegou no carrinho e ninguém buscou.
- **Backpack Hero e Battles:** vizinhança faz da arrumação um quebra-cabeça ([Destructoid](https://www.destructoid.com/reviews/review-backpack-hero/)). Usar só cinco efeitos.
- **Dave the Diver:** pop-ups eram pulados; personagens ensinando funcionou ([Famitsu, GDC 2024](https://www.famitsu.com/news/202403/24337967.html)).
- **No, I'm not a Human:** sortear a ordem com as mesmas falas não dá replay ([análise, 17,7 h](https://steamcommunity.com/app/3180070/negativereviews/?browsefilter=toprated)).
- **That's Not My Neighbor:** o erro só aparece no fim da rodada, e isso cria paranoia ([Dot Esports](https://dotesports.com/indies/news/how-to-play-thats-not-my-neighbor)). Aqui, na carta da manhã.
- **Death and Taxes:** sem pressão nem meta, a escolha perde peso ([análise, 1,8 h](https://steamcommunity.com/app/1166290/negativereviews/?browsefilter=toprated)).
- **Pawnbroker Simulator:** poucos itens e nenhuma razão para expandir ([análises](https://steamcommunity.com/app/3997360/negativereviews/?browsefilter=toprated)). Mínimo de 60 objetos-base e espaço sempre apertado.
- **Lost But Found:** melhorias ocupavam a mesa e tudo era comprado até o dia 7 ([análises](https://steamcommunity.com/app/3204250/negativereviews/?browsefilter=toprated)). Melhoria fica na parede; só dá para comprar 3 de 9.

## 3. Os três ciclos [E]

**30 segundos:** o sino toca → a pessoa pede → você puxa o objeto da estante → vira, abre, aproxima a lupa → **uma pergunta** baseada no que viu → carimba → ela reage. Cada ação gasta minutos do relógio da estação.

**Noite (8–10 min):** carrinho e encaixe (1,5) → 4 a 7 atendimentos (6) → fechamento: taxa, uma melhoria ou um conserto, escolha do trem (1,5) → carta da manhã.

**Campanha (2 a 2,5 h):** noites 1–4 aprender; 5–9 escolher um ofício; 10–14 pagar pelo que fez; 15 audiência.

**Por que "mais uma noite":** toda noite termina com três ganchos visíveis: um prazo que vence amanhã, uma pessoa que prometeu voltar e o trem que você escolheu. Os três na mesma tela.

## 4. Economia inicial

Moeda: réis de estação (R). Rodei um modelo grosseiro em Python (2.000 campanhas por estilo, taxa de acerto inventada). **Quem valida são os robôs do jogo real**; a pechincha rodada a rodada e as vizinhanças não estão no modelo.

| Item | Valor |
|---|---|
| Caixa / confiança / suspeita iniciais | 150 / 50 / 0 |
| Taxa por noite `d` | 25 + 3d (28 na 1ª, 70 na 15ª; total 735) |
| Atendimentos | noites 1–2: 4; 3–5: 5; 6–10: 6; 11–15: 7 |
| Mistura | 40% reclamantes, 30% compradores, 20% vendedores, 10% história ou fiscal |
| Valores-base dos objetos | 25, 35, 45, 60, 60, 80, 110, 160 |
| Prazo | 3 noites; 5 com documento; animal nunca é vendido |
| Gratificação por devolver | 8 + 12% do valor |
| Entrega errada | −7 confiança, −25% do valor |
| Golpista recusado / dono atendido | +1 / +2 confiança |
| Venda antes do prazo | paga 120%; +9 suspeita; 30% de chance de o dono aparecer (−5 confiança e uma cena) |
| Suspeita | −4 por noite; fiscal nas noites 5, 9, 12 e 14, se ela for ≥ 25; chance de flagrante = suspeita em % |
| Flagrante | multa de 40 + suspeita, −10 confiança; interdição com suspeita ≥ 85, ou 100 a qualquer hora |
| Compra de vendedor | pedem perto de 55% do valor; 28% das peças têm problema |
| Conserto | custa 10 e uma vaga na bancada; +25% do valor. Conserto errado: −30% |

**Grade:** 6×5 no início, com 6 casas perdidas para uma viga. Objetos de 1 a 6 casas; cabem cerca de 8. Cada ampliação dá +2 objetos (80, 120, 160). Vizinhanças: úmido×papel, ímã×relógio, pesado sobre frágil, par junto (+10%), planta perto da lâmpada.

**Pechincha.** Limite oculto do comprador:
`L = V × estado × (0,85 + 0,08×interesse) × (1 + 0,05 se confiança ≥ 70) × acaso(0,95–1,05)`
Estado: 0,5 a 1,25. Interesse: 0 a 3. Abre oferecendo 0,65 L. Paciência: 3.
- Pedido ≤ L: aceita. Até 1,15 L: sobe metade da distância até L e perde 1 de paciência. Acima: perde 2.
- Mostrar uma prova que você achou: L +8%, no máximo duas vezes. Esconder um defeito: 35% de ser notado agora; se não, volta em carta.
- Cada rodada gasta 4 minutos, e a fila perde paciência. Vender pelo primeiro preço dá +1 confiança. Assim, pechinchar **não** é sempre melhor.
- Para comprar, a fórmula inverte: mínimo do vendedor = 0,40 a 0,60 V, menor com pressa.

**Rosto (pedido ÷ L):** até 0,85, sorri rápido e já pega a carteira; 0,85–1, olha o objeto e respira; 1–1,15, aperta a boca e olha o relógio; acima, recua e fecha a bolsa. Cada recorrente troca um sinal: Teodoro sorri justamente quando perde. O caderno desenha o que você já viu.

**Contra bola de neve** ([saídas conhecidas](https://gamedeveloper.com/design/designer-s-notebook-positive-feedback)): saturação, três vitórias e taxa crescente.

**Vitória na 15ª audiência:** renovar a concessão. A caução é 700; cai para 595 com confiança ≥ 65 e 490 com ≥ 80.

| Estilo no modelo | Vence | Fim típico |
|---|---|---|
| Aleatório | 0% | Cai na 5ª ou 6ª noite |
| Zelador (quase só devolve) | 56% | 624 em caixa, confiança 73 |
| Cuidadoso misto | 53% | 631, confiança 66 |
| Negociante | 66% | 832, confiança 48 |
| Atravessador | 38% | 1.142, mas 56% perde por confiança ou interdição |
| Mestre (95% de acerto) | 93% | 1.023, confiança 93 |

Está perto da meta "cuidadoso vence 6 em 10". Metas extras: Zelador, 20 donos atendidos; Negociante, 1.200 em caixa; Atravessador, 6 vendas proibidas sem interdição.
**Modos:** História (taxa −25%), Normal, Aperto (taxa +15%, sem desfazer).

## 5. Quinze defeitos que se veem

Interpretei como 15 exemplos distribuídos por tipo. Regra: **sempre visível no desenho, nunca só em texto**, com uma pista a olho nu e outra na ferramenta. São regras do nosso mundo, não guia de perícia.

| Objeto | O que se vê | Significa |
|---|---|---|
| Relógio de bolso | Letras da marca com espessuras diferentes | Mostrador refeito |
| Relógio de pulso | Pulseira gasta no 3º furo; dono de pulso grosso | Não é dele |
| Aliança | Gravação nítida sobre ouro todo riscado | Gravada ontem |
| Colar de pérolas | Furo descascado mostra vidro | Imitação |
| Câmera | Lente com fungo em teia, contra a luz | −40%, tem conserto |
| Rádio | Parafusos novos em caixa velha | Falta peça dentro |
| Mala | Sombra clara de etiqueta arrancada | Teve outro dono |
| Mala | Interior mais raso que o exterior | Fundo falso |
| Santo de madeira | Furos de cupim só na frente, todos iguais | Envelhecido à broca |
| Porcelana | Linha que brilha sob a lâmpada | Colada |
| Nota de dinheiro | Marca-d'água impressa, igual dos dois lados | Falsa |
| Livro raro | Folha de rosto mais branca que as outras | Página trocada |
| Boneca | Um olho de tom diferente | Consertada; dona reconhece |
| Violino | Rachadura segue sob o verniz novo | Defeito escondido |
| Casaco | Botões abotoam para o lado oposto ao dono alegado | Pista para perguntar, não prova |

Pulseira e botões são **indícios** e pedem outra confirmação: dedução, não truque.

## 6. Elenco

Oito aparecem por campanha; Zulmira, Anselmo, Íris e Vicente, sempre.

**1. Zulmira, faxineira.** Quer se aposentar com o nome limpo. *Segredo:* há 20 anos guarda o que os donos não deviam reaver. *Fala:* seca, por comparação doméstica. *Arco:* entrega a chave do depósito ou depõe contra você.
- "Pisa ali não, que tá molhado. Ali também."
- "Moço que chora sem procurar lenço, eu desconfio."
- "Seu tio anotava tudo. Menos o que precisava."

**2. Anselmo Prata, fiscal.** Quer uma promoção. *Segredo:* perdeu aqui um documento que o compromete. *Fala:* educado, nunca termina a ameaça. *Arco:* vira aliado incômodo ou fecha o balcão.
- "Não é inspeção. Se fosse, eu teria trazido a pasta."
- "Vinte e três etiquetas, vinte e dois objetos. Pode contar de novo, eu espero."
- "Gosto do senhor. Por isso vim à paisana."

**3. Íris Quaresma, compradora do Mercado.** Quer um broche específico. *Segredo:* ela mesma o vendeu. *Fala:* rápida, dá preço antes de bom-dia. *Arco:* ofertas cada vez piores de recusar.
- "Quarenta. Bom dia."
- "Não me conta a história. História encarece."
- "Se aparecer um broche de andorinha, você não me ligou. Eu que passei."

**4. Vicente, seu tio, dono anterior.** Quer que você vá embora. *Segredo:* trocou o próprio nome pelo balcão. *Fala:* em bilhetes e, no fim, em pessoa. *Arco:* herói ou devedor, conforme o que você guardou.
- "Gaveta três emperra. Levanta e puxa."
- "Vendi uma coisa só fora do prazo. Foi o bastante."
- "Você arrumou a estante melhor que eu. Que pena."

**5. Otacílio, viúvo.** Pergunta toda noite por um guarda-chuva. *Segredo:* sabe que ele nunca se perdeu. *Fala:* cerimonioso, pede licença. *Arco:* companhia, ou um guarda-chuva qualquer que o faz parar de vir.
- "Boa noite. Hoje também não, imagino."
- "É preto. Eu sei, são todos."
- "Se der trabalho eu volto amanhã. Eu volto de qualquer jeito."

**6. Nico, 13, vende café.** Quer viajar sozinho. *Segredo:* pega coisas do carrinho antes de você. *Fala:* emenda assuntos. *Arco:* aprendiz ou ladrão competente.
- "Café? Tá fraco, mas tá quente, e quente já é metade."
- "Eu não peguei. E se peguei foi antes de ser seu."
- "O trem das duas tem um cara que paga em botão. Botão bom."

**7. Ruth Maldonado, cantora.** Empenha o acordeão às terças. *Segredo:* perdeu a voz, dubla. *Fala:* ri de si. *Arco:* última apresentação na plataforma, se o acordeão ainda existir.
- "Guarda ele de pé. Deitado ele ronca."
- "Quinta eu busco. Quinta-feira, não me pergunta de qual semana."
- "Aplauso eu tenho. Troco é que tá faltando."

**8. Teodoro, golpista.** Quer ser pego por alguém à altura. *Segredo:* um dos pedidos dele é verdadeiro. *Fala:* detalha demais. *Arco:* ensina truques ou perde a única coisa que era sua.
- "Uma pasta marrom. Marrom-escura. Digamos, do marrom que o senhor tiver."
- "Na outra vez eu era meu irmão. Hoje sou eu."
- "Essa é minha mesmo. Olha que situação."

**9. Dalva, enfermeira da noite.** Procura donos de coisas de quem morreu. *Segredo:* furta remédio para um paciente. *Fala:* frases curtas, cansadas. *Arco:* você encobre, denuncia ou acha o dono do frasco.
- "Tenho seis minutos. Cinco, na verdade."
- "Ele pediu os óculos. Não vai ler nada, mas pediu."
- "Não anota esse frasco. Ou anota, vai. Tô cansada de decidir."

**10. Caetano Brum, restaurador.** Quer uma obra lembrada. *Segredo:* fez metade das falsificações da cidade. *Fala:* técnica, vaidosa. *Arco:* conserta de graça enquanto você não reconhece a mão dele.
- "Quem colou isto tinha pressa e cola ruim. Nessa ordem."
- "Falso é uma palavra grossa. Eu diria recente."
- "Bonito, né? Digo, para quem fez."

**11. Irmã Celeste, do abrigo.** Pede os agasalhos vencidos. *Segredo:* vende alguns para pagar a luz. *Fala:* alegre, cobra sem parecer. *Arco:* a noite fria mostra quem ficou sem casaco.
- "Vim só dar um oi. E buscar seis casacos."
- "Deus lhe pague. Mas se quiser adiantar, eu aceito."
- "Vendi dois, sim. Abrigo no escuro ninguém acha."

**12. Jurema, maquinista.** Quer saber por que uma parada saiu do mapa. *Segredo:* foi ela que não parou. *Fala:* em horários e quilômetros. *Arco:* leva alguém de volta na noite 14, ou segue sem parar.
- "Três minutos de atraso. Culpa minha, dois."
- "No quilômetro noventa tem luz acesa. Não devia."
- "Se eu parar lá, alguém desce. Se eu não parar, também."

## 7. Uma regra por noite

1. Etiqueta e devolução: um objeto, um dono. 2. Lupa; surge quem mente. 3. Vence o primeiro prazo: vender. 4. Pechincha. 5. Primeira fiscalização. 6. Comprar de vendedores; falsificações. 7. Bancada de conserto. 8. Dois donos dizem a verdade sobre a mesma coisa. 9. Queda de luz: só lanterna; fiscal. 10. Mercado Noturno aberto; fundo falso. 11. Noite fria: agasalho vale o triplo ou salva alguém. 12. Lista de busca: guardar, entregar ou avisar. 13. Voltam as coisas que você vendeu, nas mãos de outros. 14. Trem sem horário; última fiscalização. 15. Audiência: cada testemunha é consequência sua.

A regra nova chega como **objeto ou pessoa**, nunca como aviso durante uma conversa.

## 8. Tutorial jogado: três minutos

Princípios de George Fan: fazer em vez de ler, até oito palavras por vez, ajudar só quem erra ([resumo da palestra](https://gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan)).

- **0:00** Chuva, estação escura. Só o interruptor brilha. Clique: a luz revela o lugar.
- **0:15** O carrinho bate no balcão. Um guarda-chuva sai para fora; você arrasta até a estante. Uma mala só cabe girada.
- **0:50** Dalva pede um guarda-chuva. Há dois pretos. Um tem iniciais no cabo; o jogador vira o objeto e descobre.
- **1:30** Carimbo: segurar. A gratificação cai na gaveta. Atrás dela, Otacílio olha o outro: "Também não é o meu."
- **1:50** Teodoro descreve a mala errado. Tocar na etiqueta vira pergunta; ele se contradiz.
- **2:30** Íris oferece 40 por algo que vence só amanhã. Nada impede.
- **3:00** Apaga a luz. A etiqueta da mala tem o seu nome. Título.

Parado por 8 s: gesto de Zulmira; mais 8 s: uma frase. "Pular" sempre visível.

## 9. O que é "acabamento"

- **Telas:** abertura, menu vivo que muda com o progresso, três partidas salvas, nova campanha, pausa, opções, caderno, fechamento, cartas, derrota própria para cada causa, finais, galeria, créditos.
- **Transições:** nenhuma tela preta seca. Trem passando, persiana, página virando, até 0,6 s e puláveis. Meta: do toque ao jogo em menos de 5 s.
- **Toque:** resposta em até 100 ms; objeto levanta, inclina, pesa e assenta com som do material. Animação, som e partículas somam na sensação ([resumo de "Juice it or lose it"](https://roblog.co.uk/2024/03/juicy-games/)), mas exagero tira imersão. Tremor só em três momentos: carimbo de interdição, trem, queda de peça.
- **Som:** cada material tem pegar e soltar; música muda com a hora.
- **Opções:** volumes separados, velocidade do texto, tremor, partículas, teclas, idioma, tela cheia, apagar dados.
- **Acessibilidade:** texto mínimo de 18 px no PC em 1080p e ampliação até 200% ([XAG 101](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101)); efeitos de movimento desligáveis ([XAG 117](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117)); nada só por cor; fonte simples; clicar-e-clicar no lugar de arrastar; relógio pausável; legenda de som; lupa com contraste.
- **Confiabilidade:** nenhum beco sem saída. Travamentos de missão dominam as queixas em destaque de [Lost and Found Co.](https://steamcommunity.com/app/2101390/negativereviews/?browsefilter=toprated), que também irritou com cenas demais. Cena aqui: até 20 s, sempre pulável.
- **Honestidade:** nada de "em breve" no menu; isso custou caro a Probably Stolen. Conteúdo de IA visto pelo jogador precisa ser declarado na Steam ([PC Gamer](https://www.pcgamer.com/software/ai/steam-updates-ai-disclosure-form-to-specify-that-its-focused-on-ai-generated-content-that-is-consumed-by-players-not-efficiency-tools-used-behind-the-scenes/)), e parte do público rejeita. Avisar o dono antes de pensar em loja.

## 10. Crítica sincera

**O conceito atual não basta.** Achados e perdidos em estação já não é ideia rara:
- [Lost & Found (Ninefold Junction)](https://github.com/nearbycoder/LostAndFound): estação de 1962, mentirosos, regras deixadas pela antecessora, três finais. O mais parecido.
- [Lost & Found, na Steam](https://store.steampowered.com/app/5218570/): balcão, pistas, reputação, 50 dias.
- [The Lost Counter](https://store.steampowered.com/app/5639400/): turno da noite sob uma estação em 1975; saiu em 18/12/2026.
- [Lost But Found](https://store.steampowered.com/app/3204250/): aeroporto, 2024.
- [Pawn Shop](https://store.steampowered.com/app/5603640/): herança, facções, sinais no rosto, previsto para 19/01/2027. Mostra que o lado "penhor" também está lotado.

Outras fraquezas: a mala com seu nome é mistério comum; "lugares fora do mapa" é vago; três começos, três facções e 15 regras são muito para a primeira versão; "comprar o balcão" repete a meta do Probably Stolen.

**A proposta melhor, em cinco linhas:**
1. Cada objeto tem dono, prazo e destino; vender cedo paga mais e pode ferir alguém que você vai conhecer.
2. O que sai do balcão **volta**: no pulso de outro, numa carta, na audiência.
3. A vitória é ser julgado digno de ficar, não comprar a loja.
4. A estação é brasileira, num interior inventado: filtro de barro, santo, rádio, café, fala nossa. Nenhum concorrente que achei tem isso.
5. Um ofício completo primeiro (Negociante); os outros dois só depois de o primeiro divertir.

**Teste antes da arte cara:** noites 1 a 3 jogáveis. Se um jogador novo não hesitar na oferta de Íris, o motor falhou.

**Nomes** (busca na loja da Steam em 23/12/2026; não é pesquisa de marca):

| Nome | Situação |
|---|---|
| **O Dono Vem Amanhã** | Nenhum jogo achado. Promessa e ameaça na mesma frase. **Recomendo** |
| Ninguém Veio Buscar | Nenhum achado. Mais triste |
| Prazo de Guarda | Nenhum achado. Seco, burocrático |
| Baldeação | Nenhum achado. Bonito, difícil fora do Brasil |
| Guarda-Volumes | Nenhum achado. Claro, mas sem emoção |

**Última Parada:** nenhum jogo com esse nome exato na busca da Steam, mas a tradução "Last Stop" já é usada por [um jogo de 2021](https://store.steampowered.com/app/1122690/), [outro de 2023](https://store.steampowered.com/app/2327980/) e [The Last Stop](https://store.steampowered.com/app/2812430/). Abandonar. "Lost & Found" também está saturado.
