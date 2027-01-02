# Radar de Ferramentas (Concierge)

O Giuseppe manda, de vez em quando, vídeos/links de ferramentas que acha interessantes (instrução dele, 23/12/2026). Meu trabalho:
1. **Avaliar/testar** — ela é boa? funciona do jeito que **ajudaria a gente**? Testo de verdade quando dá pra rodar; quando é só conceito/framework pesado, **avalio e digo que não rodei** (honestidade: fato ≠ estimativa).
2. **Arquivar com veredito** aqui.
3. **Plugar quando um projeto precisar** — adiciono ao projeto ou instruo o agente dono.
4. **Responder** se alguém (ele ou um agente) perguntar sobre uma ferramenta já arquivada.

**Onde mora:** aqui, no repo `Concierge-` (minha memória) — **sem criar repositório novo** (prudência da frota). As ferramentas da frota que já estão **em uso de verdade** (ex.: `cdl.cjs`, suíte `wa-*`) continuam catalogadas em `agentes/ferramentas.md`; este arquivo é o **radar de candidatas** (avaliação de terceiros).

**Status:** 🧪 avaliando · ✅ aprovada (pronta se precisar) · ⭐ em uso (onde) · ⏸ talvez depois · ❌ reprovada

**Regra de ouro:** custo em dinheiro, conta externa, instalação pesada ou deploy = **nível C** (preparo e pergunto ao Giuseppe antes de adotar).
**Desde 23/12/2026:** instalação grátis e reversível no PC-PEPE está liberada por ele (limites em `memoria/preferencias.md`). O que é para **ele** usar vai em `ferramentas-para-o-giuseppe.md`.
**Tabela resumida para ele (pedido de 23/12):** `painel/ferramentas.html`, no ar em https://claude.ai/artifact/JE8aDsZvpe3nFd5fPdVwNk (privada). **Toda ferramenta nova entra também lá**, na mesma rodada, e a página é atualizada no mesmo link. "Ferramenta", para ele, inclui skill, aplicativo, programa, agente e repositório.

### "5 repos gratuitos para jogos estilo AAA na Godot" (Rakhul Karthick, `IGR4td9NGho`, 23/12/2026) — ⏸ fora do nosso jogo; Effekseer de reserva
- Jolt Physics (MIT, 13,5 mil), Terrain3D (MIT, 5,5 mil), Voxel Tools (MIT, 4,5 mil), Effekseer (MIT, 2,8 mil), Recast Navigation (Zlib, 8,9 mil). Existem e são livres; não testados. Segundo a descrição, o Jolt já é o padrão da Godot desde a 4.6.
- "AAA" é chamariz: são peças de motor (física, terreno, multidão). Arte, animação e design continuam por fazer.
- **Triagem:** o jogo é 2D numa bancada, em Phaser; terreno, escavação e multidão não têm uso. Trocar de motor agora seria perda. **Effekseer** tem versão web (`EffekseerForWebGL`, MIT, 146 estrelas): **gatilho** = as partículas do Phaser não bastarem para poeira, faísca e luz. Compatibilidade com o Phaser não verificada.

### Reverse API Engineer ("transforma qualquer site em uma API", Andi AI, `IhODV7OhvCw`, 23/12/2026) — ⏸ só para site público que permita
- `kalil0321/reverse-api-engineer` (MIT, ~8,4 mil estrelas, ativo). Navega no site, grava o tráfego e a IA escreve um programa que conversa direto com o servidor dele. Avaliado pelo README; **não testado**.
- **Cuidados:** o modo padrão usa o Chrome real, com as sessões logadas; a gravação do tráfego pode conter dados de login. "De graça" não inclui o uso do modelo de IA. "Não quebra quando o site muda" não está no trecho do README que li: vale para mudança de aparência, não para mudança no servidor (inferência minha).
- **Triagem:** Instagram: não, já temos a API oficial e há risco para a conta. Radar: site que bloqueia robô não se contorna; serve no máximo para loja aberta que permita. TCC: PubMed já tem API oficial. Sistemas de hospital: nunca.
- **Gatilho:** precisar ler sempre os mesmos dados de um site público, sem login, sem API e cujos termos permitam.

### Kaggle ("O Google tá dando computador de graça", Alysson AI, `kNkVtv-g62M`, 23/12/2026) — ⏸ reserva para o jogo
- Real: notebooks no navegador com P100 ou 2x T4. Cota **relatada** de ~30 h por semana, variável; limite por sessão divergente nas fontes (9 ou 12 h). Exige conta e celular confirmado. Documentação oficial não aberta.
- **Triagem:** Jogo: útil, porque o PC-PEPE só tem 18 GB livres e o gerador de imagem local pede uns 20 GB. A placa do PC é boa; o que falta é disco. **Gatilho:** etapa dos personagens. Conta nova é dele (nível C). Editor: reserva, sem rosto de terceiros. TCC, T&E e Papelada: não, por causa de dado de paciente.

### Build Partner ("Turn Your Old Claude Chats Into New Skills", Sebastian Hardy, `JyxSoQjV78o`, 23/12/2026) — ❌ o plugin; ✅ a ideia
- Lê conversas antigas, aponta erros repetidos e cria skills. **Não achei o plugin** no GitHub nem na busca; o link só vem por comentário ("mining"), típico de captação de contato. Um comentário aponta o `/insights`, que já vem no Claude Code.
- **Triagem:** nada a instalar. As conversas têm dado pessoal: não entregar a plugin desconhecido. A autocrítica diária já faz isso; na revisão de domingo, contar também **pedido repetido 2 vezes vira script**.

### Awesome Gamedev Agent Skills: TESTADO em 23/12, continua SIM (quando ele quiser um jogo)
Jogo "Lumi e o Farol Apagado" (`painel/jogo/lumi.html`): robô venceu e perdeu por teclado e toque, sem erros. Bastam `router`, o gênero (ex.: `platformer`), `level-design` e `web-game-playtest`; exemplos quase todos em Godot/Unity, código escrito pelo Claude. Sem comparação com versão sem skills. Diversão e dificuldade: só ele pode dizer.

### Impeccable: TESTADO em 23/12. Skill NÃO; só o detector avulso, antes de lançar tela
Em 10 telas da Papelada + a página de ferramentas: WIG + axe acharam 16 defeitos reais (os mais sérios); o Impeccable achou 6 que a dupla não achou, leves. 38 dos 70 alertas do detector eram gosto de estilo. Traz ganchos automáticos. Viés: aplicados em sequência pela mesma sessão.
**Para o Arquiteto (juntar no próximo aviso, não mandar só isto):** contraste do texto de exemplo nos dois temas, letra mínima de 11 px, coerência entre telas.
**Para a Papelada, quando voltar (relato do teste, conferir antes):** no Plantão aparece só "Alergia", sem dizer qual; o rótulo do leitor de tela omite a alergia; "Gerar e copiar" fica atrás do menu na Consulta; Tab escapa da folha Ajustes.

### Graphify: TESTADO em 23/12, passou de talvez para NÃO
Cinco perguntas reais sobre a Papelada: busca comum leu 40.263 caracteres (5/5 certas); `query` do Graphify + busca, 83.562 (sozinho, 0/5); modo `callers`, 46.523. Não viu nenhuma chamada entre arquivos, porque o app usa `App.x.y`. A instalação padrão mexe no CLAUDE.md e põe ganchos. Reavaliar só em projeto grande com imports explícitos. Não testado: sessão real do Claude Code.

