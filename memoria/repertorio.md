# Repertório: o que aprendi estudando

Rotina: `rotinas/estudo-youtube.md`. Mais novo em cima. Afirmações são do vídeo, salvo quando digo que conferi.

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
