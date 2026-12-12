# MODO EMPURRÃO — reset dos tokens terça 08/12; defesa do TCC quinta 10/12/2026

**Datas (corrigidas 06/12):** hoje é domingo 06/12 → a "próxima terça" (quando o orçamento de tokens ZERA) é **08/12**; a **defesa do TCC é quinta 10/12** (não terça — era erro meu). **Escopo decidido por ele 06/12 (~17h): empurrão + madrugada SÓ ATÉ O RESET DE TERÇA 08/12** ("por enquanto só até o reset de terça"). Depois de terça, volta ao normal. O TCC segue a prep da defesa (quinta 10/12) pela agenda normal dele (3×/dia).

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

**Respostas do Giuseppe (06/12 ~17:30):**
1. Escopo: **só até o reset de terça 08/12.** → os 2 gatilhos de madrugada entraram na lista de reverter (junto com os 4 do empurrão).
2. Créditos: ele perguntou "o que são / a gente cancelou?". **Checado ao vivo (Higgsfield balance):** conta no plano **FREE**, **4 créditos** + 2 cameos grátis, sem assinatura paga ativa. **Decisão dele (06/12):** "os créditos que já estão na conta podem ser utilizados; só não gastar mais dinheiro além do que já está lá." → Editor PODE usar os 4 créditos + 2 cameos em testes que valham; **PROIBIDO** comprar/top-up/upgrade/auto-refill/qualquer checkout. Se faltar crédito, para e avisa — nunca autoriza compra. (Regra permanente até nova ordem, não só até terça.)

## REVERTER na terça 08/12 à noite, no reset (lembrete agendado: trig_01C3Zka5rpYqkgUGEsJ8K4m2, fogo 08/12 23:30 SP). Apagar os 6 gatilhos: 4 do empurrão + 2 da madrugada (Editor trig_019DUXFir5Az6goESYfMVMj9, Mídias trig_01CjMp4cAvTwJrVCV6vBM3iA).
- Apagar os 4 gatilhos EMPURRÃO acima (`delete_trigger`).
- Voltar a cadência/postura normal (uso prudente do GitHub, pulso sem novidade não commita).
- Registrar no diário o que rendeu o empurrão.
