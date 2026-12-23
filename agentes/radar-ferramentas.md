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

## 2026-12-23 — Magnitude (rodar modelos de IA localmente) — ✅ legítima, no radar (uso nosso = nicho)
- **Fonte:** vídeo "Run a 552B AI Model on a 32 GB Mac mini? (Free & Open Source)" (Prince Gupta, YouTube Shorts). Repo: **`magnitudedev/magnitude`** (Apache-2.0, ~2–3 mil ⭐).
- **O que é:** motor de inferência open-source que roda modelos **open-weight** (Qwen, Gemma, DeepSeek) **localmente**. App de desktop perfila a máquina, recomenda/baixa/ajusta o modelo e afina os kernels pro hardware (Apple Silicon, NVIDIA, AMD ou só CPU); espalha modelos grandes por GPU+RAM+SSD. Tipo Ollama/LM Studio, com auto-tuning.
- **Avaliação (não instalei — seria nível C no PC dele; li o repo/fontes):** ferramenta **legítima e bem avaliada**. Porém o "552B em 32GB" é **marketing**: o DeepSeek 552B precisa de ~258GB e só "cabe" via offload pra SSD (lentíssimo). O que roda bem em 16–32GB são modelos **4–14B**, bem mais fracos que o Claude. Nomes de modelo em sites agregadores parecem inflados/futuros — conferir no repo.
- **⚠️ Colisão de nome:** existe **outra** "Magnitude" (framework de automação de navegador / testes com IA, `magnitude.run`). O vídeo é a de **inferência local**; se ele quis a outra, me avisa.
- **Veredito:** ✅ boa ferramenta, **fica no radar**. Uso real pra nós = **nicho de privacidade**: rodar um modelo **local** quando um dado sensível (paciente/voluntário) **não pode sair da máquina** e uma tarefa simples basta (ex.: anonimizar, parse local). **Não substitui** os agentes de nuvem (Claude), que são bem mais capazes. Hardware dele é PC Windows (PC-PEPE/NOTEBOOK-PEPE), não Mac — Magnitude roda em Windows também.
- **Onde usaria:** se surgir caso de "processar dado sensível sem mandar pra nuvem". Teste de verdade = **instalar no PC-PEPE** e rodar um modelo pequeno — **nível C** (instala software na máquina dele) + pesado; só se ele quiser seguir esse caminho.

## 2026-12-23 — Celular Android velho como "home server" grátis — 🔽 baixa prioridade pra nós
- **Fonte:** vídeo "Turn your old Android phone into a free home server" (canal Chinese AI Master, YouTube Shorts). Metadata genérica — **não nomeia o app/método** (provavelmente Termux + Linux no Android).
- **O que é:** reaproveitar um Android antigo como servidor sempre-ligado, de baixo consumo, pra rodar serviços leves.
- **Avaliação (não assisti ao passo a passo; método exato não está na descrição):** conceito real e barato, mas **marginal pra nós** — a frota já roda na nuvem (Claude) + PC-PEPE. Um celular-servidor seria nicho: um serviço leve sempre-ligado sem manter o PC aceso (ex.: nó Tailscale, receptor de webhook, um monitor simples). Expor um celular à internet pede cuidado de segurança.
- **Veredito:** 🔽 ideia interessante, **sem uso claro agora**. Se um dia precisarmos de uma "caixinha" barata sempre-ligada, reconsidero — e aí peço o método exato do vídeo (qual app). Não é "ferramenta" no sentido de algo que eu teste e plugue.

## 2026-12-23 — "Claude Skill que acha clientes 24/7" (lead-gen/prospecção) — ⚠️❌ não recomendado p/ captar paciente
- **Fonte:** vídeo "This Free Claude Skill Finds Clients for You 24/7" (Nick Automates, YouTube Shorts). Descrição genérica; não achei a skill exata do Nick. Existe uma **família** de skills de lead-gen pra Claude (ex.: `evaboot-labs/prospecting-skills`, "GTM Skills for Claude Code", registries tipo ClaudSkills) que pesquisam/qualificam leads e rascunham abordagem.
- **O que é:** skill que acha prospects, qualifica e rascunha *outreach* automaticamente, 24/7 — em geral orientada a **vendas B2B**.
- **Avaliação (não instalei; identifiquei a categoria):** a mecânica "pesquisar + redigir abordagem personalizada" é real e útil; mas "acha clientes 24/7" é marketing de automação (qualidade varia), e são feitas pra B2B, não pra captação de paciente.
- **⚠️ RISCO (o ponto principal, porque o Giuseppe é médico):** usar isso pra **captar pacientes** esbarra em três coisas: (1) **publicidade médica do CFM** — o Código de Ética Médica e as resoluções de publicidade vedam "angariar clientela", sensacionalismo e promessa de resultado; (2) **LGPD** — contato não solicitado / scraping de dados pessoais; (3) **ToS das plataformas** — DM/outreach em massa é spam e arrisca **ban do @pepe_coppola**. Prospecção automática de paciente é campo minado.
- **Veredito:** ❌ **não recomendado pra captar paciente.** A mecânica (pesquisar + rascunhar mensagem **profissional** personalizada) pode servir, sim, pra **networking legítimo** — contatar SMCC, parceiros, instituições (como a mensagem ao Prof. Marcelo) — nunca pra solicitar pacientes. Se o Projeto Online precisar de marketing, o caminho certo é **conteúdo/educação dentro das regras do CFM**, não cold outreach automatizado. (Decisão de marketing é do Giuseppe = nível C.)
