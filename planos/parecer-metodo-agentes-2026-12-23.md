# Parecer: o método do Giuseppe para gerir agentes (23/12/2026)

Pedido dele: dizer o que é bom, o que é ruim e o que há de melhor. **Conclusão:** a estrutura é boa; o que custa caro é a rotina (sessões eternas e rodadas por relógio).

## O que está certo (manter)
- **Um repositório por agente:** isola arquivos, permissões e memória. Prática comum em relatos de usuários (não há estudo comparando com repositório único).
- **Coordenador central:** arXiv 2512.08296 (resumo lido): sem verificação central, os erros se propagam mais.
- **Revisão por quem não escreveu:** recomendada pela documentação do Claude Code.

## O que é ruim (corrigir)
1. **Conversas que nunca terminam.** As rotinas acordam sempre a mesma sessão, com semanas de histórico, e a sessão não relê as instruções sozinha. A documentação recomenda limpar a conversa entre tarefas; a Anthropic usa arquivo de progresso + sessão nova.
2. **Rodada por relógio, não por necessidade** (lido nas rotinas em 23/12):
   - Preceptor cria material todo dia; o app está há 36 dias sem uso.
   - TCC segue diário depois da defesa de 16/12.
   - Dois coordenadores: além do Concierge, outra conversa faz resumo da manhã, checagem 6 vezes ao dia e resumo de segunda.
   - Instagram: vigia de hora em hora (16 por dia) + 2 rodadas + estudo. Já houve 3 avisos da plataforma.
3. **Regra importante só em texto.** A documentação diz: o que não pode falhar vira trava (hook, bloqueio), não pedido no CLAUDE.md.
4. **Trabalho fora da `main`** em parte dos repositórios (inclusive este, PR #1): sessão nova pode abrir vazia.

## Quando criar agente novo
Só com pelo menos um destes: dados ou logins próprios; trabalho contínuo; regras muito diferentes. Senão, é **tarefa ou roteiro** de um agente que já existe. Vários agentes na mesma tarefa: bom para pesquisa em paralelo, ruim para trabalho em sequência (mesmo estudo: +81% numa tarefa divisível, −70% em planejamento passo a passo). Custo: cerca de 15 vezes uma conversa comum (Anthropic, 06/2025).

## Proposta, em ordem
| Passo | O quê | Quem decide |
|---|---|---|
| 1 | Preceptor: de diário para sob demanda, até ele voltar a usar | Giuseppe |
| 2 | TCC: uma rodada por semana, mais as correções da banca | Giuseppe |
| 3 | Um coordenador só: escolher entre o Concierge e a outra conversa | Giuseppe |
| 4 | Piloto: um agente com sessão nova por rodada + `ESTADO.md`; comparar 1 semana (qualidade e gasto) | Giuseppe (mexe em rotina de agente) |
| 5 | Travas reais para o que não pode falhar (dado de paciente, envio, gasto) | preparar e mostrar |
| 6 | Levar para a `main` | Giuseppe |

O limite poupado vai para o que dá resultado: Projeto Online e vídeos.

## Já aprovado por ele (23/12, por escrito: "se você acha que todos esses são bons, podemos usar")
Instruções curtas · memória limpa (conferir antes de anotar, apagar o velho) · testar mudança com e sem · modelo leve em tarefa simples. Avisar os agentes na rodada das 16h20.

## Fontes
anthropic.com/engineering: multi-agent-research-system, building-effective-agents, effective-harnesses-for-long-running-agents · code.claude.com/docs/en/best-practices · arXiv 2512.08296 (só o resumo) · relatos: dev.to "One Agent Per Repo".
