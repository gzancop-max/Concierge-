# Integração Claude Code (nuvem/frota) × App do Claude (conversa normal)

> Giuseppe (16/12/2026): sentiu que falta integração entre o Claude Code da nuvem (Concierge + agentes) e o app do Claude (a conversa normal, "balãozinho"). O vídeo "Earning Now" no WhatsApp foi o **app** que mandou (integração nativa de WhatsApp do app), não a frota.

## O que são (por que são separados)
- **App do Claude** (claude.ai / mobile, conversa normal): assistente de consumo, tem conectores próprios (incl. **WhatsApp**, que já envia arquivo), memória/Projects do app. Não enxerga a conversa nem a memória do Code.
- **Claude Code nuvem** (Concierge + agentes): sessões em container, repositórios como memória, conectores (Gmail/Drive/PC-PEPE), cross-session entre agentes, posta em canal de chat (hearth) via rotinas. Não enxerga as conversas do app.
- Por padrão **não compartilham memória/contexto vivo**. São produtos diferentes.

## Pontes práticas (o que dá pra fazer)
1. **Cérebro compartilhado no Google Drive (melhor custo/benefício, dá pra montar daqui):** o Concierge mantém um **briefing vivo** no Drive (tarefas, status dos agentes, o que precisa dele). O app do Claude, com o conector do Drive ligado, lê isso em qualquer conversa normal. Vira a camada comum que os dois leem. (Sem dados de paciente; só gestão.)
2. **Paridade de conectores (ação do Giuseppe no app):** ligar no app os mesmos conectores (Drive, Gmail, WhatsApp) pra que a conversa normal aja e leia o mesmo. O app já tem WhatsApp; o Code tem PC-PEPE/agentes/GitHub. Documentar "quem faz melhor o quê".
3. **Code → app (já existe):** rotinas do Code postam no canal do chat dele (ex.: resumo de segunda). Dá pra levar mais avisos proativos pra onde ele lê.
4. **Projects do app:** usar um Project como contexto comum (arquivos/memória) que as conversas do app leem; o Code pode falar com a sessão do Project (resolve_project_session). Mais avançado.

## Limites honestos
- Não há "cérebro único" nativo entre app e Code; a ponte real é **conector + arquivos no Drive + o Concierge como elo + handoffs explícitos**.
- Ligar conectores/Projects no app é **ação dele** (não dá pra fazer daqui).
- A integração de WhatsApp do app é do app; daqui eu uso a suíte do PC-PEPE (fleet) como caminho próprio.

## Próximo passo (proposto)
- Com o ok dele: montar o **briefing vivo no Drive** (um doc/pasta que eu mantenho atualizado) como a camada que o app lê. Dizer quais conectores ligar no app.
- Manter, em paralelo, o `wa-enviar-arquivo.mjs` da frota (pra os agentes mandarem arquivo sem depender do app).

## Execução (16/12) — briefing no Drive criado
- Criado: Google Doc "Briefing do Giuseppe — Concierge (vivo)", na pasta Concierge do Drive (ID `1KhaW4lXW6BYrgvojoW3TFbW7PQM92uu9QuKqcOt-A5w`). Conteúdo conferido (lido de volta). Só gestão, sem dados sensíveis.
- **Depende de ação dele:** ligar o conector do Google Drive no APP do Claude; depois pedir no app "lê meu briefing do Concierge no Drive".
- **Limitação de tooling:** o conector de Drive aqui cria/lê mas NÃO edita o corpo do Doc. Para manter vivo, regenerar (criar novo + descartar o antigo) a cada manejo; ou usar o conector de Google Docs quando disponível.
- **Avaliar (regra do Giuseppe):** medir nos próximos dias se ele usa e se ajuda; manter, melhorar ou descartar.
