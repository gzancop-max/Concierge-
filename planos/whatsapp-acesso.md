# Plano (1 página) — Acesso ao WhatsApp independente do PC

> Status: **GO dado (15/12). Scaffold construído (16/12)** em `../mcp-whatsapp/` (Baileys, instala e roda; `--status` ok; web.whatsapp.com alcançável do container). Falta: (1) parear com o celular do Giuseppe — QR ou código de 8 dígitos; (2) decidir onde roda (datacenter vs PC-PEPE, risco de ban); (3) cifra das credenciais em repouso. Nenhum login feito, nenhum gasto.

> **Governança (Giuseppe, 16/12/2026):** o caminho **primário** é o **WhatsApp Web no PC-PEPE** (suíte `wa-*.mjs` do agente de namoro, porta 9223 — ver `agentes/ferramentas.md`), usado **quando o PC estiver ligado**. Este Baileys é o **fallback**, ativado só quando o PC-PEPE estiver offline e houver algo urgente. **Todos os agentes** podem ler/enviar/mandar arquivo, **nunca automaticamente sem a permissão dele** (cada ação precisa do GO). Número só em env (`WPP_NUMERO`), nunca no repo.

## Objetivo
Dar ao Concierge/agentes acesso ao **WhatsApp pessoal** do Giuseppe que **não dependa do PC-PEPE** (sobrevive a queda de energia / ele longe de casa). **Ler e enviar** mensagens. Rodar **sob demanda** (como o Secretário do Conecte), **sem custo fixo**.

## Como funciona (arquitetura)
- Cliente **Baileys** (Node, protocolo multi-dispositivo do WhatsApp, sem navegador) rodando como um **aparelho vinculado** da conta dele — igual a "Aparelhos conectados" no app.
- **Sob demanda:** quando uma rotina/pedido dispara, o serviço sobe, carrega a sessão salva, conecta, lê/envia o necessário e desconecta. Sem nada ligado 24h → **custo zero** (mesmo padrão do Conecte).
- **Pareamento:** uma vez, via QR/código pelo celular dele. Não uso senha dele em lugar nenhum.

## O único ponto técnico chato (ser honesto)
Diferente do Conecte (que reloga com usuário+senha a cada execução), o WhatsApp **não reloga por senha**. As credenciais do aparelho vinculado precisam **ficar guardadas entre as execuções**, de forma **cifrada e segura** (não em repositório). De vez em quando a sessão cai e precisa de um **QR novo** pelo celular. Isso não exige servidor 24h — exige um **cofre pequeno e seguro** pras credenciais.

## Capacidades
- Ler conversas e mensagens recentes (quando pedido).
- Enviar mensagem/mídia a um contato.

## Governança (como fica seguro e dentro das regras)
- **Enviar a terceiros = ação externa (nível C).** O tool **tem** envio, mas o Concierge/agentes **só disparam com o seu GO**, salvo escopos que você autorizar por escrito (ex.: "pode responder automaticamente mensagens do tipo X"). Nada de envio autônomo a pessoas sem isso.
- **Nada de disparo em massa, nada pra número desconhecido.**

## Riscos (não somem, dá pra mitigar)
- **Ban do número pessoal:** risco real de automação de conta pessoal; **maior no envio**. Mitigação: ritmo humano (pausas), limite baixo de mensagens/dia, só contatos conhecidos, sem rajada.
- **LGPD / dados de paciente:** seu WhatsApp provavelmente tem conversa de paciente. Regras: puxar só o necessário na hora; **nunca** gravar conteúdo de paciente em repositório/e-mail/nuvem; credenciais e conteúdo tratados com cuidado e descartados após a tarefa.

## Custo
- **Zero fixo** (sob demanda). Só a versão "aberto o dia todo escutando" teria VPS (~poucos US$/mês), e você **não** precisa dela.

## O que eu preciso de você
1. **GO** pra construir.
2. Escanear o **QR uma vez** (e reparear quando a sessão cair).
3. Decidir **onde o código mora**: escrever em repo de outro agente ou criar repo é nível C — eu te digo a opção e espero o ok (não crio repositório por conta própria).

## Próximo passo
Com o seu GO, eu detalho a implementação (cofre das credenciais, limites de envio, onde o código fica) e construo o mínimo: parear + ler + enviar-com-aprovação. Sem GO, fica só este plano.
