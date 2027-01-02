# Registro de sub-agentes

> **23/12/2026: Preceptor PAUSADO** (ok do Giuseppe: "Pode pausar, então"). Rotina `trig_01GHesUkJoi46xYH7TXVmkGj` desligada, nada apagado; app e progresso intactos. Religar quando ele voltar a estudar, e aí começar em sessão nova (a atual tem ~890 mil tokens; cada mensagem custa ~7 dólares de tabela, então não mandar aviso à toa). Não cobrar uso do app nem tratar a rotina parada como falha.

O Concierge coordena estes agentes. **Leitura livre; escrita só com aviso prévio ao usuário** (ver `CLAUDE.md`).

> **Manejo 11/11 08:20:** TCC e Radar rodaram e entregaram (TCC: shell de Resultados; Radar: painel v15). Papelada sem rotina. Sessões longas com custo alto acumulado — avaliar no semanal.

> **GitHub voltou em 09/11** (antes: suspenso 06–09/11; o Drive segue como plano B). Acompanhe os agentes pelo Drive — STATUS na pasta de cada um e a pasta `Mensagens` (IDs em `comunicacao/protocolo-backup-drive.md`). O prompt que o Giuseppe colou nos agentes está em `comunicacao/prompt-para-agentes.md`.

> Atenção (06/11/2026): o trabalho dos três agentes está em **branches com PR #1 em rascunho, ainda não mesclado**. A `main` deles só tem o README. Até o merge, leia sempre a branch ativa abaixo.

> **Orientação da frota (16/12/2026):** bloco `<!-- concierge:coordenacao v1 -->` adicionado ao `CLAUDE.md` de cada agente, na branch ativa que a sessão dele lê (catálogo de ferramentas compartilhadas + passagem de bastão). **Feito (7):** TCC `tcc-admin-agent-8j5fzu`, Radar `sweet-clarke-c0047y`, Papelada `hopeful-heisenberg-klqrlv`, Preceptor `wonderful-ptolemy-n229ku`, Editor `exciting-lamport-gpn5tk`, Mídias `adoring-einstein-ktt5us`, Memed `vigilant-planck-pzzco7`. **Pendente:** App-namoro — **não tem `CLAUDE.md` em nenhuma branch**; constituição mora em `guia-conversa.md` + `docs/`. Em 16/12 montamos juntos o CLAUDE.md (eu rascunhei, ele revisou com 6 ajustes e commitou ele mesmo em `claude/dazzling-cerf-m8yx8y`, commit b717ca3). **Resolvido.**

> **CORREÇÃO IMPORTANTE (16/12): as rotinas rodam em SESSÃO PERSISTENTE** (`persist_session:true`) — a mesma sessão acorda a cada rodada e **NÃO relê o CLAUDE.md**. Logo, o bloco de coordenação **não chega sozinho**: só quando a sessão for arquivada e nascer uma nova. O que é relido toda rodada é o **prompt do gatilho**; o canal confiável pra orientar sessão viva é **send_message** (ou ajustar o que a rotina lê). Para orientar a frota agora, mandar mensagem às sessões vivas — não basta editar o CLAUDE.md.

> **Mapa de sessões vivas (16/12, dos gatilhos):** Instagram/gerente `session_01PodH6FD6gkrNnD2oAPPVwc` (repo M-dias-sociais-); **Conversas/namoro** `session_01PodH6EkEQLmUWFmrF7jvvq` — **DESATIVADO/arquivado 21/12** (decisão do Giuseppe: "saindo sério com a Alexia"); gatilho `trig_01CFxPtgBnjsP3knvEKd4Hfj` desabilitado; estado em `App-namoro-/PAUSADO-21-12.md`; posse das ferramentas (WhatsApp Web + flerte IG) passou ao Concierge. Tinder parado desde 15/12; Editor `session_01PodH6FmoSjYfuHUBuwTD8F`; vigias/lembretes do chat `session_01PodH6Eu7xDqwWgqznFE9yW` (sessão nova a cada fire). Tinder-Júlia `...Bb7P` e triagem `...BFCa` estão com gatilho desligado.