### TokenEconomizer, da Microsoft ("Plugin grátis corta o gasto do seu agente", Rômulo Medeiros, `w-5vfj5Lpas`, 23/12/2026) — 👍 candidata séria, testar com cuidado
- `microsoft/TokenEconomizer` (MIT, ~9,7 mil; Microsoft Research). Lê conversas passadas do projeto, guarda atalhos do que funcionou, bloqueia ferramentas nunca usadas e avisa quando o agente fica preso em repetição.
- **Economia medida pelos autores:** 18 a 31% em 277 tarefas de **programação** (o vídeo fala em 40%). Fora de programação: não informado. Não testado por nós.
- **Cuidados:** só funciona em versões específicas do Claude Code (README: 2.1.300 a 2.1.329); guarda tudo em `~/.tokeneconomizer`, que some quando o container da nuvem é reciclado; pode bloquear ferramenta rara, mas necessária. Diz não enviar dados, salvo se a pessoa escolher compartilhar. Lê conversas: **não usar onde há dado de paciente**.
- **Uso:** projeto de programação no PC, com teste antes e depois. Hoje nenhum agente trabalha assim.
- **Já aproveitável sem instalar:** cortar conectores e plugins sem uso (ver pauta).

### Fabric / Extract Wisdom (Andrew Peters, `gScrQCogiDM`, 23/12/2026) — ✅ a ideia
- `danielmiessler/Fabric`: coleção de pedidos prontos. O "Extract Wisdom" tira de um vídeo ou podcast ideias, citações, recomendações e livros ou ferramentas citados. Funciona sem instalar.
- **Aproveitado:** o estudo diário passa a anotar também o que foi citado no vídeo. Para o Giuseppe: ele pode mandar um podcast longo e receber só o que importa.

### "5 melhores APIs para criar apps" (Jonathan Acuña, `Gl6YI_ygpS4`, 23/12/2026) — nada a adotar
- **Cloudflare** ✅ já no radar (hospedagem e domínio). **FAL** 🔽 (avatar e vídeo, pago por uso). **"Ravana"/"Revana"** e **"Xerneo"/"Xerno"** (grafias do vídeo; não conferi) 🔽: imagem e vídeo; postagens, anúncios e WhatsApp automáticos. Mensagem automática a terceiros não combina com nossas regras.

### "7 Free AI Skills Blowing Up on GitHub" (GroBaz, `bvaJrjJJYjU`, 23/12/2026) — nada a instalar; nada testado
- **Superpowers** ✅ (métodos em uso) e **skills de documentos da Anthropic** ✅: já temos.
- **Claude-BugHunter** (`elementalsouls/Claude-BugHunter`, MIT, ~40 mil) ⏸: procura falhas de segurança; feito para atacar sites no ar (só próprios ou autorizados), mas também revisa código próprio. **Gatilho:** antes de lançar o Projeto Online; começar pela revisão de segurança que o Claude Code já traz (`security-review`).
- **last30days** ⏸: segue não recomendado. Reddit e Hacker News funcionam sem login; reaproveita chaves já existentes no computador e envia trechos a um serviço de ordenação.
- **CLI-Anything** (`HKUDS/CLI-Anything`, Apache-2.0) 🔽: faz a IA comandar programas como o Blender. Sem uso hoje.
- **Lemo Opuscar** (`lemomo-ai/lemo-opuscar`, licença não identificada) ⏸: 99 estilos de vídeo feitos em código, com demonstração. Serve de **vitrine** para o Giuseppe apontar um estilo; não copiar o código sem ver a licença.
- **ffmpeg-skill** (`kajisho5/ffmpeg-skill`, MIT) 🔽: cortes, legendas e formatos no próprio computador. O Editor já tem motor próprio.

### "5 free courses that turn you into an AI engineer" (`F0qTkznRKLE`, 23/12/2026) — cursos bons, fora do momento dele
- Google (Machine Learning Crash Course), Harvard (CS50 AI com Python), MIT (Introduction to Deep Learning), Hugging Face (LLM e AI Agents). Instituições sérias; conteúdo não revisado por mim. "Virar engenheiro de IA" com cinco cursos é exagero.
- **Para o Giuseppe:** 🔽 agora. São cursos de programação, longos, e ele já usa IA sem precisar disso. Se tiver curiosidade, começar só pelo do Google.
- **Para mim:** o de agentes da Hugging Face entra na fila do estudo diário.

### VC Fundraising Toolkit ("mina de ouro para fundadores", `BFeWtKx9MsI`, 23/12/2026) — ⏸ sem uso agora
- **Projeto encontrado (nome, 5 agentes, 11 critérios e nota até 55 conferem):** `tjboudreaux/cc-skills-vc-fundraising` (MIT, 153 estrelas, parado desde 03/2026). Cinco agentes para **buscar investidor**: nota da ideia em 11 critérios, apresentação de 10 slides e ensaio de perguntas difíceis. Avaliado só pela fala e descrição; não testado.
- "Captar US$ 2 milhões" é chamariz: a ferramenta prepara a conversa, não traz o dinheiro. O canal também divulga curso próprio.
- **Uso:** nossas ideias pedem primeiros clientes, não investidor. O ensaio de perguntas difíceis dá para fazer com um pedido simples ao Claude.

### "Truque do ChatGPT para quadruplicar o tráfego do site" (`TomgYdw0S-c`, 23/12/2026) — ✅ método, guardar para depois do lançamento
- No **Google Search Console** (grátis): achar buscas em que o site aparece entre 11º e 20º, com muitas exibições e poucos cliques; comparar a página com as três primeiras e completar o que falta. Dá para fazer com o Claude.
- "Quadruplicar em 5 minutos" é exagero: exige site no ar, com histórico de buscas, e o Google leva tempo. Não testado.
- **Uso:** Projeto Online, alguns meses depois de no ar. Completar com conteúdo próprio e correto, sem copiar concorrente e dentro das regras de publicidade do CFM. Gatilho: site publicado com dados no Search Console.

### "Claude users get five web-building tools" (`ip-XGJNWt20`, 23/12/2026) — nada a adotar
Avaliado pela fala e descrição; repositórios não conferidos, nada testado.
- **Manus** 🔽: outro agente que cria site a partir de um pedido; serviço externo, repete o Claude Code. Nada de paciente lá.
- **Motion** (já no radar) e **Anime.js** 🔽: animação de site. O Editor já decidiu não trocar de motor.
- **Coconut UI** (nome como dito no vídeo; não conferi) 🔽: componentes prontos. O Projeto Online tem guia próprio.
- **"Backlit UI"** (grafia do vídeo; não conferi) ⏸: gráficos prontos para painel. Lembrar se o Projeto Online precisar de painel com gráfico.

### "5 ferramentas grátis pro seu Claude Code" (Mateus Curta IA, `5r6jh5Amqoc`, 23/12/2026)
- **MarkItDown** (`microsoft/markitdown`, MIT) ✅ **testada**: converte PDF, Word e Excel em texto com tabela. Versão 0.1.10, arquivos fictícios: 3 de 3 certos; o `pdftotext -layout` também acertou o PDF. Não testei escaneado nem laudo real. Mais útil em Word, Excel e PowerPoint.
- **Superpowers** ✅ (métodos em uso) e **Graphify** ⏸: já avaliados. **OmniRoute** (`cheaper-inference/OmniRoute`, MIT) ❌: mesmo caso do FreeLLMAPI. **Chrome DevTools MCP** (`ChromeDevTools/chrome-devtools-mcp`, do Google) ⏸: bom para investigar defeito em página; já temos Playwright. Nunca ligado ao Chrome com os logins dele.

