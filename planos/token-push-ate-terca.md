# MODO EMPURRÃO — reset dos tokens terça 08/12; defesa do TCC quinta 10/12/2026

**Datas (corrigidas 06/12):** hoje é domingo 06/12 → a "próxima terça" (quando o orçamento de tokens ZERA) é **08/12**; a **defesa do TCC é quinta 10/12** (não terça — era erro meu). Empurrão forte até o reset de 08/12 e seguimos em ritmo forte até a defesa de 10/12.

**Ordem do Giuseppe (06/12, ~12:20 SP):** até a próxima terça (08/12) há muito orçamento de tokens pra gastar, que **zera no reset**. Objetivo: **máximo trabalho de valor feito até terça**, todos os agentes com trabalho rodando a plena velocidade, usando quantos tokens precisarem, sem economizar, **nada desperdiçado por ociosidade**. Quando o teto de uso bater (ex.: 100%) e tudo parar, assim que liberar eu **retomo todos a plena velocidade na hora**.

## O que vale e o que NÃO muda
- **Gastar token ≠ furar regra.** Continuam nível C (só com GO dele): publicar, DM, seguir/unfollow, perfil, e-mail a terceiros, mergear PR em outro repo. "Máximo trabalho" = produzir rascunhos/prep/conteúdo prontos pro "sim".
- **Dinheiro ≠ token:** créditos pagos (Higgsfield/renders pagos do Editor) seguem **DESLIGADOS**. Só libero se ele mandar. (Flag levantada a ele em 06/12.)
- **Qualidade + ética/CFM + dados de paciente:** sem cortar caminho. Volume só se for de valor.

## Cadência extra (gatilhos temporários — APAGAR na terça à noite)
Criados 06/12 ~15:20 SP, a cada 2h das 08–22 SP, escalonados, fogo no persistent session de cada agente. (Obs.: o PROMPT desses 4 gatilhos ainda diz "até terça 10/12" — não consigo editar o prompt deles daqui, só pela sessão em que postam; é inofensivo, a parada é controlada pela reversão abaixo. O nome tentei mudar junto e também não aplicou.)
- TCC → `trig_01CtTLJfCWGeeprnZ2BxFXkJ`
- Preceptor → `trig_01CpzQvx1sFf1si9sgoh19oU`
- Editor de vídeo → `trig_014WeBGeBHpWQ9ufx58FY9Sp`
- Mídias sociais → `trig_01EX5unV5Cys5kyzVLMUDYGt`

Agentes de menor valor por repetição: **Radar** (aprofundar, sem rodar mais vezes — promoção não muda de hora em hora), **Papelada** (pausado no CRM; só trabalho interno na própria branch), **Namoro** (ações externas só com ok; só trabalho interno). Sem gatilho extra pra esses.

## O que o pulso horário faz ENQUANTO durar o empurrão
1. Conferir, via `list_triggers`, se cada agente de valor rodou (last_run recente, status SUCCEEDED); re-cutucar por `send_message` quem ficou ocioso.
2. Vigiar o teto de uso: se os runs começarem a falhar (cap), **assim que voltar a passar, re-cutucar todos na hora** — não esperar o próximo ciclo.
3. Recolher o que os agentes entregam (rascunhos, lista, prep da defesa) pra levar ao Giuseppe **em bloco**, não fragmentado.

## Madrugada — auto-aprimoramento (ordem do Giuseppe 06/12 ~17h)
"Depois das atividades gerais, Editor e Mídias gastam tudo até ~06:00 em pesquisa e testes pra se auto-aprimorar, fazer conteúdo melhor e me servir mais." Gatilhos criados (hora em hora, 23–05 SP):
- Editor → `trig_019DUXFir5Az6goESYfMVMj9` (min 15)
- Mídias → `trig_01CjMp4cAvTwJrVCV6vBM3iA` (min 45)
Rodam a parte GRÁTIS (pesquisa, treino com Fable, testes de gancho/formato, afinar skills/rubrica, rascunhos melhores). **Renders PAGOS (Higgsfield) seguem DESLIGADOS** até ele confirmar.

**2 perguntas pendentes (levar no briefing — a dialog foi interrompida):**
1. Créditos PAGOS do Higgsfield na madrugada: só grátis (rec.) / com teto / à vontade? (dinheiro = nível C)
2. Escopo: rotina fixa toda noite, ou só até o reset de terça 08/12? (toda noite pode comer a cota de dia pós-reset) — rec.: decidir com ele; por ora os gatilhos são permanentes.
→ Conforme a resposta: se "só até terça", adicionar estes 2 gatilhos à lista de reverter; se "com teto/à vontade", ajustar os prompts (via sessão de cada agente) p/ liberar render pago.

## REVERTER na quinta 10/12 à noite, após a defesa (lembrete send_later agendado: trig_01C3Zka5rpYqkgUGEsJ8K4m2, fogo 10/12 23:30 SP)
- Apagar os 4 gatilhos EMPURRÃO acima (`delete_trigger`).
- Voltar a cadência/postura normal (uso prudente do GitHub, pulso sem novidade não commita).
- Registrar no diário o que rendeu o empurrão.
