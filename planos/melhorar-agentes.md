# Plano — Melhorar a frota de agentes (recomendações do Concierge)

> Pedido do Giuseppe (16/12/2026): "melhorar como os agentes funcionam" — continuidade de memória, consciência das ferramentas (próprias e dos outros), e integrações/automação que o Concierge, entendendo de automação, recomende. Este é o meu parecer, priorizado. Itens nível C (dependem de decisão dele) marcados.

## Diagnóstico — as 3 dores reais
1. **Perda de memória entre sessões.** Cada sessão nova começa "zerada" e só sabe o que está em arquivo. Hoje depende de cada agente escrever bem seu estado — e nem todos escrevem igual.
2. **Ferramentas invisíveis.** Agentes recriam o que já existe (ex.: WhatsApp já existia no PC-PEPE e ninguém tinha catalogado). Resolvido o 1º passo: catálogo (`agentes/ferramentas.md`) + bloco de coordenação no CLAUDE.md de cada um + protocolo de avisar o Concierge.
3. **Fragilidade das branches.** Vários agentes têm o trabalho em PR rascunho nunca mesclado na `main`; a `main` só tem README. Sessão nova que abrir a `main` vem vazia — as rotinas só funcionam porque apontam pra branch. É um pé no precipício.

## Recomendações (ordem de impacto × esforço)

### 1. Continuidade de memória — padrão `ESTADO.md` + hook de início (impacto alto)
- **Convenção única:** todo agente termina cada rodada gravando um `ESTADO.md` curto e estável (estado, última rodada, o que fez, próximo passo, o que trava, decisões pendentes, triggers que controla com IDs). Começa a rodada lendo-o. Vira a "memória de trabalho" que sobrevive à troca de sessão.
  - Já existe parcial: TCC (`estado/projeto.json`), Preceptor (`memoria/estado.json`), Papelada (`docs/CICLOS.md`). Falta padronizar e os novos não têm.
- **Automatizar a leitura:** um **SessionStart hook** (committed no repo do agente) que injeta o `ESTADO.md` + o último handoff no início de toda sessão — aí a sessão nova "acorda" com o contexto, sem depender de lembrar de ler. (Há skill pronta pra criar esse hook.)
- **Passagem de bastão** (`rotinas/passagem-de-bastao.md`) cobre a troca manual; o `ESTADO.md` + hook é a versão automática e mais robusta.
- Posso **pilotar num agente** (ex.: Preceptor, que já tem `estado.json`) e, se funcionar, propor aos outros. **Escrever o hook no repo de cada agente = nível C** (aviso antes).

### 2. Catálogo de ferramentas vivo (impacto alto, já iniciado)
- Mantê-lo atualizado no **manejo diário** (confirmar com cada dono o que criou/mudou).
- **Promover ferramentas gerais** que hoje estão "presas" num agente, documentando como qualquer um chama: WhatsApp Web (PC-PEPE), MCP do Conecte (Papelada), MCP do Instagram (Mídias), DataSUS/TABNET (TCC), price-check (Radar). Não duplicar — apontar caminho + dono.

### 3. MCPs compartilhados nas rotinas (impacto médio, esforço baixo)
- WhatsApp, Instagram e Conecte são MCPs que **todos** poderiam usar, mas cada um vive no `.mcp.json` de um repo. Recomendo **incluir os conectores certos na lista de cada gatilho** que precisa deles (os triggers têm lista própria de conectores) — assim a rotina já sobe com a ferramenta disponível. **Mexer em trigger de agente = nível C/B** (aviso).

### 4. Mesclar os PRs fundadores na `main` (impacto médio — decisão dele, nível C)
- Resolver a dor nº 3: com o teu OK, mesclar (ou eu preparo e você aprova) os PR#1 fundadores na `main` de cada repo, pra que sessão nova abra a `main` já com a constituição e o código. Hoje é frágil.

### 5. Observabilidade da frota (impacto médio, faço sozinho — nível A/B)
- Um painel único (estender `painel/PAINEL.md`) com, por agente: última rodada, entregou?, ficou bom?, pendências, saúde do trigger. Já faço o manejo 2×/dia; isto deixa o estado visível num lugar só.

### 6. Higiene de segredos (impacto alto em risco, contínuo)
- Número de WhatsApp, tokens, logins: **só em env/variável na hora**, nunca em repo. Dados de paciente: **nunca** em repo/Drive/e-mail (chat/efêmero só). Já é regra; reforçar nos CLAUDE.md dos agentes que lidam com isso (Papelada, Memed, quem ler WhatsApp).

## O que eu já posso fazer sem te incomodar (nível A/B)
- Manter o catálogo e o painel; pilotar o `ESTADO.md` num agente; desenhar o hook e te mostrar antes de instalar.

## O que preciso de você (nível C — decisões)
1. **OK pra pilotar o padrão `ESTADO.md` + SessionStart hook** num agente (escrevo no repo dele).
2. **OK pra mesclar os PRs fundadores na `main`** (ou eu preparo e você aprova um a um).
3. **OK pra ajustar os conectores nas rotinas** dos agentes que precisam de MCP compartilhado.