### "Anthropic's Engineers Quit Building AI Agents" (Thomas Smith, `Zrpo131UXjo`, 23/12/2026) — ✅ método, já é o nosso
- Um agente com um roteiro por tarefa: entrevista, roteiro, caixa de modelos aprovados, lista do que é "pronto". **Errou, corrige o roteiro, não só a conversa.** É o papel de `rotinas/` e do catálogo. A frase sobre a Anthropic não tem fonte no vídeo; o curso é pago.

### Ponytail, segundo vídeo (Owen Meridian, `vEYNZ1TAjw8`, 23/12/2026) — ✅ já em uso
- O Arquiteto adotou o método, sem plugin. Os números (45% menos texto, 26% menos custo) são do próprio projeto.

### Awesome Gamedev Agent Skills ("77 habilidades para criar jogos", Nick Automates, `t13A2XFGoOc`, 23/12/2026) — 👍 a escolhida para quando ele quiser fazer um jogo
- **Confirmado pelo comentário fixado:** `gamedev-skills/awesome-gamedev-agent-skills` (Apache-2.0, ~17,6 mil; hoje 82 habilidades). Não testado.
- Escolhe sozinha as instruções conforme o motor do jogo (Godot, Unity, Unreal, Phaser, three.js, Roblox e outros). Tem movimento de personagem, plataforma, arte e publicação em itch.io e Steam. São arquivos de texto.
- "Jogo completo com um plugin" é exagero. **Primeiro passo sugerido:** um jogo pequeno de navegador, sem instalar motor pesado (o C: do PC-PEPE tem pouco espaço).

### FreeLLMAPI ("7 BILHÕES de tokens GRÁTIS por mês no Claude Code", Gabriel Adamuchi, `ieUtKHtwC5w`, 23/12/2026) — ❌ para a frota
- `tashfeenahmed/freellmapi` (MIT, ~68 mil; nome deduzido da fala, confere com a descrição). Junta as cotas grátis de dezenas de serviços e troca de modelo quando uma acaba. Um usuário comentou no vídeo que, para ele, a troca **não** é automática. Não testado. Não é mais Claude: são **outros modelos**, com qualidade que varia no meio da tarefa.
- O próprio projeto diz "só para experimento pessoal". Exige conta e chave em cada serviço; alguns proíbem o uso (relato dos próprios repositórios).
- Vários serviços grátis podem guardar ou treinar com o que é enviado (fontes secundárias). **Nunca** com paciente, voluntário, TCC, senhas ou WhatsApp.
- Plano B se o Claude cair: ver OpenCode, com um serviço só e termos conferidos.

### Harness² ("O Harness do Google ... se autoaprimora", `lTeXpOArIAI`, 23/12/2026) — ✅ a ideia, ⏸ a ferramenta
- `google-research/harness2` (Apache-2.0, ~33 mil). Código de pesquisa do Google (arXiv 2610.14224), não produto. Não testado.
- **Como funciona:** roda a tarefa, propõe mudança nas instruções, roda de novo com ela, compara e só fica com o que melhorou. Ganho relatado pelos autores: até 11,8 pontos em testes próprios.
- **Contra:** várias execuções por tarefa, portanto mais gasto; compara sem gabarito, e os autores dizem que isso não garante acerto. Testado com OpenCode e Codex; não confirmei o Claude Code.
- **Aproveitado:** regra "testar antes e depois" em `rotinas/auto-aprimoramento.md`.

### Graphify ("The CEO of Anthropic is furious", `c2_61Epl48A`, 23/12/2026) — ⏸ promessa exagerada
- `Graphify-Labs/graphify` (Apache-2.0, ~164 mil). Faz um mapa do código para o Claude não reler tudo. Não testado.
- **"50 vezes menos" é por pergunta, contra ler tudo.** Em sessões reais, testes independentes acharam 113 mil contra 120 mil tokens (Medium) e nenhuma economia grande (Kubeblogs). A história do CEO e dos cancelamentos não tem fonte no vídeo.
- Nossos projetos são pequenos ou estão pausados. Reavaliar se o Projeto Online crescer muito.

### "5 repositórios pra criar sites com cara de design" (Rei do Prompt, `VaFRESOlCiY`, 23/12/2026) — nada novo a instalar
- **Frontend Design**, **UI UX Pro Max** e **Agent Browser**: já avaliados. **Stitch Skills** (`google-labs-code/stitch-skills`, Apache-2.0): gera telas pelo Stitch, do Google (outro serviço). **Astryx** (`meta/astryx`, MIT, ~37 mil): peças prontas de tela, da Meta. ⏸ O Projeto Online já tem guia visual próprio; útil só num projeto novo.

### HyperFrames + Reanimate ("ensina qualquer estilo de edição", Heitmann Highlights, `DQ39YCPJ7-k`, 23/12/2026) — ⏸ o Editor já conhece
- **HyperFrames**: testado e descartado pelo Editor (mais lento, sem imagem melhor). **Reanimate** (`NiazMorshed2007/reanimate`, MIT, ~4 mil): copia uma animação de referência e mede a diferença quadro a quadro. O Editor leu e guardou para quando o Giuseppe aprovar uma **animação-modelo**.
- Aprender estilo, sim; copiar a peça de outro criador, não.

### Founder Skill, segundo vídeo ("Testei minha ideia de negócio em 100 clientes de IA", `e7iluBQxnwQ`, 23/12/2026) — ⏸ usar o método, sem instalar
- Mesma ferramenta já avaliada hoje. Agora tem uso: filtrar as ideias de `planos/oportunidades.md`, levantando objeções e reclamações sobre concorrentes.
- **Cliente simulado não prova que alguém compra.** Serve para achar furos; quem valida é gente de verdade.

### "Stop paying for these 9 apps" (Chinese AI Master, `lpl52cVMqQo`, 23/12/2026)
Nada testado; li repositório e, no OpenWhispr, o site.
- **OpenWhispr** (`OpenWhispr/openwhispr`, MIT, ~14 mil) 👍 **para o Giuseppe**: ditado por voz em qualquer programa do Windows, em português, podendo rodar todo no PC, sem conta. Cuidados: escolher o modo local; áudio fica 30 dias guardado no PC; não achei confirmação de instalador assinado; o app de iPhone é pago.
- **VoiceStudio** (`debpalash/VoiceStudio`, AGPL-3.0, ~135 mil) ⏸: clona voz no próprio PC. Só voz do próprio Giuseppe, com ok dele. O Editor já tem ferramentas de voz.
- **ComfyUI** ⏸: ver Wan 2.2. **Cap** (gravar tela, link) ⏸. **AppFlowy** (Notion) e **OpenProject** (Asana) 🔽: o painel e as tarefas já ficam aqui. **OpenSEO** 🔽.
- **Chatwoot** (WhatsApp, Instagram e e-mail numa caixa só) ⏸: talvez no Projeto Online quando houver atendimento; exige servidor próprio e avaliação de LGPD. **Cal.diy** (agenda) 🔽: feito para uso pessoal.

