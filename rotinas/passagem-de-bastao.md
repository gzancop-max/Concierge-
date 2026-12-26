# Protocolo de Passagem de Bastão (handoff de sessão)

> Pedido do Giuseppe em 15/12/2026, para **todos os agentes**. Toda sessão, antes de se encerrar/arquivar, passa o bastão completo para a sessão que vai continuar o trabalho. A memória de verdade é o **repositório**; este protocolo garante que nada de importante morra com a sessão.

## Quando passar o bastão
- Quando a sessão vai ser arquivada/encerrada de propósito; ou
- Quando o contexto da sessão ficou grande/pesado e convém recomeçar limpo; ou
- Quando uma rotina/tarefa vai continuar em outra sessão.

## Passos (na ordem)
1. **Atualize a memória durável no repo** (fonte da verdade): `STATUS.md`/estado, diário do dia, tarefas, painel. Nada de contexto importante só "na cabeça" da sessão.
2. **Escreva/atualize o `HANDOFF.md`** na raiz do repo, com:
   - **Em andamento:** o que está no meio do caminho e qual o próximo passo concreto.
   - **Decisões/pendências:** o que espera o Giuseppe (nível C) e o que já foi decidido.
   - **Rotinas e gatilhos que esta sessão possui:** nome + `trigger_id` + o que cada um faz.
   - **PRs/branches abertos** e onde está cada um.
   - **Ferramentas** criadas/alteradas nesta sessão (e avisar o Concierge p/ o catálogo).
   - **Armadilhas/decisões abertas** que a próxima sessão precisa saber.
3. **Crie a sessão sucessora** (mesmo repo/branch de trabalho) e passe o `HANDOFF.md` como primeira leitura.
4. **Reaponte os gatilhos** que apontavam para a sessão antiga → para a sucessora (`update_trigger` com o novo `persistent_session_id`), **ou** deixe o gatilho em "cria sessão nova a cada disparo". **Sem isso, as rotinas quebram ao arquivar.**
5. **Confirme** que a sucessora respondeu e leu o handoff. Só então **arquive** a sessão antiga.
6. Se algo der errado no meio, **não arquive**: registre e peça ajuda ao Concierge.

## Ao iniciar uma sessão (lado de quem recebe)
- Leia `CLAUDE.md`, depois `HANDOFF.md`, depois `STATUS.md`/estado e tarefas. Continue de onde parou.

## Específico do Concierge
- Memória = este repo. O **pulso diário** é `trig_018CqPvGWRc2tmWxeWTyN5L9`, amarrado à sessão do Concierge. Antes de arquivar uma sessão do Concierge, **repontar esse gatilho** para a sucessora (passo 4). Só arquivar depois de confirmada. **Trocar também o número da sessão** no bloco de reporte de cada agente (`agentes/bloco-reporte.md`): sem isso, os avisos vão para a sessão antiga.

## Papel do Concierge (coordenador)
- Garante que cada agente tenha este protocolo e o seu `HANDOFF.md`.
- No manejo diário, confere se handoffs estão sendo feitos e se algum gatilho ficou órfão (apontando para sessão arquivada).
