# Auditoria das instruções (30/12/2026)

Pedido do Giuseppe: avaliar o Reel de @fabianobelmonte, usar o que ajuda e, "se for bom", aplicar aos outros agentes.
Ferramenta: `/claude-api prompt-audit`, que já vem no Claude Code. Alvo: o modelo em uso hoje. Procurei contradição, fato vencido e ordem que não vale mais; tamanho, sozinho, não é defeito.

## O que mudou
| Onde | Achado | Correção | Commit |
|---|---|---|---|
| Concierge, `rotinas/` e `planos/braco-direito.md` | Falavam em rodada de hora em hora, em seção de tarefas que não existe mais e em juntar vários assuntos numa mensagem | Horários reais (7h40 e 16h20), `TAREFAS.md`, um assunto por vez | este |
| Editor | Mandava seguir o processo enxuto e, logo abaixo, descrevia o antigo, com seis portões; disco com 160 GB livres (são 8,8) | Só o processo enxuto; disco atualizado | 18065e0 |
| Instagram | Gravar todo sábado e, ao mesmo tempo, gravação suspensa; pedidos de ok numa mensagem só | Gravação suspensa; um pedido por vez | bb1b1eb |
| TCC | "Todo dia entregue algo", subagentes sempre e guia para uma defesa que já passou | Rotina da fase atual; Plano B marcado como parado | 5390ca3 |
| Jogo | A branch trazia a minha constituição: o agente do jogo lia que era o Concierge | Instruções próprias, curtas | bd153cf |
| Papelada | CRM errado (238449) | 238339 | d804b43 |

Radar, Preceptor, T&E, Memed e Projeto Online: lidos, sem contradição que justificasse mexer.

## Só apontado, sem mudar
- Papelada: o CRM errado também está no aplicativo (`src/core/modelo.js:8`) e nos arquivos gerados. Espera o sim dele.
- Instagram: limite de seguir (50 na regra do agente, 60 na decisão de 23/12). É limite de segurança; não mexi.
- Editor: "cobrar o Pepe até ter resposta" bate com um assunto por vez. Faltam o reporte e as quatro regras.
- TCC: avisos por e-mail ao Giuseppe, que ele autorizou lá e proibiu para mim.
- Jogo: o `CLAUDE.md` vale só naquela branch. Se o PR #3 for juntado, manter o meu.

## Limites
This audit did not run your code or prompts, so it has not measured what any change does on your project. Test each change before you rely on it.
.env files, credential files, private keys, and a coding agent's settings and MCP files are outside this audit, so a prompt or model ID kept in one may not have been checked.
Li o arquivo principal de cada agente, não todos os arquivos de apoio.

## Como conferir
Até 06/01, no manejo: o agente seguiu a regra nova? Repetiu etapa antiga? Piorou algo? Se piorou, `git revert` do commit da tabela.