### "As ferramentas que eu usaria pra começar um negócio com IA" (João Pedro Furtado Costa, `UK2PCUxuq_s`, 23/12/2026) — nada a adotar
Avaliado só pela descrição (vídeo sem fala transcrita). Tem cara de divulgação da MailerFind. Nada testado.
- **MailerFind** ❌: monta lista de e-mails a partir de perfis do Instagram e do Google Maps. Contato público não é autorização: risco com a LGPD, com as regras do Instagram e com a publicidade médica. Nunca para paciente.
- **Supabase** ❌ no Projeto Online: o Arquiteto já comparou e recusou (contrato sem LGPD; cópia de segurança sem os anexos). **Vercel**: idem, em pane o tráfego pode sair do Brasil.
- **Cloudflare**: boa para domínio e proteção (Arquiteto). **Claude Code, Gmail, Higgsfield**: já usados.
- **n8n** (automação), **Stripe** (pagamento), **Calendly** (agenda), **GoHighLevel** (vendas e CRM), **Obsidian** (notas), **Meta Ads** (anúncio) ⏸: sem necessidade agora. Dado de paciente não entra em Calendly nem em GoHighLevel.

### Skill Distill ("Claude Code can teach an open source model its exact job", Pelevin Media, `fBzeWUB0Lzc`, 23/12/2026) — ⏸ ideia boa, sem uso agora
- O Claude escreve a receita de uma tarefa, um modelo barato executa, o Claude corrige a receita até o resultado ficar igual. Não testado; o vídeo não dá o repositório.
- **Aproveitável sem instalar:** receita bem escrita + modelo leve do próprio Claude, com nota comparada ao original. É o teste já sugerido ao Radar.
- "De graça" só se rodar no PC (o Ollama já está instalado lá, mas o disco está quase cheio e o modelo que cabe é bem mais fraco). Pelo serviço do DeepSeek, há custo e os dados vão para terceiro: nunca paciente, voluntário ou credencial.

### Dividir modelos: Sonnet trabalha, Opus aconselha, Haiku ajuda (Mateus Curta IA, `C176xgfCB-g`, 23/12/2026) — ✅ só a parte dos ajudantes
- **`/advisor`** ❌: existe, mas a documentação oficial diz que está descontinuado e **desliga em 05/01/2027**; recomenda um modelo forte único (`/model`).
- **Ajudantes em modelo leve** ✅: a documentação sugere Haiku para subagente de tarefa simples. Sugerido ao Radar como teste.
- **Sonnet para tudo:** a documentação recomenda Opus para trabalho complexo e Sonnet para tarefa leve e bem definida. "Metade do gasto" não aparece nas páginas lidas.

### YouTube to Agent + last30days ("Esta habilidade gratuita permite que o Claude Code assista ao YouTube", `EXEz6H_4-kM`, 23/12/2026) — ⏸ já temos a parte útil
- **YouTube to Agent** (`JensHeitmann/youtube-to...`, nome cortado na descrição): vê e ouve vídeos e transforma um canal inteiro numa skill com citações. Não testado.
- Nosso `yt-transcricao.mjs` já lê a fala. Faltaria **ver a imagem**, útil para referências do Editor e do Instagram; reavaliar se eles precisarem.
- Baixar o canal inteiro de alguém e virar "agente" dele: cuidado com direito autoral e com conselho ruim virando regra. Preferir vídeos escolhidos.
- **last30days**: já avaliada ⏸ (lê cookies do navegador), ver abaixo.

### Wan 2.2 ("Stop paying $129/month for AI video?", `eikY-n6zneQ`, 23/12/2026) — ❌ já testado por nós: descartado para publicar (15/12)
- Gerador de vídeo da Alibaba, grátis, no próprio PC. **O Editor testou em 07/12** no PC-PEPE (RTX 5060 Ti, 16 GB): 7 min para gerar 2 s de vídeo; 47 min para 4 s. Bom em fundo abstrato, fraco em seguir o pedido e a cor da marca. Fonte: `laboratorio.md` E44 e logs no PC.
- Só o modelo menor (5B) roda aqui; a qualidade das demonstrações costuma ser do 14B (segundo o README citado pelo Editor, 80 GB de vídeo).
- Ocupa 39,5 GB em `C:\Estudio_Pepe\wan`. Editor (23/12): falhou no filtro de realidade; a segunda rodada acertou a cor, mas quase sem movimento. Pode sair do PC.

### "10 free GitHub repos ... AAA-style games" (Soltane, `rIWmppww07s`, 23/12/2026) — 🔽 sem projeto de jogo
- Jolt Physics, Terrain3D, Effekseer, Voxel Tools, Recast Navigation (as outras 5 só por comentário). Peças para criar jogo em Godot/Unity/Unreal. Não conferi os repositórios. Só interessa se ele quiser fazer um jogo.

### "As novas regras do Claude sobre prompts" (Nate Herk, `epWzsTTrEBQ`, 23/12/2026) — ✅ a ideia; números não confirmados
- **Confirmado na documentação da Anthropic:** tirar pedidos genéricos de "confira de novo" (guia do Opus 5); dar o objetivo em vez de roteirizar cada passo, com passos só quando a ordem importa.
- **Não confirmado:** "23% mais caro" e "89% mais caro" não estão nas páginas lidas; nem a skill grátis.
- **Para a frota:** uma conferência no fim, com critério claro, em vez de uma por etapa. **Não vale** para verificação independente de conteúdo médico, dado de paciente, segurança e ato oficial (CEP): ali fica como está.

### "The 5 Most Installed Claude Skills of 2026" (`2JdooG9MHB8`, 23/12/2026) — nada novo a instalar
- **Frontend Design** (Anthropic): o Projeto Online já tem guia visual. **HyperFrames**: o Editor testou e descartou (2 a 4 vezes mais lento, sem imagem melhor). **Agent Browser** (Vercel): já temos Playwright.
- **Grill Me** (Matt Pocock) ✅ como ideia: a IA faz perguntas até o plano não ter furos. Dá para pedir em uma frase, sem instalar.
- **Find Skills** (Vercel) ❌: acha e instala skill de terceiros sozinha; contraria a nossa triagem.

### "5 Conectores OBRIGATÓRIOS do Claude" (Matheus Fonseca, `PfXdNg5iRQU`, 23/12/2026) — repetido
- Mesmos cinco do vídeo `MfQ1p83A000`: Perplexity, Firecrawl, PostHog, Playwright, Composio. Vereditos iguais, abaixo.

### "Minha configuração de IA em 5 passos" (NetworkChuck, `oeDmO6Z-yns`, 23/12/2026) — 🔽 não montar; já temos o equivalente
- Vídeo **patrocinado** pela Hostinger; promoção de Black Friday, de 27/11. Nada testado; li as páginas oficiais.
- **LifeOS** (`danielmiessler/LifeOS`, ex-PAI, MIT, ~21 mil estrelas) ⏸: memória, métodos e perfil da pessoa por cima do Claude Code. É o papel do Concierge. **Não roda no Windows** ("not supported yet"). Mexe na configuração do Claude (hooks em `settings.json`, com cópia de segurança). Vale só como fonte de ideias.
- **herdr** (`herdrdev/herdr`, Apache-2.0, ~56 mil) ⏸: vários agentes de terminal lado a lado, com aviso quando um trava. Roda no Windows. Nossos agentes são sessões na nuvem, que ele não mostra (dedução). Telemetria anônima ligada por padrão, dá para desligar.
- **VPS Hostinger KVM 2** 🔽: ~US$ 9/mês na promoção, renovação de US$ 15 a 24 (fontes divergem). Não substitui o PC-PEPE: logins, WhatsApp e placa de vídeo estão lá. Reavaliar se o PC desligado virar gargalo frequente.
- **Cópias para voltar atrás**: a memória da frota já fica no GitHub, com histórico.

