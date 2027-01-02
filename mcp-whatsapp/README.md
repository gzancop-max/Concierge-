# mcp-whatsapp

Servidor MCP para o **WhatsApp pessoal do Giuseppe** via [Baileys](https://github.com/WhiskeySockets/Baileys) — como um **aparelho vinculado** (igual a "Aparelhos conectados" no app), **sob demanda**, sem navegador e sem servidor 24h. Plano: `../planos/whatsapp-acesso.md`.

## Ferramentas (tools)
- `wpp_status` — estado da conexão e se já existe sessão pareada. Não conecta.
- `wpp_parear` — pareia uma vez. Gera **QR** (PNG em `WPP_QR_FILE`) e, com `WPP_NUMERO` setado, um **código de 8 dígitos**.
- `wpp_conectar` — conecta usando a sessão salva e espera ficar pronto.
- `wpp_listar_conversas` — conversas recentes conhecidas nesta sessão.
- `wpp_ler` — mensagens recentes de uma conversa.
- `wpp_enviar` — envia texto. **Ação externa (nível C):** desligada por padrão, exige autorização explícita.
- `wpp_desconectar` — fecha a conexão (volta ao sob demanda).

## Pareamento (uma vez)
Mais fácil em servidor headless: **código de pareamento**.
```bash
npm install
WPP_NUMERO=5519XXXXXXXXX npm run parear -- --codigo
# mostra um código de 8 dígitos. No celular:
# WhatsApp › Configurações › Aparelhos conectados › Conectar um aparelho › Conectar com número › digitar o código
```
Ou por QR: `npm run parear` (sem `--codigo`) → QR salvo em `WPP_QR_FILE` (PNG) pra escanear.
A sessão fica salva em `WPP_AUTH_DIR`. De vez em quando cai e precisa reparear.

## Variáveis de ambiente
| Var | Default | O quê |
|---|---|---|
| `WPP_AUTH_DIR` | `~/.mcp-whatsapp/auth` | **cofre** das credenciais do aparelho. **Fora do repositório.** Mantenha em disco cifrado. |
| `WPP_QR_FILE` | `~/.mcp-whatsapp/qr.png` | onde o QR é salvo. |
| `WPP_NUMERO` | — | DDI+DDD+número, só dígitos (para código de pareamento). |
| `WPP_ALLOW_SEND` | (vazio = desligado) | `1` liga o envio. Sem isso, `wpp_enviar` recusa. |
| `WPP_MAX_ENVIOS_SESSAO` | `10` | teto de envios por execução (anti-rajada). |
| `WPP_TIMEOUT_MS` | `60000` | timeout pra conexão abrir. |

## Governança (regras do Concierge)
- **Enviar a terceiros = nível C.** O Concierge/agentes só chamam `wpp_enviar` com **GO do Giuseppe** por mensagem, ou escopos que ele autorizar por escrito. Sem envio autônomo a pessoas.
- **Sem rajada, sem número desconhecido, sem disparo em massa.** Ritmo humano embutido.
- **LGPD / paciente:** puxar só o necessário na hora; **nunca** gravar conteúdo (sobretudo de paciente) em repositório/e-mail/nuvem; credenciais tratadas com cuidado.

## Limites honestos
- **Histórico profundo não é garantido** pelo protocolo: vê-se o que sincroniza ao conectar + o que chega ao vivo.
- **Credenciais ainda não são cifradas em repouso pelo próprio servidor** (ficam em `WPP_AUTH_DIR`): por isso o diretório deve morar em disco cifrado / fora do repo. Cifra em repouso é melhoria planejada.
- **Onde rodar** (decisão pendente): parear e operar de um IP de datacenter aumenta o risco de ban (geolocalização destoa). Rodar no PC-PEPE é mais seguro, mas reintroduz dependência do PC. A decidir com o Giuseppe.
