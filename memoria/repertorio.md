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