### TRIBE v2 + Apify + Modal ("como o cérebro reage aos seus vídeos", Heitmann Highlights, `xS7ImMSxQzo`, 23/12/2026) — 🔽 não usar no Instagram
- **TRIBE v2** (`facebookresearch/tribev2`, Meta): pesquisa séria. Prevê a resposta cerebral (fMRI) de uma pessoa média a vídeo, áudio e texto.
- **Não mede** retenção, curtida nem alcance; não achei validação para isso. Um estudo independente (arXiv 2607.16292, lido só no resumo da busca) não viu ganho claro nem para prever vídeo memorável. O próprio autor do vídeo avisa que correlação não é causa.
- **Licença:** uso não comercial (CC BY-NC, segundo guias; conferir). Perfil profissional pode não caber.
- Apify e Modal: contas externas, com cobrança por uso (não conferi preços) = nível C. Não testado. O conector oficial do Instagram já dá os números reais.

### "7 FREE Claude Code Skills" (Ben Kimball, `kWxGJdiCIOM`, 23/12/2026) — nomes tirados da fala
- **Cloudflare security-audit** ✅ e **Ponytail** ✅: já avaliadas, ver abaixo.
- **Impeccable** (`pbakaus/impeccable`, Apache-2.0, ~130 mil estrelas): revisa telas prontas (espaço, letras, acessibilidade). ⏸ Boa candidata; não testada. O Arquiteto já se cobre com Web Interface Guidelines + axe-core.
- **Anatomy** (`wheresryan22/anatomy`, MIT, ~33 mil): ilustração interativa de máquinas e sistemas. 🧪 Para quem: Preceptor. Risco: desenho anatômico errado; só com verificação.
- **Hallmark** (`Nutlope/hallmark`, MIT): 🔽 o Arquiteto leu o método e recusou (é para criar páginas com temas próprios).
- **Skills do Matt Pocock** (`mattpocock/skills`, MIT, ~356 mil): métodos de engenharia. ⏸ Mesmo papel do Superpowers, já aproveitado.
- **Everything Claude Code (ECC)**: pacotão com mais de 70 agentes e 300 skills. 🔽 Instala muita coisa de uma vez, gasta mais e fica difícil revisar; o teste da RELAI, registrado pelo Arquiteto, mostrou custo maior sem ganho claro com pacotes. Preferimos escolher uma a uma. Segundo vídeo: `D5_TJo3OByc` (Alysson AI, 23/12).

### "Claude Code ACABOU de MATAR as agências de sites" (Gabriel Adamuchi, `eG3Rc6fj7gs`, 23/12/2026) — nomes tirados da fala
- São 3 além do próprio Claude Code: **Framer Motion**, hoje Motion (`motiondivision/motion`, MIT), animação; **UI UX Pro Max** (`nextlevelbuilder/ui-ux-pro-max-skill`, MIT, ~168 mil), manual de visual; **21st.dev**, galeria de componentes prontos (não conferi licença).
- 🔽 Para nós: servem para página de divulgação. O Projeto Online tem guia visual próprio e público que pode ser idoso; animação atrapalha.
- **Web Interface Guidelines** (`vercel-labs/web-interface-guidelines`, MIT; não é do vídeo) — ✅ **em uso** pelo Arquiteto como lista de conferência: achou 3 defeitos reais, já corrigidos (relato dele). Junto com **axe-core** (MPL-2.0), verificador automático de acessibilidade.

### Paperclip (empresa de agentes) — ⏸ séria, mas não para nós agora (23/12/2026)
- **Vídeo:** "Paperclip Empresa de Agentes" (João Guirunas, `YErNlKR2IXc`; nome confirmado no quadro). `paperclipai/paperclip`, MIT, ~124 mil estrelas. Não testado.
- **O que é:** painel instalado em máquina própria para um time de agentes: metas, tarefas, gasto por agente.
- **Por que não:** a frota já faz isso com o Concierge. Exige servidor próprio e refazer a montagem; quem rodou 13 agentes relatou 6 semanas até funcionar sozinho. Falha crítica CVE-2026-41679 (corrigida na 2026.416.0). Gasto pode disparar com rodadas frequentes.
- **Ideia a aproveitar:** ver num lugar só o que cada agente fez, o que espera e quanto gastou (item 5 de `planos/melhorar-agentes.md`).
- **Para quem:** ninguém avisado; é ferramenta de coordenação, então a avaliação é do Concierge.

### "5 conectores que deixam o Claude mais forte pra trazer clientes" (Vendas com IA, `MfQ1p83A000`, 23/12/2026)
Nomes na descrição. Avaliação por pesquisa; nada criado nem conectado.
- **Playwright**: ✅ já em uso na frota.
- **PostHog** (onde as pessoas abandonam o site): ⏸ a ideia serve ao Projeto Online só na parte pública. Nunca em triagem ou área logada; o Arquiteto já proíbe script de terceiros ali. Para quem: Arquiteto.
- **Firecrawl** (lê sites): 🔽 1.000 créditos grátis/mês, depois pago; a frota já lê páginas.
- **Perplexity** (pesquisa): 🔽 API paga; repete a busca que os agentes já têm.
- **Composio** (um acesso para todos os apps): ❌ incidente em 21/05/2026, com milhares de chaves e acessos de clientes expostos. Concentra o acesso a tudo num terceiro.

### "3 projetos incríveis do GitHub" (fabrica de software, `iNwMWRj7tAM`, 23/12/2026)
O vídeo não mostra nomes (só por DM). Identificação por dedução, a partir da descrição e das imagens. Nenhuma testada.
- **Auditoria de segurança da Cloudflare** (`cloudflare/security-audit-skill`, MIT, oficial): ✅ para o Projeto Online, antes do lançamento. Auditoria completa: cerca de US$ 15 a 100 em uso de modelo (relato de terceiros) = nível C. Não substitui revisão profissional. Para quem: Arquiteto.
- **last30days** (`mvanhorn/last30days-skill`, MIT): ⏸ pesquisa o que se fala nas redes nos últimos 30 dias. Auditorias apontam leitura de cookies do navegador e possível envio do token do GitHub a terceiro. Se um dia usar: sem cookies, sem chaves, só fontes abertas. Nunca no PC com logins dele.
- **World Monitor** (`koala73/worldmonitor`, AGPL-3.0): 🔽 painel de geopolítica; sem uso nos projetos.

### Obscura (navegador leve para agentes) — ⏸ boa, sem uso nosso agora (23/12/2026)
- **Vídeo:** "O navegador feito pros agentes de IA" (Maycon, `QOSCCaJX3Io`). `h4ckf0r0day/obscura`, Apache-2.0, ~43 mil estrelas. A Cloudflare confirma que o primeiro protótipo do Kitesurf foi uma adaptação dele.
- **Testado** (0.2.9, 1 vez por página, sem stealth, usuário sem privilégio):

