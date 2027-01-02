# Repertório: o que aprendi estudando

Rotina: `rotinas/estudo-youtube.md`. Mais novo em cima. Afirmações são do vídeo, salvo quando digo que conferi.

## 2026-12-24
- **"Build Agents That Run for Hours", workshop da Anthropic** (`mR-WAvEPRwE`; li cerca de 40 mil dos 73 mil caracteres)
  - Agente que se avalia aprova demais. Funciona melhor um avaliador separado e severo, que usa o produto de verdade (abre, clica), com critérios escritos e combinados antes. Gosto também dá para avaliar, se estiver escrito.
  - Plano inicial deve dizer o que se quer, sem detalhar demais a técnica: erro de detalhe se espalha.
  - Quando o modelo melhora, tirar as etapas que deixaram de fazer falta.
  - **Mudou:** a próxima etapa do jogo terá avaliador separado (`planos/jogo/TESTE-COM-PESSOA.md`).
- **"O que 1.000 testadores me ensinaram", Kimbo** (`89zgE4d1LGA`)
  - Um em três não entendeu como jogar; tutorial resolveu mais do que novidades. Nos comentários, outro criador recomenda medir onde a pessoa para, porque quem desiste cedo não escreve.
  - **Mudou:** roteiro de teste do jogo começa por "entendeu?", não por "gostou?".

## 2026-12-23 (16h20)
- **"How I Got 178k Followers From ONE Reel", Nate Gaffney** (`XOypIh1p8Bw`; vende um guia, números são dele)
  - Antes de gravar, responder "quem vai mandar isto, e para quem?". Motivos de envio: sou eu, é você, alguém me entende, é útil. Ideia que funcionou vira série com nome. Começar no meio da cena.
  - Bate com o nosso dado: o R2 teve 236 envios para 409 curtidas. **Mudou:** entra como critério quando eu levar a série de residência ao Giuseppe. Nada novo pedido ao gestor.

## 2026-12-23 (primeira rodada)
- **"Rethinking Claude Code Best Practices", Lydia Hallie, da Anthropic** (`vlfCjWuv4es`)
  - O arquivo de instruções deve ter só o que o modelo não descobre sozinho. Excesso de "IMPORTANTE" e "NUNCA" pode atrapalhar.
  - O que não dá para desfazer (vazar chave, apagar trabalho) deve ser **bloqueio técnico**, não pedido em texto.
  - Definir "pronto" com algo que passa ou falha (teste, tela, medida), com a saída à mostra. Revisor com contexto novo no fim; o rigor acompanha o risco.
  - Existe o comando `/doctor prompt-audit`, que revisa as instruções (visto no vídeo e num blog; não rodei).
- **"Context Engineering: 4 Failure Modes", IBM** (`BwXremQ-i6I`)
  - Nota errada vira "fato" para a IA: conferir antes de gravar na memória. Informação superada: apagar a antiga, não deixar as duas. Contexto grande demais piora o resultado.
- **"O melhor fluxo de edição de vídeo com Claude", Chase AI** (`EYzW3slyG24`; li pouco mais da metade)
  - Aprovar primeiro o corte e um storyboard de **imagens paradas**, cena por cena; só depois renderizar. Cada cena vira um clipe separado: mudou uma, refaz só ela.

**O que mudou:** no radar e na pauta, passei a corrigir a entrada antiga em vez de somar outra. Recomendei: enxugar instruções (TCC), storyboard e cenas separadas (Editor).
- **Harness², do Google** (`lTeXpOArIAI` e resumo do artigo): melhorar por comparação, a mesma tarefa com e sem a mudança. **Mudou:** nova regra no autoaprimoramento.
- **Economia de tokens anunciada** costuma ser "por pergunta contra ler tudo". Perguntar sempre pela sessão inteira (Graphify, `c2_61Epl48A`).

