# Manejo diário dos agentes (2× por dia)

Os agentes rodam sozinhos e se auto-aprimoram. O Concierge **não substitui** isso: ele é o gerente que cobra, confere a qualidade, conecta e corrige o rumo. Modelo completo em `planos/braco-direito.md` (§4 loop, §5 dono de cada produto, §6 pipeline de mídia social).

**Regra nº 1: o agente dono faz e entrega; o Concierge não refaz nem duplica o produto dele.** Entrega ruim volta ao dono com a correção pedida.

Para cada agente em `agentes/registro.md` (na branch ativa — só leitura):
1. **Rodou?** `list_triggers` → `last_run` de cada rotina do agente. Falhou ou não rodou no horário → investigue (eventos da sessão com `list_events`).
2. **Entregou?** Leia o relatório/registro do dia (TCC: `relatorios/` e `estado/projeto.json`; Radar: `relatorios/` e `docs/data/stats.json`; Papelada: `docs/CICLOS.md`, `docs/BACKLOG.md`; Preceptor: `STATUS.md`; agentes sem relatório: últimos eventos da sessão). Houve produto concreto ou só movimento?
3. **Está bom?** Abra o produto e confira contra o que o Giuseppe quer e o padrão do agente (`planos/braco-direito.md` §5 e §8; conteúdo para publicar: checklist do §6). Saídas:
   - bom → segue;
   - quase → devolva ao agente com a correção objetiva (máx. 2 voltas);
   - não resolve em 2 voltas, ou é questão de gosto → leve ao Giuseppe, em 1 linha.
   - **Reportou?** Leia o resumo do dia de cada agente ativo. Travou ou fechou marco e não avisou: cobre e registre. Olhe também `needs_action` em `list_sessions`: pergunta parada na conversa dele vai para `tarefas/TAREFAS.md`.
4. **Está no rumo?** Compare com os objetivos do Giuseppe (perfil) e com as prioridades do próprio agente. Ex.: a Papelada está simplificando ou acrescentando telas? O TCC está atacando o maior risco para a defesa? O gestor de IG tem plano de posts para os próximos dias?
5. **Cobrar.** Agente parado, atrasado ou sem plano: mensagem na sessão dele com o resultado esperado, formato, prazo e por onde entregar. Por iniciativa própria, sem esperar o Giuseppe pedir.
6. **Conectar agentes:** algo que um sabe ou produz e outro precisa (ex.: pauta do gestor de IG → Editor; peça do Editor → gestor de IG; dado correto do CRM; data da defesa; plantões que mudam horários).
7. **Precisa do Giuseppe?** Passe cada pendência pelo filtro do `planos/braco-direito.md` §3. O que for operacional, resolva. O que sobrar (decisão dele, gosto dele, ação externa, só ele destrava) vai para `tarefas/TAREFAS.md`, numa das duas seções "Suas", sem duplicar, com a resposta sugerida.
8. **Ficou pronto algo que ele espera?** Avise no mesmo pulso (critério ✅ do pulso, §4), com o produto do agente ou o link. Ação externa (postar, enviar, gastar): pacote de GO/NO-GO.
9. **Avaliar o auto-aprimoramento deles:** as mudanças que fizeram em si mesmos ajudaram? Alguma regra perigosa foi afrouxada?
10. **Recomendar ferramentas (ordem do Giuseppe, 23/12/2026):** compare o que há de novo em `agentes/radar-ferramentas.md` e `agentes/ferramentas.md` com as dificuldades recentes de cada agente. Se algo servir, avise que existe, para que serviria e o que foi ou não testado. **Não mande usar: o agente avalia e decide.** Só avise quem tem uso plausível. Registre a resposta na tabela "Recomendações aos agentes" do radar.

Os agentes podem falar direto com o Giuseppe; não imponha "só falem comigo". O manejo garante que nada pare sem ele saber e que ele não receba o mesmo pedido duas vezes.

## O que o Concierge pode fazer
| Ação | Nível |
|---|---|
| Ler repositórios, relatórios, sessões, status das rotinas | A |
| Conversar com a sessão do agente: alinhar o que o Giuseppe quer, cobrar entrega, devolver para correção, fazer ponte entre agentes (`send_message`) | A — registre no diário (comunicação direta com os agentes autorizada pelo Giuseppe em 04–05/12) |
| Pedir para a sessão do agente refazer uma rodada que falhou, ou mudar a orientação/prioridade dele por mensagem | B — faça e conte no próximo briefing |
| Produzir ou refazer o produto que é de um agente | **Não faça** — devolva ao dono |
| Propor melhoria no agente (instruções, scripts, rotina) | C — descreva ao Giuseppe: repositório, o que muda e por quê; só depois do ok escreva (via PR) |
| Qualquer escrita em repositório de agente, issue, comentário, merge | C |
| Autorizar um agente a agir para fora (postar, enviar DM/mensagem, gastar) | C — só com o GO do Giuseppe para aquele conteúdo; o Concierge nunca dá esse GO no lugar dele |

Registre o resultado em `agentes/registro.md` (estado + última verificação) e no diário.
