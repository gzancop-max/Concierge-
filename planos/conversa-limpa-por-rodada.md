# Conversa limpa por rodada (aprovado pelo Giuseppe em 23/12/2026)

Aprovado: começar pelo Radar e seguir para os outros, um de cada vez, conforme cada um der certo.

## Como fica
- **Conversa dele com o agente:** uma por agente, nome fixo. Quando pesar: agente atualiza o ESTADO.md, eu confiro, abro outra com o mesmo nome, aviso ele e arquivo a antiga.
- **Rodadas repetidas:** rotina com sessão nova a cada disparo. Lê CLAUDE.md + ESTADO.md, faz, atualiza ESTADO.md.
- **Arquivar:** o sistema não arquiva sozinho. Eu arquivo as rodadas concluídas no pulso da manhã e na rodada da tarde. Rodada com pendência fica aberta e eu aviso.
- **Nunca excluir** sessão. **Nunca apagar** rotina: apagar a rotina apaga as sessões que ela abriu. Só desligar.
- Conversa inteira não vai para o repositório (pode ter dado de paciente).
- Sessão nova começa na branch padrão: o prompt da rotina precisa dizer qual branch usar, enquanto o trabalho estiver fora da main.

## Critério para passar ao próximo
Rodada completa, painel e commit na branch certa, ESTADO.md atualizado, nada esquecido, gasto anotado (antes x depois). Falhou: religar a rotina antiga.

## Ordem
1. Radar (pedido enviado em 23/12; teste na rodada de 24/12, 06:36; antiga: `trig_01WajtiBT23JYiPkDq7wpSTZ`)
2. TCC
3. Editor (rotinas noturna e catalogação; a conversa dele por último, está no meio de vídeos)
4. Instagram: roda de hora em hora; testar uma conversa por dia, não por rodada
5. Concierge
- Preceptor: pausado; ao voltar, já nasce assim. Secretário T&E e Arquiteto: só conversa, sem rotina.

## Conferir em 24/12, pulso das 07:40
Sessão nova abriu? Branch certa? Painel e relatório do dia? ESTADO.md? Gasto? Depois arquivar a sessão da rodada.

## Radar: avaliação em 23/12 (aguardando resposta do Giuseppe)
47 dias: 27 avaliações, 21 não gostei, 5 gostei, 1 compra (kit Bosch). Último voto em 13/11; lista de desejos vazia; ~590 dólares de tabela no total. Proposta: parar a caçada diária e virar **comprador pessoal sob demanda** (ele fala o que quer e até quanto; pesquisa uma vez; script confere o preço; aviso só no alvo; sem painel nem voto). Se ele aprovar, desligar a rotina do Radar (nova e antiga) e o piloto da conversa limpa passa a ser o TCC.

### Radar, resposta do Giuseppe (23/12) e proposta revista
Ele não quer só lista de compras: a ideia é o Radar **descobrir sozinho** ofertas excelentes, imperdíveis, de coisas úteis para uma pessoa e para um médico como ele. Queixas: achados pouco úteis, desconto fraco, sites bloqueados.

**Teste em 23/12:** a prévia pública do Telegram abre sem login nem bloqueio (`https://t.me/s/pelandobr`: 110 ofertas em 24 h; `t.me/s/ofertaskabum`: 7). O Radar não usava Telegram (nenhuma menção na memória e nos scripts) e no mesmo dia teve 0 candidatas novas. Ofertas não conferidas; muita coisa irrelevante; não verifiquei se o canal é oficial do Pelando.

**Proposta (aguardando ok):** script simples lê os canais; filtro barato corta o ruído; só o que sobra tem preço histórico, loja e link conferidos; busca mais ampla (casa, tecnologia, dia a dia), com medicina à parte; sem voto nem painel obrigatório; aviso só do que for excelente, silêncio nos outros dias; lista do que ele quer fica opcional. Continua proibido driblar bloqueio. Teste de 2 semanas; se não trouxer nada que ele ache bom, encerrar.

**Retorno do Radar (23/12, 16:06 UTC):** ESTADO.md criado e memória limpa (188 → 117 linhas, commit 4475454). Não mexeu no CLAUDE.md nem nas rotinas: exige ok do Giuseppe na conversa dele, não repassado por mim. Respeitar. Rotina antiga segue ligada; a caçada de 24/12 roda na conversa antiga, então **não há teste em 24/12**. Aguardar a decisão sobre a reforma e fazer tudo de uma vez.

## 23/12, 13h20: Radar aplicado (ok direto do Giuseppe)
- Commit 290248b em `claude/sweet-clarke-c0047y`. Rotina nova `trig_01APn9aG9vCUWspopyb7h3p4` (6:36, conversa nova). Antiga `trig_01WajtiBT23JYiPkDq7wpSTZ` desligada, sem apagar.
- **Atenção:** a rotina nova nasce sem o repositório; o texto manda anexar. Rodada de verificação disparada em 23/12. Se travar, o Giuseppe precisa incluir o repositório na página da rotina, ou eu volto à antiga.
- Aviso ao Giuseppe: ler `memoria/teste-canais.md` às 7:40 e procurar `AVISAR:`. Resultado final em 06/01/2027.

## 23/12, 13h20: a rotina nova falhou no teste; contorno em uso
- A conversa aberta pela rotina nasce **sem o repositório e sem a ferramenta de anexar**. `trig_01APn9aG9vCUWspopyb7h3p4` foi desligada.
- **Contorno, sem depender do Giuseppe:** na rodada das 7:40, o Concierge abre a rodada do Radar com `create_session` (ambiente `env_013RqkvV2qzFnz7nmkabh2eC`, `source_url` do repositório, `source_revision` e `outcome_branch` = `claude/sweet-clarke-c0047y`, etiqueta `radar-diario`), com o mesmo texto da rotina. Às 16:20 lê `memoria/teste-canais.md` e arquiva a conversa concluída.
- Alternativa definitiva: o Giuseppe adiciona o repositório na página da rotina, e ela volta a ser ligada. Vale para os próximos agentes: criar rotina de conversa nova só funciona com o repositório incluído nela.

- 23/12, 13h20: a conversa aberta por `create_session` com `source_url` funcionou (leu os canais e conferiu preços). É o modelo para todos os agentes: quem abre a conversa é o Concierge, já com o repositório. Migrar um por vez e só desligar a rotina antiga depois de a nova funcionar (no Radar eu desliguei antes de testar: não repetir).