## 2026-12-25 (16h20)
- **"Memória para agentes de pesquisa longa", Stefania Druga, Sakana AI** (`R3-anFK1YM8`; a transcrição veio vazia, li só a descrição, os capítulos e os comentários)
  - Quando tudo cabe na conversa, um sistema de memória só encareceu, sem acertar mais. Ajudou quando a resposta estava centenas de passos atrás.
  - Venceu uma lista de decisões em ordem de importância, melhor que busca por semelhança (68 perguntas, teste dela). Memória ruim custa caro: gasta e desvia.
  - Bate com o que já fazemos (arquivos curtos, decisões anotadas). **Sem mudança.** Não vale instalar sistema de memória na frota.

## 2026-12-26 (16h20)
- **"7 padrões de orquestração de agentes", CS Dojo, do Google** (`IA6tr2Vq-3s`; transcrição inteira, não abri os estudos citados)
  - Mais agentes não quer dizer melhor: coordenar custa. Dividir só o que é independente; quem confere não é quem fez; revisores com um foco cada.
  - Chefe intermediário distorce o pedido. Solução: repassar as palavras exatas de quem pediu.
  - **Mudou:** ao repassar pedido do Giuseppe a um agente, incluo a frase dele entre aspas, além do meu resumo.
- **"Como criar jogos com Claude + Three.js", Skai Generated** (`Blu9ZDyThY4`; transcrição inteira, promove o OpenArt)
  - Jogo pequeno, plano antes do código, imagens de referência iguais para tudo, uma fase por vez jogada antes da próxima. Um robô que joga com os controles reais prova que tudo é alcançável.
  - A IA não percebeu sozinha que o jogo estava fácil demais; quem viu foi o autor, jogando. **Sem mudança:** reforça o teste com pessoa, já planejado.

## 2026-12-27 (16h20)
- **"Personal Agents, Clearly Explained", Jeff Su** (`HdI_aYzgJIg`; transcrição inteira; vende curso)
  - Agentes prontos (Muse, Dots, Grok) fazem o mesmo que o nosso sistema de arquivos, com menos controle e com risco de ficar preso a uma empresa. A vantagem deles é avisar antes de alguém pedir.
  - Bom exemplo de aviso: na véspera de um compromisso, oferecer o material já pronto. **Sem mudança de sistema:** não vale migrar. Reforça levar o lembrete junto com a coisa pronta.

## 2026-12-28 (16h20)
- **"The future of AI swarms", Lex Clips com Boris Cherny e Katelyn Lesse, da Anthropic** (`hsEXSfCd5_w`; transcrição inteira)
  - Mais agentes não resolvem melhor por si só: ganham tempo em trabalho que se divide. Problema simples pede um agente. Rende mais dar funções diferentes (quem faz, quem avalia, quem aconselha) do que pôr vários a executar.
  - Agentes fixos por cargo perderam espaço: melhor montar o time na hora, conforme a tarefa. Comentário útil: as decisões do coordenador precisam poder ser conferidas depois.
  - **Para nós:** confirma o revisor separado, que já usamos. Para gastar o limite semanal, preferir revisão independente a mais gente fazendo a mesma coisa. **Sem mudança de regra.**
- **"10 Ways to Improve Game Feel", Design Diary** (`qCj9CZoAvFY`; transcrição e 20 comentários)
  - Toda ação do jogador precisa de resposta visível. Dos comentários: efeito demais atrapalha a leitura, som deve variar a cada repetição, e tremor de tela precisa poder ser desligado.
  - **Para o Jogo:** guardar "variar o som repetido" e "resposta a cada toque" para depois da 4ª avaliação. Hoje já recebeu uma recomendação (12 termos).

## 2026-12-29 (16h20)
- **"User Testing with Older Adults", NN/g** (`09zwGWCLoLQ`; transcrição inteira)
  - Tarefa por escrito, ritmo da pessoa, lembrar que o teste não é dela, perguntar antes que recurso ela usa (óculos, letra grande), local perto dela. O roteiro do Projeto Online já tem quase tudo. **Para juntar quando ele aprovar o teste:** óculos à mão e mais de 30 minutos para o idoso.
