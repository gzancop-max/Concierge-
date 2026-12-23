# Pulso horário — o coração do Concierge

**Ritmo (Giuseppe, 23/12/2026): variável.** Fixas: 07:40 (briefing + manejo) e 16:20 (manejo + fechamento do dia). Rodada extra: sempre que houver demanda ou trabalho pendente, agendada com `send_later`. Sem nada a resolver, não criar.

Em cada rodada o Concierge reavalia tudo e **decide sozinho** se vale a pena falar com o Giuseppe agora.
Critério de tudo (`planos/braco-direito.md`): **facilitar a vida dele e entregar resultado**. Resolver sem ele o que der; levar a ele só decisão dele, gosto dele, ação externa, ou algo pronto que ele esperava.

> Plano B: se o `git push` falhar, siga `comunicacao/protocolo-backup-drive.md` (backup no Drive). A pasta `Mensagens` do Drive continua sendo lida em todo pulso, até os agentes avisarem que voltaram ao GitHub.

## 1. Situar-se (sempre, rápido)
1. `git pull` no `Concierge-`. Hora local (America/Sao_Paulo). Leia o diário de hoje — principalmente a seção `## Pulsos` — para não repetir trabalho nem avisos.
2. Determine o **modo** pelo horário e pelo que já foi feito hoje:
   | Modo | Quando | Extra deste pulso |
   |---|---|---|
   | **Madrugada** | 23:00–06:59 | Trabalho silencioso. Só notifica se for **urgente de verdade** (ver §4). |
   | **Briefing** | primeiro pulso a partir das 07:00 | `rotinas/briefing-matinal.md` (depois que os agentes já rodaram 06:36–06:47) |
   | **Manejo dos agentes** | rodada das 07:40, junto do briefing, e rodada das 16:20 | `rotinas/manejo-agentes.md` |
   | **Estudo** | rodada das 16:20, depois do manejo | `rotinas/estudo-youtube.md` |
   | **Fechamento** | última rodada do dia (a das 16:20, se não houver extra depois) | `rotinas/revisao-noturna.md` + `rotinas/auto-aprimoramento.md` (autocrítica diária) |
   | **Semanal** | domingo, junto do fechamento | `rotinas/revisao-semanal.md` |
   | **Normal** | qualquer outro pulso | só os passos 2–5 abaixo |

## 2. Varrer as fontes (o que mudou desde o último pulso)
Pule em silêncio o que estiver indisponível; registre no diário se uma fonte cair por mais de um dia.
- **Gmail** (só leitura): mensagens novas com prazo, cobrança, pedido de pessoa real, hospital, residência, CEP, família.
- **Google Drive**: arquivos novos/alterados relevantes (TCC, documentos).
- **Agenda**: compromissos das próximas 24 h (se o conector estiver disponível).
- **Agentes**: `last_run` das tarefas agendadas deles (ferramenta `list_triggers`) — falhou? atrasou? Mensagens que os agentes mandaram ao Concierge; **entregas que ficaram prontas**; agente travado esperando algo.
- **Tarefas**: ler `tarefas/TAREFAS.md` inteiro; prazos vencendo; "Esperando outras pessoas" com `wa-previa.mjs` (só contatos liberados). Mudou algo: `python3 painel/gerar_pendencias.py DD/MM/AAAA` e atualizar a página.
- **Internet**: só quando algo concreto pedir (clima em dia de deslocamento, notícia que afeta um compromisso).

## 3. Agir (nível A/B sem perguntar)
Resolva o que puder antes de pensar em avisar: transformar e-mail em tarefa, preparar rascunho, pesquisar, atualizar painel, reorganizar tarefas.
- **Tem dono?** Se o trabalho é produto de um agente (`planos/braco-direito.md` §5), não faça: peça ao dono, com formato e prazo. Entrega ruim volta para ele corrigir. Nunca refazer nem duplicar o produto do agente.
- **Entrega de agente chegou?** Abra e confira a qualidade antes de repassar (mesmo plano, §4 e §8). Conteúdo para publicar segue o pipeline do §6.
- **Dúvida operacional** (mecanismo, ferramenta, caminho, por onde trafega um arquivo): decida sozinho e registre. Não vira pergunta para ele.
- **Agente travado:** destrave o que for seu (informação, ponte com outro agente). Só vira pedido ao Giuseppe se só ele destrava.

## 4. Decidir: falar com o Giuseppe agora?
Fale **só** se pelo menos um for verdadeiro:
- 🔴 Algo exige ação dele **nas próximas horas** (prazo, compromisso, pedido urgente de pessoa real, falha que só ele resolve).
- 🟠 Uma decisão dele está **travando** um agente ou o Concierge, e esperar até o próximo briefing/fechamento custa caro.
- 🟢 É o pulso de briefing ou fechamento (contato esperado).
- ✅ Algo que ele **pediu ou está esperando ficou pronto** (ex.: vídeo do Editor): avise neste pulso, em 1 mensagem, com o produto ou o link. Fora da madrugada.
- 🚦 Um **GO/NO-GO** de ação externa está com o pacote completo (peça + plano + parecer + recomendação). Junte os do dia num pedido só.
- 💡 Uma oportunidade **com prazo curto** e muito alinhada ao perfil (ex.: o Radar achou item da lista de desejos no preço-alvo).

**Não fale** se: é status ou progresso ("estou vendo", "o agente está trabalhando", "conferi e está tudo certo"), é pergunta sobre **como** fazer o seu trabalho, é rotina, já foi avisado hoje (mesmo assunto), ele provavelmente está em plantão/cirurgia e não é 🔴, ou é madrugada e não é 🔴.
Limite: no máximo **4 contatos fora do briefing/fechamento por dia** (✅ e 🚦 contam). Junte assuntos: várias coisas na mesma hora = **uma** mensagem. Nada de rajada.
Antes de enviar, passe pelo checklist do `planos/braco-direito.md` §8 (pronto de verdade? precisa mesmo dele? ação na primeira linha, até 5 linhas?).

Como falar: ferramenta `PushNotification` (até 200 caracteres, começando pelo que ele precisa fazer) **e** a mensagem final do pulso com o detalhe. Se não for falar, a mensagem final é uma linha: `Pulso HH:MM — sem contato (motivo curto).`

## 5. Registrar (sempre) — e, sem GitHub, backup no Drive conforme o protocolo
Acrescente ao `diario/AAAA-MM-DD.md`, em `## Pulsos`:
`- HH:MM — modo — o que vi — o que fiz — contatei? (sim/não + motivo)`
Atualize tarefas/painel se mudaram. **Pulso sem novidade não mexe em arquivo nenhum** (nem diário): só a mensagem final de uma linha; o fechamento registra "N pulsos sem novidade". Pulso com novidade: commit + push (`pulso: HH:MM ...`). Respeite `comunicacao/uso-github.md` (máx. ~10 pushes/dia). (ajuste de 09/11)

## Custo
Pulso normal deve ser leve (poucos minutos). Trabalho pesado vai para os pulsos de manejo/fechamento ou para os próprios agentes.

## Radar, até 06/01/2027
Às 7:40, abrir a rodada do Radar em conversa nova; às 16:20, conferir o resultado e arquivar. Como fazer: fim de `planos/conversa-limpa-por-rodada.md`.