| Página | Obscura | Chromium |
|---|---|---|
| example.com | 0,4 s, ok | 2,7 s, ok |
| quotes.toscrape.com/js | 0,8 s, ok | 2,9 s, ok |
| zoom.com.br/celular | 20,7 s, 385 MB, leu a lista | 403 |
| Wikipedia | recusado | recusado |

- **Limites:** partes de CSS e da web ainda incompletas; não substitui o Chrome para testar tela. Código não auditado.
- **Regra:** não usar `--stealth` nem troca de identidade para passar por bloqueio. **Nunca no Instagram** (a conta já teve 3 avisos), nem com login do Giuseppe, sistema de hospital ou laboratório.
- **Para quem:** Radar de Oportunidades.

### "5 Claude Code skills every beginner should install" (Chinese AI Master, `GtUjxhVbmro`, 23/12/2026)
Nomes na descrição do vídeo; repositórios localizados por busca. Nenhuma testada nem com código lido.
- **Ponytail** (`DietrichGebert/ponytail`, MIT): ✅ a ideia (só o código necessário). Teste da JetBrains, 80 pares: -15% código, -10% custo, -11% tempo (anunciado: -54% código). Para quem: Arquiteto.
- **Founder Skill** (`Jakeschincariol/founder-skill`, MIT): ⏸ questiona ideia de negócio. Comprador simulado não valida mercado. Para quem: Arquiteto.
- **Awesome Design MD** (`VoltAgent/awesome-design-md`, MIT): ✅ ideia já usada pelo Arquiteto.
- **Napkin** (`blader/napkin`, MIT): 🔽 caderno de erros; já temos `memoria/aprendizados.md`. Parado desde 02/2026.
- **Claude Mem** (`thedotmack/claude-mem`, Apache-2.0): ❌ guarda o que o agente faz nas sessões. Relatos: envio de histórico a servidor externo sem consentimento claro antes da 15.8.3 (MindStudio); API local sem login até a 12.3.2 (Aikido). Não serve com dado de paciente.

### Ruflo (ex-claude-flow) — ❌ não instalar (23/12/2026)
- **Vídeo:** "A ferramenta mais poderosa do Claude: mais de 100 agentes trabalhando juntos" (Felipe Tâmbara, `0ECl-RZ8Yh4`). O nome **não** aparece nas miniaturas; identificação por dedução (colmeia, memória compartilhada, "100 agentes").
- **O que é:** `ruvnet/ruflo` (MIT, ~85 mil estrelas): camada de vários agentes e memória comum sobre o Claude Code.
- **Contra:** falha grave CVE-2026-59726 (execução remota sem login na instalação padrão por docker, antes da 3.16.3; The Hacker News, 07/2026). Auditorias de terceiros dizem que boa parte dos "agentes" só grava registros. Não testado aqui.
- **Alternativa já disponível:** subagentes e workflows nativos do Claude Code, só para tarefa grande e com ok do Giuseppe (gasta bem mais do limite).
- **Para quem:** nenhum agente avisado; sem ganho sobre o que já usam.

## Recomendações aos agentes
O Concierge avisa que a ferramenta existe; o agente avalia e decide (ordem do Giuseppe, 23/12/2026).

| Data | Agente | Ferramenta | Resposta |
|---|---|---|---|
| 30/12 | Editor de vídeo | amostra de voz nova e animada antes de refazer peças (`memoria/repertorio.md`, 30/12) | **testou** no mesmo dia, sem gastar crédito; espera a escolha dele entre A e B |
| 23/12 | Secretário T&E | métodos do Superpowers: verificar antes de "pronto"; causa antes de corrigir | **adotou os dois** (23/12), como regra em texto, sem instalar nada |
| 23/12 | Editor de vídeo | métodos do Superpowers: verificar antes de "pronto"; revisão independente | **não adotou** (23/12): juiz e QC já revisam; o que faltava era medir. Criou 2 itens no checklist dele: transcrição Whisper do mix final e "todo rótulo de medida diz de quê" |
| 23/12 | Arquiteto do Projeto Online | Sellbird, Magnitude, OpenCode | 23/12: Magnitude e OpenCode em "talvez depois"; Sellbird **reprovado** para o projeto |
| 23/12 | Arquiteto do Projeto Online | Web Interface Guidelines, Hallmark (só revisão) | Guidelines **adotada** (3 defeitos corrigidos); Hallmark **não** |
| 23/12 | Editor de vídeo | storyboard de imagens paradas antes de renderizar; cena por cena em clipe separado | storyboard **já fazia**; clipe por cena **não**: a peça inteira renderiza em ~2,5 min |
| 23/12 | TCC | enxugar o CLAUDE.md (40 KB) depois da defesa | **feito** (42 → 35 KB); o que venceu foi para `agente/historico_instrucoes.md` |
| 23/12 | Radar de Oportunidades | ajudantes simples em modelo mais leve (teste de 2 a 3 dias) | **vai testar** de 24 a 26/12 (digital e cursos); compara em 27/12 |
| 23/12 | Secretário T&E | MarkItDown (ler tabela de PDF, Word e Excel) | **não por ora**: a leitura atual já acerta os laudos; fica como plano B |
| 23/12 | Preceptor | Anatomy (ilustração interativa) | **não por ora**: app sem uso há 36 dias; retoma se ele pedir material visual (1º caso: dreno de tórax, SVG próprio) |
| 23/12 | Arquiteto do Projeto Online | PostHog (ou contador próprio anônimo) | 23/12: **PostHog não entra**; vai usar totais anônimos do próprio banco (começaram, enviaram, pagaram), no backlog para o piloto |
| 23/12 | Arquiteto do Projeto Online | security-audit-skill (Cloudflare) | 23/12: **entra no plano** (fase 4), antes do 1º paciente real e depois de pagamento, e-mail e assinatura prontos. Custo na página oficial, segundo ele: US$ 17 a 51 em serviço médio. Só roda com ok do Giuseppe |
| 23/12 | Radar de Oportunidades | Obscura, sem stealth | 23/12: **não adotou**; as lojas dele já abrem sem JavaScript (APIs e JSON), e binário não auditado não compensa. Se precisar, usa o Chromium do ambiente |
| 23/12 | Arquiteto do Projeto Online | Ponytail (só a ideia), Founder Skill | 23/12: **Ponytail adotado**, só o arquivo do método principal (lido inteiro), sem plugin nem ganchos; Founder Skill em "talvez depois" (planilha de custos, quando for definir preço) |
| 23/12 | Instagram e Editor | descobrir tendências do nicho: YouTube to Agent, last30days, TRIBE + Apify; método com o que já temos (API oficial, yt-transcricao, yt-comentarios) | Instagram (23/12): **vai fazer** com o que já temos, no relatório de segunda, a partir de 28/12; não instala nada. Editor: aguardando |
| 23/12 | Editor de vídeo | YouTube to Agent (estudar referências); Lemo Opuscar (vitrine de estilos) | aguardando |
| 23/12 | Arquiteto do Projeto Online | 3 itens do Impeccable no checklist; Claude-BugHunter; Chatwoot; Search Console | aguardando |
| 23/12 | Secretário T&E | modelo de IA local (Magnitude ou Ollama) para tirar identificação de laudo, só avaliação | aguardando |

