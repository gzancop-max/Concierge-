# Última Parada: ferramentas (pesquisa de 23/12/2026)

*Nada foi instalado nem testado. **[E]** = estimativa ou julgamento meu; o resto traz a fonte. Li páginas e resumos; não assisti a vídeos. O Reddit bloqueou a leitura direta, então não há citação de lá.*

## 1. Recomendação

| Parte | Escolha |
|---|---|
| Motor | **Phaser 4.3 + TypeScript**; HTML para textos longos; Electron se for para a Steam |
| Objetos e cenário | **3D pré-renderizado no Blender por script**, com acabamento de pintura |
| 12 personagens | **Imagem por IA com ficha de referência**, expressões editadas só no rosto, camadas separadas. Se for vender na Steam, avaliar ilustrador humano |
| Animação | **Camadas e código no Phaser**, sem Spine |
| Som | **Sonniss + Kenney** nos efeitos; **ACE-Step 1.5** local na música, com seleção |

**Custa zero:** motor, Blender, testes, efeitos e música local. Personagens também, se houver ao menos 20 GB livres no PC (seção 3).

**Exige dinheiro (só com ok):**
- Personagens por API paga: **US$ 30 a 60 [E]**.
- 12 personagens com ilustrador, 8 expressões cada: **US$ 1.440 a 4.320** (iniciante) ou **US$ 4.920 a 12.720** (nível médio). Conta minha (base + 7 expressões extras) sobre a [tabela da VN Paths](https://vnpaths.com/how-much-does-it-cost-to-make-a-visual-novel/).
- Steam: [US$ 100 por jogo](https://partner.steamgames.com/doc/gettingstarted/appfee), recuperáveis após US$ 1.000 de receita.

**O maior risco é a arte dos personagens, não o motor.** O primeiro teste é uma cena de 30 segundos que prova isso (seção 8).

## 2. Motor

| Motor | Versão e licença | Para este jogo |
|---|---|---|
| **Phaser** | [4.3.0, 10/12/2026](https://github.com/phaserjs/phaser/releases); MIT | **Escolhido.** Luz, filtros, partículas e arrastar prontos; ~401 KB comprimido |
| Godot | [4.8, 10/12/2026](https://godotengine.org/download/linux/); [MIT](https://godotengine.org/license/) | Segundo lugar; vence se for só computador |
| PixiJS | [8.24.0](https://registry.npmjs.org/pixi.js/latest); MIT | Teríamos de montar mais peças; web puro, ainda mais [E] |
| Defold | [1.14.2](https://github.com/defold/defold/releases); [licença própria](https://www.defold.com/license) | Leve, mas sem vantagem clara aqui [E] |
| Unity | [6000.7.1f1](https://unity.com/releases/editor/whats-new); Personal [até US$ 200 mil](https://unity.com/en/products/pricing-updates) | Pesado para agente em container [E] |

**Por que Phaser:**
- **O agente vê o que faz.** O container já tem Chromium e Playwright: joga, fotografa e corrige sem instalar motor. Um autor atribui seu jogo em Phaser a esse [ciclo de jogar e avaliar](https://github.com/acatovic/gothicvania-codex-demo).
- **O celular abre por link.** O Godot na web só usa o modo Compatibility, e a documentação [desaconselha o Safari](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html). Há relatos de [quedas no iPhone](https://forum.godotengine.org/t/game-crashes-randomly-on-ios-devices-html-export/114043) em versões anteriores; não achei confirmação na 4.8.
- **Texto:** cartas, livro-caixa e opções em HTML quebram linha e aumentam sozinhos. Limite: o HTML fica por cima do jogo, então nada é arrastado sobre ele [E].
- **Há precedente na Steam:** Codex Mortis usa [PixiJS e Electron, com código do Claude Code](https://nativefirst.ai/blog/agent-built-games-2026/), e tem [83% positivas em 110 análises](https://store.steampowered.com/app/4084120/CODEX_MORTIS/).

**Contras reais:**
- O Phaser 4 é novo: a 4.0 saiu em abril, e a 4.3 trouxe 175 correções. Fixar a versão.
- A luz tem relevo e autossombra, mas [10 luzes por padrão](https://raw.githubusercontent.com/phaserjs/phaser/master/skills/lighting/SKILL.md). Não vi sombra de um objeto sobre outro: ela virá desenhada.
- Steam: o `steamworks.js` não tem versão nova [desde agosto de 2024](https://registry.npmjs.org/steamworks.js). A alternativa, [steamworks-ffi-node](https://github.com/ArtyProf/steamworks-ffi-node), chama a própria sobreposição de experimental. Testar cedo.

**Godot com agente também funciona:** cenas em texto e [exportação por comando](https://dev.to/abagames/godot-is-well-suited-for-game-development-with-ai-coding-agents-2lcm). Porém `--headless` usa [tela fictícia](https://docs.godotengine.org/en/stable/tutorials/editor/command_line_tutorial.html); fotos pediriam tela virtual, o que não testei.

**Regra técnica:** regras do jogo separadas do desenho, para os jogadores automáticos rodarem sem tela.

## 3. Arte

| Caminho | Consistência | Veredito |
|---|---|---|
| Vetor em código | Alta | Só interface, ícones e carimbos. Tende ao visual simples que o dono recusou [E] |
| **Blender** | Muito alta: mesma câmera, luz e material | **Objetos e cenário** |
| IA local | Média; exige ficha e seleção | **Personagens, primeira tentativa** |
| IA paga | Média a alta [E] | Reserva dos personagens |
| Pacotes prontos | Baixa entre si [E] | Só rascunho e sons |
| Ilustrador | A melhor em rostos [E] | Melhor opção para venda |

### Objetos no Blender
O defeito vira parte do modelo: riscar, trocar o selo, trincar, renderizar de novo. O mesmo objeto sai perfeito e defeituoso no mesmo ângulo, algo que a IA de imagem não garante [E]. Saem também o mapa de relevo para a luz do Phaser e a versão grande para a lupa.

- **Sem tela:** o [manual do 5.2](https://docs.blender.org/manual/en/5.2/advanced/command_line/arguments.html) traz `-b` e `--cycles-device CPU` (li pelo resumo da busca).
- **CPU:** usar Cycles. O EEVEE sem placa de vídeo tem [histórico de problemas](https://devtalk.blender.org/t/blender-2-8-unable-to-open-a-display-by-the-rendering-on-the-background-eevee/1436/19) e não confirmei a situação atual.
- **Instalação futura:** o pacote [`bpy` 5.3.1](https://pypi.org/project/bpy/) ocupa 428 MB no Linux e exige Python 3.13. O container tem 4 núcleos e 45 GB livres. Tempo por imagem: medir no teste.
- **Risco:** parecer "3D de computador". Resposta: textura pintada, contorno, filtro de pincel e a mesma correção de cor em tudo.

### Personagens por IA
1. Aprovar **um** personagem e o guia de estilo. 2. Gerar os outros com essa referência. 3. Editar só olhos, boca e sobrancelha, recolando sobre o mesmo corpo. 4. Separar camadas. 5. Aplicar a correção de cor do Blender.

| Modelo | Licença | Memória e disco |
|---|---|---|
| **FLUX.2 klein 4B** | [Apache 2.0](https://huggingface.co/black-forest-labs/FLUX.2-klein-4B); a versão 9B **não** é comercial | ~13 GB de vídeo; ~16 GB de arquivos essenciais |
| Qwen-Image-Edit-2511 | [Apache 2.0](https://huggingface.co/Qwen/Qwen-Image-Edit-2511); foco em manter o personagem | 57,7 GB completo; [versões reduzidas](https://huggingface.co/unsloth/Qwen-Image-Edit-2511-GGUF) de 12 a 22 GB, mais codificador |

- **Começar pelo klein 4B:** cabe na placa. Precisa de uns 20 GB livres com folga [E]; conferir o disco antes.
- **Pago:** Nano Banana 3 custa [US$ 0,05 por imagem em 2K](https://aistudio.google.com/docs/pricing). Prevendo ~560 tentativas nos personagens, dá uns US$ 28; com folga, US$ 30 a 60 [E].
- **Higgsfield:** 3,57 créditos na conta, 1 por imagem cotada. Não resolve.
- **Camadas automáticas:** o [See-through](https://github.com/shitagaki-lab/see-through) separa o personagem em até 23 partes e o código é Apache 2.0. Não achei a licença dos pesos: **não usar no jogo** até esclarecer. Separar por máscara.

### Ilustrador
Uma tabela britânica cobra [£350 a 500 por busto com até 8 expressões e £800 a 1.000 por cenário](https://pigeoncircles.carrd.co/). Doze bustos: £4.200 a 6.000. Meio-termo: contratar só os rostos.

### Steam e público
- **Regra atual:** declarar todo conteúdo feito com ajuda de IA que [vem no jogo e é consumido pelo jogador](https://partner.steamgames.com/doc/gettingstarted/contentsurvey). Imagens da loja [também entram](https://agenticindie.substack.com/p/the-code-is-the-art).
- **Para nós:** arte do Blender feita por script do Claude, textos e música também devem ser declarados. É a leitura prudente.
- **Reação:** jogos que declaram IA têm [menos recomendações](https://arxiv.org/abs/2608.11539), num estudo com 508 mil análises. Outro levantamento associa a declaração a [cerca de 53% menos análises](https://www.pcgamer.com/software/ai/data-analyst-finds-ai-stigma-on-steam-can-reduce-the-number-of-reviews-a-game-gets-by-around-53-percent-and-the-reviews-it-does-get-are-more-negative/). São associações, não causa provada.
- **Outro lado:** em pesquisa com cerca de 3.800 jogadores, [8% não comprariam e 43% não veem grande problema](https://gamedevaihub.com/will-players-punish-ai-art-in-games/). O pior é imagem de loja: 92% das análises que citam IA ali são negativas.
- **Conclusão:** serve para jogo pessoal e na web. Para vender, IA nos rostos e na capa é desvantagem real.

## 4. Animação e impacto

**Não comprar Spine agora:** [US$ 379](https://esotericsoftware.com/spine-purchase) e trabalho manual num editor. Funciona com [Phaser 4](https://esotericsoftware.com/spine-phaser). **Rive:** o plano grátis [mostra a marca deles](https://rive.app/pricing); sem ela, US$ 9 por mês. **DragonBones:** [MIT](https://github.com/DragonBones/DragonBonesJS), sem suporte declarado ao Phaser 4.

Em busto, atrás do balcão, 6 a 8 camadas bastam para respirar, piscar, reagir e entrar [E].

**Ordem de impacto por esforço [E]:**
1. **Arrastar com peso:** atraso leve, inclinação, sombra que cresce, encaixe e som por material.
2. **Som sincronizado** com carimbo, moeda, papel e gaveta.
3. **Reação do rosto** em menos de 0,2 s, antes do texto.
4. **Luz:** lampião quente oscilando; o trem passa e varre a cena.
5. **Vapor, chuva e poeira** em partículas, com camadas que se movem um pouco.
6. **Filtros:** vinheta, brilho e grão, com moderação.

A palestra [Juice It or Lose It](https://gdcvault.com/play/1016789/Juice-It-or-Lose) (GDC Europe 2012) mostra esse acúmulo de pequenos efeitos. Outra [alerta para a perda de imersão](https://gdcvault.com/play/1020861/Don-t-Juice-It-or). Li só resumos. Aqui, tremor de tela só no trem e no carimbo.

## 5. Som e música

| Fonte | Licença | Uso |
|---|---|---|
| [Sonniss GDC](https://sonniss.com/gdc-bundle-license/) | 2.0: comercial, sem crédito; proíbe revender os sons soltos e treinar IA | Trem, chuva, papel, metal, madeira |
| [Kenney](https://kenney.nl/support) | CC0, sem crédito (lido pela busca; a página bloqueou) | Cliques e interface |
| [ZzFX](https://github.com/KilledByAPixel/ZzFX) | MIT | Pequenos sons sintéticos |
| [ACE-Step 1.5](https://github.com/ACE-Step/ACE-Step-1.5) | MIT; 10,1 GB; a página indica opções a partir de 6 GB de vídeo | 5 ou 6 temas instrumentais |
| [Stable Audio 3 Small SFX](https://huggingface.co/stabilityai/stable-audio-3-small-sfx) | [Comunitária](https://stability.ai/license): até US$ 1 milhão por ano; uso comercial pede registro | Reserva |

- O ACE-Step não descreve na página os dados de treino e pede conferir originalidade e declarar IA. É o ponto mais frágil do "sem direito de terceiros".
- Sonniss é licenciado, não "próprio". Precisa ser aceito, ou o design precisa mudar.
- Guardar origem e licença de cada arquivo.

## 6. Testes

1. **Regras:** milhares de partidas sem tela com três jogadores (aleatório, cuidadoso, ganancioso). Um estudo com The Sims Mobile usou [modelo simplificado e milhares de simulações](https://arxiv.org/pdf/1811.06962) para achar desequilíbrios.
2. **Jogo real:** Playwright com toque e mouse, do menu ao fim, com sorteio fixo.
3. **Imagem:** [`toHaveScreenshot`](https://playwright.dev/docs/test-snapshots) no mesmo ambiente, com relógio parado, em celular e computador.
4. **Vídeo:** gravar e extrair quadros de cada animação para um revisor que não fez a tela.
5. **Desempenho:** o container não tem placa de vídeo; quadros por segundo dali **não valem**. Medir em celular e PC reais.
6. **Diversão:** pessoa. Agente não mede isso.

Foto não basta: no [Hacker News](https://news.ycombinator.com/item?id=47400868), demonstrações do Godogen foram chamadas de sem vida.

## 7. Repositórios

Li as páginas, não auditei o código. Estrelas de 23/12/2026.

| Repositório | Dados | Decisão |
|---|---|---|
| [phaserjs/phaser](https://github.com/phaserjs/phaser) | MIT; 41,1 mil; 10/12/2026 | **Usar.** Traz 33 instruções para agentes no pacote |
| [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) | Apache-2.0; 17,6 mil; conferido em 16/12/2026 | **Usar poucas:** `phaser-core`, `web-game-playtest`, `create-game-assets`. Copiar após ler; evitar instalar com `-y` |
| [ZzFX](https://github.com/KilledByAPixel/ZzFX) | MIT; 860; 01/10/2026 (npm) | Usar |
| [godogen](https://github.com/htdt/godogen) | MIT; 7,9 mil; data não visível | Só ler. Pode chamar API paga; não fixa versões |
| [blender-mcp](https://github.com/ahujasid/blender-mcp) | GPL-3.0; 40,9 mil; data não visível | **Não.** Porta sem senha, roda qualquer Python e coleta uso; script direto basta |
| [godot-ai](https://github.com/hi-godot/godot-ai) | MIT; 4,3 mil; data não visível | Só se mudar para Godot; exige editor aberto e coleta uso |

## 8. Primeiro teste

**Uma cena de 30 segundos:** balcão com três camadas; uma mala com e sem selo falso; **uma** pessoa com quatro expressões; arrastar da estante ao balcão, passar a lupa, carimbar; o trem passa.

**Passa se:**
- A mala e a pessoa parecem do mesmo jogo, na opinião de um revisor que não as fez.
- As quatro expressões são da mesma pessoa, sem corpo mudando.
- O defeito é visto na lupa, sem texto, numa tela de celular.
- Arrasta bem com o dedo e mantém 60 quadros por segundo num celular real.
- O agente refaz a mala com outro defeito sem ajuste manual.

**Se falhar:** no rosto, API paga ou ilustrador; no objeto, rever materiais; no desempenho, reduzir luzes e filtros.

**Antes:** instalar Phaser e `bpy` no container e verificar o disco do PC. Custo zero.
