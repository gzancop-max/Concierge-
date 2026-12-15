# Catálogo de Ferramentas dos Agentes

> Mantido pelo **Concierge** (coordenador). Objetivo (pedido do Giuseppe, 15/12/2026): toda ferramenta/script criada por qualquer agente fica catalogada aqui, pra que **todos** reaproveitem em vez de reinventar. v1 — vou enriquecer no manejo diário e confirmando com os agentes donos. Itens inferidos pelo nome levam `(?)`.

## Protocolo de reuso (como funciona)
1. **Antes de criar uma ferramenta nova**, o agente pergunta ao Concierge (via `send_message` pra sessão do Concierge): "já existe tool pra X?".
2. O **Concierge** responde de um destes jeitos:
   - **Entrega a ferramenta** (caminho + como rodar), se dá pra reusar direto;
   - **Aponta o caminho:** "está no repo `<repo>`, branch `<branch>`, em `<path>` — copie/adapte";
   - **Manda falar com o dono:** "fala com a sessão do agente `<Fulano>` (`<session_id>`), que sabe fazer e te explica".
3. O Concierge escolhe a opção mais fácil pro caso.
4. Ao criar/alterar uma ferramenta, o agente avisa o Concierge pra atualizar este catálogo (ou o Concierge captura no manejo).

> Regra de ouro: **leitura dos repos dos agentes é livre (Concierge)**; se for preciso **escrever** em repo de agente pra instalar/compartilhar uma ferramenta, é nível C — avisar o Giuseppe antes.

---

## Agente TCC — `gzancop-max/Claude-TCC` @ `claude/tcc-admin-agent-8j5fzu`
**Plataforma Brasil / CEP (automação, roda no PC-PEPE via Playwright):**
- `scripts/plataforma_brasil.js`, `scripts/pb_editar_pc.js`, `scripts/pb_explorar_coparticipante.js`, `scripts/pb_ler_pendencia_pc.js` — navegar/ler/editar a Plataforma Brasil. (?)
- `scripts/atualizar_cep.py` — checar/atualizar status do parecer do CEP. (?)
- `scripts/consultar_pb.sh` — consulta rápida da Plataforma Brasil. (?)

**Texto do TCC / ABNT / revisão:**
- `scripts/checar_tcc.py`, `scripts/checar_coerencia.py`, `scripts/contar_palavras_artigo.py` — checagens de coerência, estrutura e contagem. (?)
- `trabalho/plano_b_micro/ferramentas/gerar_abnt.py`, `formatar_tabelas_jama.py`, `limpar_para_submissao.py`, `gerar_apresentacao_orientador.py` — formatação ABNT/JAMA, limpeza p/ submissão, deck p/ orientador. (?)
- `scripts/busca_literatura.py` — busca de literatura (PubMed?). (?)
- `scripts/gerar_dashboard.py` — painel/dashboard do projeto. (?)

**Análise estatística (R):**
- `trabalho/analise/scripts/analise_mensal.R`, `analise_pos_apenas.R`, `simular_base_pos.R`, `validar_base.R` (+ `rodar_dia_D.sh`) — análise e validação de base. (?)

**Dados públicos de saúde (DataSUS/TABNET) — reutilizável por qualquer projeto de saúde pública:**
- `trabalho/plano_b_micro/ferramentas/pc/rd_baixar.py`, `rd_extrair.py`, `rd_agregar.py`, `rd_q15.py`, `rd_validar2023.py`, `bundle.py`, `pack.py`; `extrair_tabnet.py`; `tools/check_small_cells.py`, `tools/run_query.sh` — baixar/extrair/agregar/validar microdados e TABNET. (?) **Forte candidato a reuso geral.**

## Radar de Oportunidades — `gzancop-max/Claude--agente-de-promo-es-` @ `claude/sweet-clarke-c0047y`
- `scripts/pipeline.py` — pipeline da caçada de ofertas. (?)
- `scripts/pagina.py`, `scripts/importacao.py` — buscar/importar páginas. (?)
- `scripts/precos_lojas.py` — comparar preços entre lojas. (?) **Candidato a reuso (price-check).**
- `scripts/zoom_varredura.py` — varredura (Zoom/comparador?). (?)