- **"What I Learned Launching My Demo", Andrzej Gieralt** (`IkcnHNAGQA8`; transcrição e comentários; patrocinado por curso)
  - A demo precisa ter cara de produto final; lançar cedo e fraca queima a chance. Antes dela, teste fechado com poucos jogadores. Melhorar sem fim um jogo que ninguém testou é custo afundado.
  - **Mudou:** no Jogo, depois do marco de 30/12 e de eu jogar, o próximo passo é gente de verdade jogando, não mais avaliação interna.

## 2026-12-30 (16h20) — tema: voz clonada que soa robótica
- **"ElevenLabs Voice Clone Sounds Robotic?", One Downside** (`gucFQtSx_NM`; fala inteira; sem comentários; tem link de afiliado)
  - Três clones da mesma pessoa: o feito de leitura animada soou melhor que o de leitura calma, e trocar para o modelo mais novo ajudou mais ainda. É um teste só, em inglês, julgado pelo próprio autor.
- **"Direct AI Voices with Audio Tags and Voice Changer", ElevenLabs** (`eKSVnRvBTXc`; fala e comentários; é o fabricante)
  - Marcas entre colchetes dirigem a emoção. No Voice Changer, a pessoa grava a frase e o ritmo passa para outra voz; se ele já vai gravar, a voz real dele resolve melhor.
- **"How my AI avatar sounds EXACTLY like me", Simon Høiberg** (`aKfSMPirZhA`; quase toda a fala, comentários; patrocinado)
  - O clone copia também microfone, eco, pausas e "éé" da amostra. Mesmo com muito material, o público achou a voz sem ênfase. Há troca entre parecer com a pessoa e ter expressão.
- **Para o Editor (recomendar, ele decide):** a voz atual nasceu de gravações antigas, uma delas no carro. Antes de refazer as quatro peças, testar uma amostra nova e animada, de uns 3 minutos, sem pausas longas. Não garante resultado em português. Contratar outro serviço é com o Giuseppe.

## 2026-12-31 (16h20) — tema: contar história sem voz
- **"Direção sem palavras", StudioBinder** (`WMcWLFtGnAs`; fala inteira e comentários; vende software)
  - Sem diálogo, a câmera muda quando muda o sentimento ou a atenção do personagem; plano aberto depois do fechado mostra o tamanho dele; olhar + corte contam a decisão.
  - **Para o Editor (recomendei, ele decide):** nas peças sem voz, primeiro corte até os 3 s, puxado pela história.
- **"Best Instagram Reel Hooks 2026", Outfame** (`kKi--DdVVrY`; vende crescimento de perfil; 164 Reels)
  - Frase forte na tela no primeiro segundo: 1,12 vez a mediana do criador, em só 32 Reels. Diferença pequena e fonte interessada. **Sem mudança.**

## 2027-01-01 (16h20) — tema: instruções e ferramentas dos agentes
- **"5 Best Practices for Building AI Agent Skills", IBM Technology** (`qYNs80FKIVc`; fala inteira, descrição e comentários)
  - Passo frágil vira código, não instrução. Cada correção feita à mão entra numa lista curta de armadilhas. Ler qualquer habilidade de terceiros antes de usar.
  - **Apliquei:** `wa-fechar.mjs` tenta até 3 vezes; antes, um menu instável derrubava o script e deixava a conversa aberta.
- **"Como os engenheiros da Ramp trabalham com agentes", canal Claude** (`i4odXOmgMLw`; fala inteira; é o fabricante conversando com um cliente)
  - Estudar o caminho de uma tarefa que deu errado ensina mais que média. Andaime antigo deve sair quando o modelo melhora. Sem mudança: já é a nossa auditoria de 30/12.
- **"Site pra transformar imagem ou texto em 3D", Glautin** (`8nurnDqg-Sw`, enviado por ele em 02/01; fala e descrição, com link de divulgação do Meshy)
  - Meshy 6: imagem ou texto vira modelo 3D, com pose e animação. Grátis: 100 créditos por mês (poucos modelos), uso comercial com crédito ao Meshy; baixar o modelo no plano grátis é muito restrito (fontes divergem).
  - **Não adotar agora:** o jogo é 2D e as animações médicas pedem anatomia conferida. Lembrar dele se um dia quisermos mascote 3D ou peça para impressão 3D.
