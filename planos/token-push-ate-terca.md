# MODO EMPURRÃO — até terça 10/12/2026

**Ordem do Giuseppe (06/12, ~12:20 SP):** até terça 10/12 há muito orçamento de tokens pra gastar, que **zera no reset**. Objetivo: **máximo trabalho de valor feito até terça**, todos os agentes com trabalho rodando a plena velocidade, usando quantos tokens precisarem, sem economizar, **nada desperdiçado por ociosidade**. Quando o teto de uso bater (ex.: 100%) e tudo parar, assim que liberar eu **retomo todos a plena velocidade na hora**.

## O que vale e o que NÃO muda
- **Gastar token ≠ furar regra.** Continuam nível C (só com GO dele): publicar, DM, seguir/unfollow, perfil, e-mail a terceiros, mergear PR em outro repo. "Máximo trabalho" = produzir rascunhos/prep/conteúdo prontos pro "sim".
- **Dinheiro ≠ token:** créditos pagos (Higgsfield/renders pagos do Editor) seguem **DESLIGADOS**. Só libero se ele mandar. (Flag levantada a ele em 06/12.)
- **Qualidade + ética/CFM + dados de paciente:** sem cortar caminho. Volume só se for de valor.

## Cadência extra (gatilhos temporários — APAGAR na terça à noite)
Criados 06/12 ~15:20 SP, a cada 2h das 08–22 SP, escalonados, fogo no persistent session de cada agente:
- TCC → `trig_01CtTLJfCWGeeprnZ2BxFXkJ`
- Preceptor → `trig_01CpzQvx1sFf1si9sgoh19oU`
- Editor de vídeo → `trig_014WeBGeBHpWQ9ufx58FY9Sp`
- Mídias sociais → `trig_01EX5unV5Cys5kyzVLMUDYGt`

Agentes de menor valor por repetição: **Radar** (aprofundar, sem rodar mais vezes — promoção não muda de hora em hora), **Papelada** (pausado no CRM; só trabalho interno na própria branch), **Namoro** (ações externas só com ok; só trabalho interno). Sem gatilho extra pra esses.

## O que o pulso horário faz ENQUANTO durar o empurrão
1. Conferir, via `list_triggers`, se cada agente de valor rodou (last_run recente, status SUCCEEDED); re-cutucar por `send_message` quem ficou ocioso.
2. Vigiar o teto de uso: se os runs começarem a falhar (cap), **assim que voltar a passar, re-cutucar todos na hora** — não esperar o próximo ciclo.
3. Recolher o que os agentes entregam (rascunhos, lista, prep da defesa) pra levar ao Giuseppe **em bloco**, não fragmentado.

## REVERTER na terça 10/12 à noite (lembrete send_later agendado)
- Apagar os 4 gatilhos EMPURRÃO acima (`delete_trigger`).
- Voltar a cadência/postura normal (uso prudente do GitHub, pulso sem novidade não commita).
- Registrar no diário o que rendeu o empurrão.