## Papelada Cirúrgica — `gzancop-max/Papelada-m-dica-` @ `claude/busy-dirac-oygibz`
- **MCP do Conecte/Wareline** (`mcp-conectew/`): servidor MCP (Node + Playwright + Keycloak) com ~25 ferramentas `conectew_*` pra operar o sistema do hospital (agenda do CC, PEP, prescrição, descrições, etc.). Ver `mcp-conectew/MAPA-MODULOS.md` e `README.md`. **Capacidade grande e reutilizável.**
- `mcp-conectew/scripts/levantamento-papeis-dia.cjs` — levanta os papéis/documentos do dia por paciente (usado na conferência diária). Entrada: data + nomes; saída: JSON.

## Preceptor (estudo) — `gzancop-max/estudo-med` @ `claude/wonderful-ptolemy-n229ku`
- `scripts/build.py` — build do app de estudo (gera o artefato a partir do conteúdo). (?)
- `scripts/metricas.py` — métricas de consumo/estudo. (?)

## Concierge — `gzancop-max/Concierge-` (este repo)
- Coordenação, memória, catálogo (este arquivo). Acesso: Gmail (leitura), Drive, PC-PEPE (Desktop Commander/Tailscale), gatilhos (list/update_trigger), cross-session com os agentes.
- **Em planejamento:** MCP/serviço de **WhatsApp** (ler+enviar, sob demanda) — ver `planos/whatsapp-acesso.md` (aguardando GO).

## Mídias sociais / Instagram — `gzancop-max/M-dias-sociais-` @ `main`
- `conector/ig-cli.mjs` + `conector/server.mjs` (+ `.mcp.json`) — **conector/MCP do Instagram** (CLI + servidor). Reutilizável pra ações no IG. (?) Ver `CLAUDE.md`/`docs` do repo.

## Editor de vídeo — `gzancop-max/Editor-de-video-` @ `claude/exciting-lamport-gpn5tk`
- **Papéis/subagentes do estúdio** (`.claude/agents/`): `analista`, `estrategista`, `diretor-criativo`, `diretor-de-arte`, `roteirista`, `copywriter`, `editor`, `motion-legendas`, `sonoplasta`, `gerador-ia`, `assistente-edicao`, `qc`, `juiz-pepe`. Pipeline de criação/edição de vídeo — reutilizável como referência de papéis.
- Scripts de build/figuras por ciclo (`estrategia/treino/saidas/cicloNN/E4/fonte/`): `build.py`, `render.sh`, `folha.sh`, `prancha_atlas.py` (+ `corte_colo.py`, `limpar_figado.py` em alguns) — geração de prancha/figura anatômica dos treinos. (?) Em geral artefatos de ciclo, não ferramenta geral.
- Edição em si usa Higgsfield (MCP) + Playwright/Chrome logado no PC-PEPE.

## App de namoro — `gzancop-max/App-namoro-` @ `main` (só README)
- Ferramentas **não estão no repo**: rodam no **PC-PEPE**, em `C:\Users\Giuseppe\Documents\app-namoro-agent`: `conv.mjs` (ler conversa), `enviar.mjs` (enviar msg), `ativa-aba.mjs` (reativar aba da triagem). Chrome logado, **portas 9222/9233 — não tocar**.

## Memed / prescrição — `gzancop-max/Memed-` @ `main` (só README)
- Nada construído ainda. Quando existir, catalogar. Lembrar: receita = o OK/assinatura é sempre do Giuseppe (ver `memoria/aprendizados.md` 14/12).

---
### Como rodar, em geral
A maioria é script Python/Node que roda **no PC-PEPE** (onde estão os logins/Playwright) ou numa sessão com o repo do dono clonado. O Concierge sabe onde cada uma mora; na dúvida, pergunte a ele antes de recriar.