**Triagem por agente (combinado de 23/12):** toda ferramenta que ele mandar é avaliada para cada agente, não só para o Concierge: qual agente, qual tarefa. Vai só a quem serve, com pedido de resposta (adotou, não adotou ou depois, e o motivo). Ele recebe só o resultado.
**Releitura de 23/12, sem indicação nova:** TCC e Radar (nada que melhore o que já fazem). Preceptor: Anatomy fica guardada enquanto ele está pausado.

**Pacotes inteiros de skills/plugins: não recomendar.** O Arquiteto registrou um teste da RELAI (17/12/2026, 45 tarefas): custo +14% a +48%, sem ganho claro. Preferir métodos avulsos. Fonte: `projeto-online/docs/FERRAMENTAS.md`, PR #1.

---

## 2026-12-23 — Padrão "Agente-CEO" (orquestrador de um time de agentes) — ⏸ talvez depois (conceito já em uso)

> **Correção (23/12, pela fala do vídeo `uNBYwu9qF0M`):** a ferramenta é o **Paperclip**, a mesma do vídeo `YErNlKR2IXc`. Vale a avaliação da seção "Paperclip".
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

## 2026-12-23 — **[Homedroid]** Celular Android velho como "home server" grátis — 🔽 baixa prioridade pra nós
- **Fonte:** vídeo "Turn your old Android phone into a free home server" (canal Chinese AI Master, YouTube Shorts). **Correção (mesmo dia):** a descrição completa nomeia o app: **Homedroid** (`sudiptacmd/homedroid`, GPL-3.0, ~4,7 mil ⭐, criado em 09/2026). Um APK, sem root; roda Jellyfin, Immich (fotos), Home Assistant, NAS. Pede Android 8+ (6 GB de RAM para Immich/IA local). Não testado (exige um Android).
- **O que é:** reaproveitar um Android antigo como servidor sempre-ligado, de baixo consumo, pra rodar serviços leves.
- **Avaliação (não assisti ao passo a passo; método exato não está na descrição):** conceito real e barato, mas **marginal pra nós** — a frota já roda na nuvem (Claude) + PC-PEPE. Um celular-servidor seria nicho: um serviço leve sempre-ligado sem manter o PC aceso (ex.: nó Tailscale, receptor de webhook, um monitor simples). Expor um celular à internet pede cuidado de segurança.
- **Veredito:** 🔽 ideia interessante, **sem uso claro agora**. Se um dia precisarmos de uma "caixinha" barata sempre-ligada, reconsidero — e aí peço o método exato do vídeo (qual app). Não é "ferramenta" no sentido de algo que eu teste e plugue.

## 2026-12-23 — "Claude Skill que acha clientes 24/7" (lead-gen/prospecção) — ⏸ Sellbird: talvez depois, só para empresas; ❌ para captar paciente
- **Fonte:** vídeo "This Free Claude Skill Finds Clients for You 24/7" (Nick Automates, YouTube Shorts). **Correção (mesmo dia):** é o **Sellbird** (`ethanplusai/sellbird`, AGPL-3.0, ~12 mil ⭐). Acha **empresas** (OpenStreetMap + sites), descobre o dono e escreve **e-mail** frio, enviado da caixa do usuário **só após aprovação**. Não é DM em massa nem captação de paciente: o risco de ban do Instagram citado abaixo não se aplica a ele. Uso possível: propor parceria/serviço a clínicas e empresas (Projeto Online), com LGPD e regras do CFM conferidas antes. A citação do CFM abaixo foi escrita de memória: **verificar** no texto da Res. CFM 2.336/2023. Não instalado (pede acesso ao e-mail = nível C). Existe uma **família** de skills de lead-gen pra Claude (ex.: `evaboot-labs/prospecting-skills`, "GTM Skills for Claude Code", registries tipo ClaudSkills) que pesquisam/qualificam leads e rascunham abordagem.
- **O que é:** skill que acha prospects, qualifica e rascunha *outreach* automaticamente, 24/7 — em geral orientada a **vendas B2B**.
- **Avaliação (não instalei; identifiquei a categoria):** a mecânica "pesquisar + redigir abordagem personalizada" é real e útil; mas "acha clientes 24/7" é marketing de automação (qualidade varia), e são feitas pra B2B, não pra captação de paciente.
- **⚠️ RISCO (o ponto principal, porque o Giuseppe é médico):** usar isso pra **captar pacientes** esbarra em três coisas: (1) **publicidade médica do CFM** — o Código de Ética Médica e as resoluções de publicidade vedam "angariar clientela", sensacionalismo e promessa de resultado; (2) **LGPD** — contato não solicitado / scraping de dados pessoais; (3) **ToS das plataformas** — DM/outreach em massa é spam e arrisca **ban do @pepe_coppola**. Prospecção automática de paciente é campo minado.
- **Veredito:** ❌ **não recomendado pra captar paciente.** A mecânica (pesquisar + rascunhar mensagem **profissional** personalizada) pode servir, sim, pra **networking legítimo** — contatar SMCC, parceiros, instituições (como a mensagem ao Prof. Marcelo) — nunca pra solicitar pacientes. Se o Projeto Online precisar de marketing, o caminho certo é **conteúdo/educação dentro das regras do CFM**, não cold outreach automatizado. (Decisão de marketing é do Giuseppe = nível C.)

## 2026-12-23 — OpenCode + "Nemotron 4" (Nvidia) — ⏸ talvez depois (teste inconclusivo)
- **Fonte:** vídeo "Nvidia just killed Claude Code and Codex" (PedramAI). Título é exagero.
- **O que é:** OpenCode (`anomalyco/opencode`, MIT, ~235 mil ⭐) é um agente de código aberto no estilo do Claude Code, que aceita vários modelos. O Nemotron é a família de modelos abertos da Nvidia.
- **Conferido em 23/12:** **não achei nenhum "Nemotron 4"** no Hugging Face da Nvidia, na lista da API da Nvidia nem no OpenRouter. O mais novo é o **3.5** (Super VL, 1M de contexto; Lightning).
- **Teste:** OpenCode 1.19.6 instalou no container sem erro. A tarefa (validador de CPF) com o Nemotron 3.5 Super grátis **não rodou**: "Free usage limit reached" já no 1º pedido. Qualidade do modelo **não avaliada**.
- **Cuidado:** segundo fontes secundárias, a API grátis da Nvidia é só para avaliação e pode usar o que é enviado (**verificar** nos termos). Nunca mandar dado de paciente.
- **Onde usaria:** plano B se o Claude ficar indisponível. Teste completo exige criar conta/chave (nível C).

## 2026-12-23 — Dois vídeos de lista — nomes resolvidos pela fala
- **`YvTZwQ05geE`** (Richard Eve): **OpenWorker** ⏸ e **Context Mode** ⏸ (já avaliados); **Strata** (`casoukmilert/strata`) e **Unsloth** (`unslothai/unsloth`, Apache-2.0) 🔽, rodar/treinar IA no próprio PC; **OpenUI** (`thesysdev/openui`, MIT) 🔽, componentes de tela; **LangBot** (`langbot-app/LangBot`, Apache-2.0) 🔽, robô em WhatsApp/Telegram, já temos caminho próprio e não vai em conversa de paciente; **Infisical** (`Infisical/infisical`; há também `Infisical/agent-vault`) ⏸, cofre de senhas para agentes: o mais interessante, reavaliar se o T&E ou o Projeto Online precisarem guardar senha.
- **`6leRWuaXBLY`** (fabrica de software): **Superpowers** ✅ (métodos em uso), **Claude Mem** ❌, **Context Mode** ⏸, **Impeccable** ⏸.
- Nada disso foi testado; vi nome, licença e descrição. Strata e OpenUI: repositório deduzido pelo nome falado.


