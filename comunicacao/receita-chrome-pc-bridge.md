# Receita: acesso dos agentes ao PC e ao Chrome do Giuseppe

_Atualizado em 2026-12-05 pelo Concierge. Caminho principal (Desktop Commander + Chrome/CDP) **provado ponta a ponta** nesta data. A parte sobre "elevação de sessão" fica como alternativa a **evitar**._

## Objetivo
Permitir que os agentes de nuvem (Claude Code) do Giuseppe **mexam no PC-PEPE e controlem o Chrome dele** para fazer coisas na internet, **sem** perder a coordenação do Concierge.

## Caminho PRINCIPAL (recomendado e provado): Desktop Commander + Chrome/CDP
Não exige elevar sessão. Uma sessão de nuvem que tenha o conector **Desktop Commander** controla o PC-PEPE direto (device `2a2a4f7b-e8a4-46b5-b993-28fc447b2ed0`).

**Pasta de trabalho no PC:** `C:\Users\Giuseppe\Agentes-Nuvem\`
- `chrome-abrir.ps1` — abre o Chrome com porta de depuração (CDP). Parâmetros: `-Port` (padrão 9222), `-ProfileDir` (perfil; padrão = perfil temporário), `-Visible` (janela visível; sem isso = headless).
- `chrome-fechar.ps1` — fecha só as instâncias de um `-ProfileDir` (nunca o Chrome pessoal).
- `chrome-teste.js` — exemplo/prova com puppeteer-core.
- `node_modules/` — puppeteer-core já instalado.

**Como um agente usa (3 passos):**
1. `powershell -NoProfile -ExecutionPolicy Bypass -File C:\Users\Giuseppe\Agentes-Nuvem\chrome-abrir.ps1` (via `start_process` do Commander).
2. Node: `puppeteer.connect({ browserURL: 'http://127.0.0.1:9222' })` → abrir página, clicar, preencher, screenshot.
3. Ao terminar: `chrome-fechar.ps1 -ProfileDir <perfil>`.

**Prova em 05/12/2026 (nível A):** headless, perfil temporário, porta 9222 → conectou, abriu example.com (`TITLE=Example Domain`), salvou `teste-screenshot.png` (52 KB); o fechar derrubou só o perfil de teste. Ambiente: Chrome em `C:\Program Files\Google\Chrome\Application\chrome.exe`, Node v24.22.1.

**Perfis:**
- Perfil temporário (padrão): testes e tarefas sem login.
- Perfil dedicado com login (`C:\Users\Giuseppe\Agentes-Nuvem\chrome-auto`): para HeyGen, Instagram etc. **O login é feito uma vez pelo Giuseppe**, em janela visível (`-Visible`); depois os agentes reaproveitam. Agentes **não** logam nem guardam senha.
- O Chrome pessoal (perfil "User Data") **não** é usado pela automação.

**Transporte (nota técnica importante):** o Commander remove `$` de comandos PowerShell em linha. Sempre escreva um `.ps1` e rode com `-File`, nunca PowerShell inline com variáveis.

## Papel do Concierge (coordenador/gateway)
- Agente **com** Desktop Commander: usa a receita direto.
- Agente **sem** Desktop Commander: pede ao **Concierge** para executar a etapa no PC. O Concierge faz a ponte. Isso me mantém como coordenador, como o Giuseppe pediu.

## Níveis de autonomia (valem para todos)
- Ler/abrir/navegar/screenshot = **A** (pode fazer).
- Agir para fora em nome do Giuseppe (enviar DM, postar, comprar, enviar formulário, publicar) = **C** (ok dele por conteúdo).
- Nunca gravar senha/token em arquivo, commit ou mensagem.

## Caminho ALTERNATIVO (a EVITAR): elevação de sessão
_Relato da sessão "Gerenciamento Instagram profissional"; não é o caminho adotado._
- `send_message` para uma sessão `bridge` deu `elevated_session_untrusted_device` + um `content_digest`; `confirm_repository_trust` com o digest mostra um card ao Giuseppe; ao aprovar, a sessão vira **"elevated"**.
- **Problemas:** a elevação é **irreversível** e **limita a sessão aos dispositivos confiáveis**; depois de elevada, pedir uma pasta do PC faz a sessão **perder o alcance às outras sessões** (quebra a coordenação). Por isso **não** uso este caminho — o de cima resolve sem elevar nada.

## Pendências (nível C — ok do Giuseppe)
- Propagar uma nota curta "como usar PC/Chrome" aos repositórios dos agentes (branch+PR, sem tocar em constituição).
- Login único dele no perfil `chrome-auto` para sites que exigem login.