> **WhatsApp — regra crítica de operação (do agente Conversas, 16/12):** NUNCA deixar uma conversa aberta no WhatsApp Web; conversa aberta marca as msgs como lidas (azul antes dele) e abafa a notificação no celular dele. Depois de QUALQUER script `wa-*` (wa-nome/wa-chat/wa-hist/wa-baixar/wa-send), rodar `node wa-fechar.mjs` e conferir "aberta depois: (nenhuma)". Vale pra qualquer agente que use a suíte.

| Agente | Repositório | Branch ativa | Propósito | Rotinas agendadas (SP) | Painel |
|---|---|---|---|---|---|
| **Agente TCC** | `gzancop-max/Claude-TCC` | `claude/tcc-admin-agent-8j5fzu` (PR #1) | Administra e faz andar o TCC: Plataforma Brasil/CEP, Gmail, literatura, análise em R, revisões do texto | 06:47 rotina completa · 15:17 bloco · 20:37 bloco + autoavaliação | https://claude.ai/artifact/MUs7hWKEnEVW8sBVbjX2MU |
| **Radar de Oportunidades** (promoções) | `gzancop-max/Claude--agente-de-promo-es-` | `claude/sweet-clarke-c0047y` (PR #1) | Caça ofertas verificadas (hardware, jogos, medicina, casa, ferramentas, viagens, benefícios) com batedores e verificador | 06:36 caçada diária | https://claude.ai/artifact/Wb7zyN4g2xyA6RNhiXHbQf |
| **Papelada Cirúrgica** (Gerente) | `gzancop-max/Papelada-m-dica-` | `claude/hopeful-heisenberg-klqrlv` (PR #1); base v2 em `legado/v2` ; **PR #2** `claude/busy-dirac-oygibz` (MCP do Conecte/Wareline, 12/11) | App HTML offline + Apps Script que gera evoluções, ambulatório, plantão, descrição cirúrgica/alta. Prioridade nº 1: **simplificar** | nenhuma encontrada (roda por ciclos `/ciclo`) | — |
| **Preceptor** (estudo) | `gzancop-max/estudo-med` | `claude/brave-bell-bbr0dn` (PR #1, rascunho) | Ensina medicina para a prova de R+ cirúrgico e o dia a dia: app com flashcards (repetição espaçada), questões, resumos, jogos e plantão; cria material conforme o consumo; verificador independente | 03:41 rodada diária (trig_01GHesUkJoi46xYH7TXVmkGj → session_01PodH6DszxATnHzyRd7Xwq3, sessão na pasta estudo-med; branch da sessão claude/wonderful-ptolemy-n229ku) | https://claude.ai/artifact/WeBJc7AwxzuRvjiYpE9ksJ |
| **Editor de vídeo / Estúdio** (novo, 03/12) | `gzancop-max/Editor-de-video-` | `claude/reels-avatar-ia` (ativa desde 23/12, PR #3; antes `claude/exciting-lamport-gpn5tk`; orientações/`.claude/agents/` do estúdio; a `main` só tem README) + minha branch `claude/conformidade-github` (PR #1, regras GitHub) | Estúdio de edição de vídeo (Instagram/short-form, Higgsfield). Papel `analista.md`. **PR #2** aberto. Session: session_01PodH6FmoSjYfuHUBuwTD8F | `trig_01USggm8bTUD4YAVS5Q4S94b` aprimoramento diário 22:43 SP; `trig_016UMaujvSBZ8jT7Cm6xqBPp` check-in do PR #2 (one-shot) | — |
| **App de namoro** (novo, 04/12) | `gzancop-max/App-namoro-` | `main` (só README) + minha branch `claude/conformidade-github` (PR #1, regras GitHub) | (?) a definir pelo Giuseppe / pelo próprio agente | (?) nenhuma ainda | — |
| **Memed / prescrição** (novo, 04/12) | `gzancop-max/Memed-` | `main` (só README) + minha branch `claude/conformidade-github` (PR #2, regras GitHub) | (?) prescrição (Memed + Bird ID?) — a definir | (?) nenhuma ainda | — |
| **Mídias sociais** (novo, 04/12) | `gzancop-max/M-dias-sociais-` | `main` (só README) + minha branch `claude/conformidade-github` (PR #1, regras GitHub) | (?) a definir | (?) nenhuma ainda | — |
| **Secretário T&E Analítica** (novo, 22/12) | `gzancop-max/t-e-analitica` | `main` | Trabalho secretarial na T&E Analítica (pesquisa clínica/bioequivalência). 1ª função: checagem de exames no CDL Paulínia (login Convênio → buscar por nome → laudo mais recente → comparar c/ referência → %). Roda na nuvem; conversa é a entrega. Session `session_01PodH6B5mYFwhc8C9sdZNMM` (filha do Concierge). Ferramenta `ferramentas/cdl.cjs`. **Privacidade dura: nada de dado de voluntário no Git.** | sob demanda (conversa) | — |
| **Arquiteto do Projeto Online** (novo, 23/12) | `gzancop-max/projeto-online` | `main` | Tech-lead/arquiteto que ajuda a **conceber → arquitetar → construir → evoluir** um sistema de **serviços médicos online** (telemedicina), com **segurança e conformidade** (LGPD, CFM telemedicina) no centro. Fase 0 (descoberta). Roda na nuvem; conversa é a entrega. Setup feito pelo Concierge em 23/12. | sob demanda (conversa) | — |
| Triagem do e-mail (rotina avulsa) | — | — | Triagem matinal do Gmail + rascunhos de resposta (nunca envia) | 06:45 seg–sex | — |

## O que cada agente precisa do usuário hoje (lido em 06/11/2026)
- **TCC:** confirmar com a COREME a data exata da defesa; decisões de método e pontos da versão revisada do TCC (ver painel do TCC).
- **Papelada:** percorrer os 7 roteiros da v2, cadastrar equipes por hospital, confirmar diluições das drogas da UTI, revisar decisões autônomas (`docs/PENDENCIAS_USUARIO.md`).
- **Promoções:** preencher a lista de desejos real (hoje só tem exemplos) e votar no painel.

## Inconsistências encontradas (para propor correção — com aviso antes)
1. **CRM divergente:** o agente TCC registra o CRM correto como 238339 (SP); o `CLAUDE.md` da Papelada usa 238449 (o número errado). Se a Papelada imprime o CRM em documentos, sai errado.
2. **E-mail:** o agente TCC envia avisos por e-mail ao usuário. O usuário disse ao Concierge que não quer comunicação por e-mail — confirmar se a regra vale para os outros agentes também (o Radar já desligou o e-mail).
3. **Três PRs em rascunho não mesclados:** sessões novas abrem a `main` vazia; as rotinas atuais funcionam porque usam a branch, mas é frágil.

## Contrato sugerido para cada agente (propor, não impor)
- `STATUS.md` atualizado ao fim de cada rodada: `estado`, `ultima_rodada`, `feito`, `proximo`, `precisa_do_usuario`.
- Hoje o Concierge consegue ler o equivalente em: TCC → `estado/projeto.json` + `relatorios/`; Radar → `relatorios/` + `docs/data/stats.json`; Papelada → `docs/CICLOS.md`, `docs/BACKLOG.md`, `docs/PENDENCIAS_USUARIO.md`.

## Ideias de novos agentes (propor ao usuário, não criar sozinho)
- Transição de residente para especialista: título, prova, congressos, CNPJ/contabilidade, finanças.
- Saúde e descanso: escala de plantões, sono, exercício.
- Casa e burocracias: documentos, renovações (inclusive passaporte italiano/UE), manutenção.
