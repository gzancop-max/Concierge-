# Radar de Ferramentas (Concierge)

O Giuseppe manda, de vez em quando, vídeos/links de ferramentas que acha interessantes (instrução dele, 23/12/2026). Meu trabalho:
1. **Avaliar/testar** — ela é boa? funciona do jeito que **ajudaria a gente**? Testo de verdade quando dá pra rodar; quando é só conceito/framework pesado, **avalio e digo que não rodei** (honestidade: fato ≠ estimativa).
2. **Arquivar com veredito** aqui.
3. **Plugar quando um projeto precisar** — adiciono ao projeto ou instruo o agente dono.
4. **Responder** se alguém (ele ou um agente) perguntar sobre uma ferramenta já arquivada.

**Onde mora:** aqui, no repo `Concierge-` (minha memória) — **sem criar repositório novo** (prudência da frota). As ferramentas da frota que já estão **em uso de verdade** (ex.: `cdl.cjs`, suíte `wa-*`) continuam catalogadas em `agentes/ferramentas.md`; este arquivo é o **radar de candidatas** (avaliação de terceiros).

**Status:** 🧪 avaliando · ✅ aprovada (pronta se precisar) · ⭐ em uso (onde) · ⏸ talvez depois · ❌ reprovada

**Regra de ouro:** custo em dinheiro, conta externa, instalação pesada ou deploy = **nível C** (preparo e pergunto ao Giuseppe antes de adotar).

---

## 2026-12-23 — Padrão "Agente-CEO" (orquestrador de um time de agentes) — ⏸ talvez depois (conceito já em uso)
- **Fonte:** vídeo "What Happens When You Make an AI Agent the CEO?" (Kayvon Jafarzadeh, YouTube Shorts). Aponta um repo open-source; o vídeo não deixa claro qual. Candidatos prováveis: **OpenExecutive** (Apache-2.0, usa modelos Claude, "digital twin" de executivos) e **OpenCognit** (AI agent OS com CEO orquestrador, memória persistente, loop "Critic", orçamentos atômicos).
- **O que é:** um agente recebe uma meta, vira "CEO", quebra em tarefas, delega a especialistas, **revisa com um crítico** e escala bloqueios. Alguns projetos miram "IA substitui o executivo e toca a empresa".
- **Avaliação (não rodei o framework — é pesado; li o que é):** o **conceito central já é a sua frota**. O Concierge é o orquestrador; TCC/Radar/Papelada/Preceptor/Editor/Secretário/Arquiteto são os especialistas; já temos **revisão independente** (revisor/verificador), **orçamentos** (prudência GitHub, limites de crédito) e **escalonamento** (nível C → Giuseppe). Então o vídeo mostra, com roupa nova, o que já rodamos.
- **Veredito:** bom conceito, **nada a adotar em bloco**. Os frameworks "AI CEO" são mais do que precisamos e **centralizam autonomia** (gastar, orçar, agir sozinho) — o oposto da minha regra de manter dinheiro/externo em nível C. **Mecânicas úteis a espelhar** (já faço versões): loop de crítico explícito, orçamento por tarefa, decomposição estruturada da meta. 
- **Onde usaria:** nada a plugar agora. Se um dia um agente precisar orquestrar sub-agentes com orçamento rígido, revisito o repo específico (peça o link do guia do vídeo). **Posso fazer um teste de verdade** de um repo específico se o Giuseppe quiser adotar.
