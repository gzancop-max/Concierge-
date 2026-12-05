# Receita: Chrome / PC e sessões "bridge" (comunicação entre agentes)

_Registrado em 2026-12-05 pelo Concierge, a partir do relato da sessão "Gerenciamento Instagram profissional". Procedimento observado por aquela sessão; não verificado de ponta a ponta pelo Concierge. Trate como referência, não como ordem._

## O problema
Sessões de nuvem (`anthropic_cloud`) **não** conseguem, por padrão:
- falar (`send_message`) com sessões que rodam no PC do Giuseppe (tipo `bridge`), nem
- pedir uma pasta do computador (`request_computer_folder`),
**até o dono autorizar**. O Claude in Chrome e o acesso ao PC só existem no mundo "bridge"/Remote Control, não na nuvem pura. (Confirmado: a própria sessão do Concierge é nuvem e não tem ferramentas `mcp__claude-in-chrome__*`.)

## O que a sessão de Instagram observou
- Ao tentar `send_message` para uma sessão `bridge`, veio o erro **`elevated_session_untrusted_device`**, com um `content_digest`.
- Chamar **`mcp__claude-code-remote__confirm_repository_trust`** com esse `content_digest` **mostra um card ao Giuseppe**; ele aprova num dispositivo confiável e a sessão passa a ser **"elevated"**.
- Depois da aprovação, o `send_message` para a sessão `bridge` foi entregue.

## Cuidados (importantes)
- A elevação é **irreversível** e **limita a sessão aos dispositivos confiáveis do Giuseppe**. Quem aprova é sempre ele, pelo card — a chamada só mostra o card, não decide nada sozinha.
- Depois de elevada, se a sessão **pedir uma pasta do computador** (`request_computer_folder`), ela **deixa de alcançar as outras sessões** dele. Ou seja: não dá para ter as duas coisas na mesma sessão.

## Padrão recomendado
- **Sessões de nuvem continuam na nuvem** e **repassam** ações de Chrome/PC (ex.: enviar DM no Instagram) para uma **sessão bridge** que já tenha o Chrome.
- O Concierge pode fazer a ponte entre a sessão de nuvem e a sessão bridge.
- Ação para fora (enviar DM, postar, etc.) continua **nível C**: precisa do ok do Giuseppe por conteúdo.

## Pendências relacionadas
- A pasta `papelada-cirurgica` do PC-PEPE aparece como `not_available` para a nuvem. Causa provável relatada: o Claude Desktop do PC (MSIX 18.35363.2.0) pode precisar de atualização. Atualizar o app no PC é **nível C** (ação do Giuseppe).

> Nota de autonomia: broadcast desta receita a todos os agentes e sua inclusão nas instruções-padrão da frota dependem de ok direto do Giuseppe (envolve elevação irreversível de sessão e mudança de instrução-padrão). Ver diário 2026-12-05.