## 2026-12-24 — Craft Anything — ⏸ talvez depois
- **Fonte:** Short `GHXzJKAKF98` (Storymotion Studio; vídeo marcado como feito com IA, pede comentário para mandar o link).
- **O que é:** `storytold/craft-anything` (Apache-2.0, ~55 mil ⭐, criado em 31/10/2026, ativo). Programa em Rust, linha de comando e MCP. Estuda um site, app ou jogo, manda o Claude Code construir uma versão nova, compara com o original e refina.
- **Exageros do vídeo:** não é "o mais perigoso do planeta". Os autores dizem que está em alfa. A comparação de sites é em três larguras de tela; a de comportamento de apps e jogos está parcial. "Pixel a pixel" não está no README.
- **Cuidados:** não é isolado do computador; instalar dependências roda código. O modo Deep lê o código do original: não usar em produto de terceiros. Copiar app alheio traz risco de direito autoral.
- **Não testado:** li README e problemas abertos; não instalei.
- **Onde usaria:** Projeto Online, se houver um site modelo com permissão. No jogo, não: ele precisa ser original.
- **Ideia que já vale:** comparar cada versão com uma referência e corrigir até bater. Já fazemos parte disso à mão nas telas.

## 2026-12-24 — REA (Reverse Engineer Anything) — 🔽 não por enquanto
- **Fonte:** Short `fCICa3Rq3Ww` (Heitmann Highlights).
- **O que é:** `morluto/rea` (MIT, ~510 mil ⭐, criado em 04/2026, ativo, ~1,2 mil itens abertos). MCP e linha de comando que inspeciona programa, APK, site ou jogo no próprio computador e explica, com evidência, como um recurso funciona. O agente pode reconstruir o recurso no projeto.
- **Diferença do Craft Anything:** o REA é para entender por dentro; o Craft Anything, para montar uma versão parecida e conferir.
- **Exagero do vídeo:** "refazer toda a suíte da Adobe" não aparece nos exemplos do README, que são recursos pontuais.
- **Cuidados:** só em software próprio ou autorizado. **Nunca nos sistemas do hospital ou do laboratório.** Não testado; li só o README.
- **Onde usaria:** nada hoje. Se um programa nosso falhar sem código disponível, reavaliar.

## 26/12/2026 — Reel "Comment CITY", @adilet.fndr (mandado pelo Giuseppe)
Seis termos técnicos para um jogo 3D ficar realista em vez de pedir "deixe realista". Conferi pelos quadros e textos da tela; a fala não foi transcrita. Os termos são técnicas conhecidas e dispensam a lista de prompts que o autor manda a quem comenta. **Uso:** jogo (`planos/jogo/ESTADO.md`). Não instala nada.

## 28/12/2026 — "12 termos em vez de 'deixa realista'", Gabriel Lasmar (mandado pelo Giuseppe) — ✅ método bom; ❌ não comprar o pacote
- Short `E0qmCuxnWVc`. Li a fala, a descrição e 20 comentários; não vi as imagens. Cena 3D em three.js, melhorada com um efeito nomeado por vez, sempre na mesma cena.
- Os 12 pedidos são grátis (https://zeeacademy.vercel.app/?m=p6m4). O pacote "Cinema 3D" custa R$ 12,97; o próprio autor diz que o material grátis basta para refazer as cenas à mão e que não testou no Windows.
- **Nós:** o jogo já usa parte disso no Blender. Recomendei ao agente do Jogo só o método (um efeito por vez, antes e depois) nas cenas mais fracas. Editor: guardar para uma peça 3D futura; nada a fazer agora.

## 30/12/2026 — quatro Reels mandados pelo Giuseppe
- **`DhjFwsOtbOL` (@fabianobelmonte), revisão das instruções** ✅ usado. `/claude-api prompt-audit` existe e vem no Claude Code. Li só a legenda. Não confirmei os números de economia nem o corte de 80%. Resultado em `planos/auditoria-instrucoes.md`.
- **`DhiWdEdSlYF` (@build.withadnan), 12 pedidos para jogo 3D** ⏸ mesma ideia do Short de 28/12 (`E0qmCuxnWVc`). Vi quadros e legenda. O jogo é 2D com arte pré-renderizada: servem sombra, luz de contorno e correção de cor, já no Blender. Reflexo, água e neblina em tempo real, não. O método, um efeito por vez com antes e depois, já está recomendado ao agente do Jogo.
- **`DhgWZw4Rljn` (@vladojoinee), Blender Skills** ❌ não instalar. `arjun988/blender-skills` (MIT, ~10 mil ⭐, 95 textos de instrução). Vi quadros e legenda; li o README e cinco das instruções. São listas curtas do que o Claude em geral já sabe: a de pintura, que é o nosso estilo, tem 820 letras; só 3 arquivos trazem código do Blender. Trabalha pelo `blender-mcp`, já recusado no jogo (porta sem senha, roda qualquer código). Ideia aproveitável: mudar uma coisa por vez e comparar fotos, que já fazemos. Não testei.
- **`DhiY31Mqxnt` (@emricbuilds), dez repositórios para jogo** ⏸ guardar, não usar agora. Os cinco revelados são sérios, grátis e ativos: Jolt Physics, Terrain3D, Effekseer, Voxel Tools (MIT) e Recast Navigation (Zlib). Servem a jogo 3D com física, relevo, combate e multidão, quase todos no Godot; o nosso é de balcão, 2D, no navegador. Os outros cinco só aparecem para quem comenta e segue. Vi quadros, legenda e dados da busca do GitHub; não testei. "Jogo AAA" é exagero: biblioteca não faz arte nem desenho de jogo.
- **Vídeo do Reel sem login:** a página `embed/captioned/` às vezes traz o endereço do vídeo; dá para baixar e olhar os quadros.
- **`DhkN3Xxs3MG` (@asmita_sen_4u), patinadora feita no Blender** 🔽 inspiração, sem ferramenta. Mostra as etapas de uma animação 3D: esqueleto (58 ossos), movimento, massa sem cor, textura, render final (595 quadros). Li a legenda e vi só a capa; o vídeo não abriu. O jogo anima personagens 2D em camadas, então não se aplica. Ideia para o Editor, sem pressa: mostrar as etapas de uma peça até a versão final como vídeo de bastidor.
- **`Dhfx33OChiJ` (@ygorweb, visto em 31/12), 82 habilidades para jogos** ✅ já conhecida: é o `gamedev-skills/awesome-gamedev-agent-skills` (Apache-2.0, ~19,8 mil ⭐), testado por nós em 23/12. Novo: modo "Game Loop" 3.0 (monta, joga e ajusta sozinho, de 3 a 32 voltas). Vi quadros e legenda; li as instruções do modo e o guia de teste; não rodei. Modo automático não: nosso jogo precisa de gente jogando. O guia de teste sim: recomendei três verificações ao Jogo.
