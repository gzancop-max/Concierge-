#!/usr/bin/env node
/**
 * MCP server para o WhatsApp pessoal do Giuseppe — cliente Baileys (aparelho vinculado).
 *
 * Princípios (plano em Concierge-/planos/whatsapp-acesso.md):
 *  - Sob demanda: sobe, carrega sessão salva, conecta, faz o necessário, pode desconectar. Sem 24h.
 *  - Credenciais do aparelho vinculado ficam FORA do repositório (WPP_AUTH_DIR), em disco do operador.
 *  - Pareamento uma vez, por QR (PNG) ou código de 8 dígitos. Nunca uso a senha dele.
 *  - ENVIO a terceiros é ação externa (nível C): desligado por padrão (WPP_ALLOW_SEND=1 pra ligar)
 *    e cada envio exige autorizado:true + motivo. Ritmo humano, sem rajada, só contato conhecido.
 *  - Nunca gravar conteúdo (sobretudo de paciente) em repositório/e-mail/nuvem.
 *
 * Config por variáveis de ambiente — veja README.md.
 * Uso direto (fora do MCP): `node src/index.js --status` | `--parear [--numero 5519...]`
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import pino from 'pino';
import QRCode from 'qrcode';
import baileys from '@whiskeysockets/baileys';

const {
  default: makeWASocket,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  DisconnectReason,
  makeCacheableSignalKeyStore,
  jidNormalizedUser,
} = baileys;

// ---------------------------------------------------------------- config
const AUTH_DIR = process.env.WPP_AUTH_DIR || path.join(os.homedir(), '.mcp-whatsapp', 'auth');
const QR_FILE = process.env.WPP_QR_FILE || path.join(os.homedir(), '.mcp-whatsapp', 'qr.png');
const ALLOW_SEND = /^(1|true|yes)$/i.test(process.env.WPP_ALLOW_SEND || '');
const PHONE = (process.env.WPP_NUMERO || '').replace(/\D/g, ''); // DDI+DDD+numero, só dígitos
const MAX_SENDS = Number(process.env.WPP_MAX_ENVIOS_SESSAO || 10);
const CONNECT_TIMEOUT_MS = Number(process.env.WPP_TIMEOUT_MS || 60000);

fs.mkdirSync(AUTH_DIR, { recursive: true });
fs.mkdirSync(path.dirname(QR_FILE), { recursive: true });

const log = (...a) => console.error('[mcp-whatsapp]', ...a); // stdout é do protocolo MCP
const logger = pino({ level: 'silent' });

// ---------------------------------------------------------------- estado em memória (sem persistir conteúdo)
let sock = null;
let connState = 'fechado'; // fechado | conectando | aguardando-pareamento | aberto
let lastQR = null;
let lastPairCode = null;
let openWaiters = [];
let sendsThisSession = 0;

const chats = new Map();     // jid -> { jid, name, conversationTimestamp }
const messages = new Map();  // jid -> [ { id, fromMe, ts, text, tipo } ] (só o que chega vivo/sincroniza)

function pushMsg(jid, m) {
  if (!messages.has(jid)) messages.set(jid, []);
  const arr = messages.get(jid);
  arr.push(m);
  if (arr.length > 200) arr.splice(0, arr.length - 200);
}

function textoDe(msg) {
  const m = msg.message || {};
  if (m.conversation) return m.conversation;
  if (m.extendedTextMessage?.text) return m.extendedTextMessage.text;
  if (m.imageMessage?.caption) return `[imagem] ${m.imageMessage.caption}`;
  if (m.videoMessage?.caption) return `[vídeo] ${m.videoMessage.caption}`;
  if (m.imageMessage) return '[imagem]';
  if (m.videoMessage) return '[vídeo]';
  if (m.audioMessage) return '[áudio]';
  if (m.documentMessage) return `[documento] ${m.documentMessage.fileName || ''}`.trim();
  if (m.stickerMessage) return '[figurinha]';
  if (m.locationMessage) return '[localização]';
  return '[mensagem sem texto]';
}

function jidPara(numeroOuJid) {
  const s = String(numeroOuJid).trim();
  if (s.includes('@')) return jidNormalizedUser(s);
  const d = s.replace(/\D/g, '');
  return `${d}@s.whatsapp.net`;
}

// ---------------------------------------------------------------- conexão
async function conectar({ pedirCodigo = false } = {}) {
  if (sock && connState === 'aberto') return { estado: connState };
  if (sock && connState === 'conectando') return esperarAbrir();

  connState = 'conectando';
  lastQR = null;
  lastPairCode = null;

  const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
  const { version } = await fetchLatestBaileysVersion();

  sock = makeWASocket({
    version,
    logger,
    printQRInTerminal: false,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, logger),
    },
    browser: ['Concierge', 'Chrome', '1.0'],
    markOnlineOnConnect: false, // não "rouba" o online do app dele
    syncFullHistory: false,
  });

  sock.ev.on('creds.update', saveCreds);

  // pareamento por código (precisa do número e de ainda não estar registrado)
  if (pedirCodigo && !state.creds.registered) {
    const numero = PHONE;
    if (!numero) throw new Error('WPP_NUMERO não definido (DDI+DDD+número, só dígitos) para pedir código de pareamento.');
    // pequena espera para o socket iniciar antes de pedir o código
    await new Promise((r) => setTimeout(r, 2500));
    try {
      lastPairCode = await sock.requestPairingCode(numero);
      connState = 'aguardando-pareamento';
    } catch (e) {
      log('falha ao pedir código de pareamento:', String(e));
    }
  }

  sock.ev.on('connection.update', async (u) => {
    const { connection, lastDisconnect, qr } = u;
    if (qr) {
      lastQR = qr;
      try { await QRCode.toFile(QR_FILE, qr, { width: 512 }); } catch {}
      if (connState === 'conectando') connState = 'aguardando-pareamento';
    }
    if (connection === 'open') {
      connState = 'aberto';
      lastQR = null;
      openWaiters.forEach((w) => w.resolve({ estado: connState }));
      openWaiters = [];
    }
    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode;
      const reparear = code === DisconnectReason.loggedOut;
      connState = 'fechado';
      const err = new Error(reparear
        ? 'Sessão deslogada — precisa reparear (novo QR/código pelo celular).'
        : `Conexão fechada (código ${code ?? '?'}).`);
      openWaiters.forEach((w) => w.reject(err));
      openWaiters = [];
      sock = null;
    }
  });

  sock.ev.on('chats.upsert', (cs) => cs.forEach((c) => chats.set(c.id, { jid: c.id, name: c.name, conversationTimestamp: Number(c.conversationTimestamp) || 0 })));
  sock.ev.on('chats.set', ({ chats: cs }) => (cs || []).forEach((c) => chats.set(c.id, { jid: c.id, name: c.name, conversationTimestamp: Number(c.conversationTimestamp) || 0 })));
  sock.ev.on('contacts.upsert', (cs) => cs.forEach((c) => { const e = chats.get(c.id) || { jid: c.id }; e.name = c.notify || c.name || e.name; chats.set(c.id, e); }));

  sock.ev.on('messages.upsert', ({ messages: ms }) => {
    for (const msg of ms) {
      if (!msg.message) continue;
      const jid = msg.key.remoteJid;
      pushMsg(jid, {
        id: msg.key.id,
        fromMe: !!msg.key.fromMe,
        ts: Number(msg.messageTimestamp) || Math.floor(Date.now() / 1000),
        text: textoDe(msg),
      });
      const e = chats.get(jid) || { jid };
      e.conversationTimestamp = Number(msg.messageTimestamp) || e.conversationTimestamp;
      if (!e.name && msg.pushName) e.name = msg.pushName;
      chats.set(jid, e);
    }
  });

  if (pedirCodigo || !state.creds.registered) {
    return { estado: connState, qr_png: lastQR ? QR_FILE : null, codigo: lastPairCode };
  }
  return esperarAbrir();
}

function esperarAbrir() {
  if (connState === 'aberto') return Promise.resolve({ estado: connState });
  return new Promise((resolve, reject) => {
    openWaiters.push({ resolve, reject });
    setTimeout(() => {
      const i = openWaiters.findIndex((w) => w.resolve === resolve);
      if (i >= 0) { openWaiters.splice(i, 1); reject(new Error('timeout esperando a conexão abrir')); }
    }, CONNECT_TIMEOUT_MS);
  });
}

async function desconectar() {
  try { await sock?.ws?.close?.(); } catch {}
  try { sock?.end?.(undefined); } catch {}
  sock = null;
  connState = 'fechado';
}

const credsExistem = () => fs.existsSync(path.join(AUTH_DIR, 'creds.json'));
const pausaHumana = () => new Promise((r) => setTimeout(r, 1200 + Math.floor(Math.random() * 2500)));

// ---------------------------------------------------------------- MCP
const server = new McpServer({ name: 'mcp-whatsapp', version: '0.1.0' });

server.tool(
  'wpp_status',
  'Estado da conexão com o WhatsApp e se já existe sessão pareada. Não conecta.',
  {},
  async () => ({ content: [{ type: 'text', text: JSON.stringify({
    estado: connState,
    sessao_pareada: credsExistem(),
    envio_habilitado: ALLOW_SEND,
    numero_configurado: PHONE ? `***${PHONE.slice(-4)}` : null,
    auth_dir: AUTH_DIR,
    envios_nesta_sessao: sendsThisSession,
  }, null, 2) }] }),
);

server.tool(
  'wpp_parear',
  'Inicia o pareamento como aparelho vinculado. Gera um QR (PNG salvo em WPP_QR_FILE) e, se WPP_NUMERO estiver definido, um código de 8 dígitos para digitar no celular (Aparelhos conectados › Conectar com número). Rode uma vez; a sessão fica salva.',
  { codigo: z.boolean().optional().describe('se true, pede código de pareamento (precisa WPP_NUMERO)') },
  async ({ codigo }) => {
    if (credsExistem()) {
      return { content: [{ type: 'text', text: 'Já existe sessão pareada. Use wpp_conectar. Para reparear, apague o WPP_AUTH_DIR primeiro.' }] };
    }
    const r = await conectar({ pedirCodigo: !!codigo });
    return { content: [{ type: 'text', text: JSON.stringify({
      estado: r.estado,
      instrucao: 'No celular: WhatsApp › Configurações › Aparelhos conectados › Conectar um aparelho.',
      qr_png: r.qr_png || null,
      codigo_pareamento: r.codigo || null,
    }, null, 2) }] };
  },
);

server.tool(
  'wpp_conectar',
  'Conecta usando a sessão já pareada e espera ficar pronto. Erro se não houver sessão (use wpp_parear antes).',
  {},
  async () => {
    if (!credsExistem()) return { content: [{ type: 'text', text: 'Sem sessão pareada. Rode wpp_parear primeiro.' }], isError: true };
    const r = await conectar({});
    return { content: [{ type: 'text', text: `conexão: ${r.estado}` }] };
  },
);

server.tool(
  'wpp_listar_conversas',
  'Lista conversas recentes conhecidas nesta sessão (ordenadas pela última atividade). Observação: histórico profundo não é garantido pelo Baileys; vê-se o que sincroniza ao conectar + o que chega ao vivo.',
  { limite: z.number().int().min(1).max(50).optional() },
  async ({ limite = 20 }) => {
    const lista = [...chats.values()]
      .sort((a, b) => (b.conversationTimestamp || 0) - (a.conversationTimestamp || 0))
      .slice(0, limite)
      .map((c) => ({ jid: c.jid, nome: c.name || null, ultima_atividade: c.conversationTimestamp || null }));
    return { content: [{ type: 'text', text: JSON.stringify(lista, null, 2) }] };
  },
);

server.tool(
  'wpp_ler',
  'Lê as mensagens recentes de uma conversa (por número ou jid) capturadas nesta sessão. Não grave conteúdo sensível/de paciente em lugar nenhum.',
  { contato: z.string().describe('número (só dígitos, DDI+DDD) ou jid'), limite: z.number().int().min(1).max(50).optional() },
  async ({ contato, limite = 20 }) => {
    const jid = jidPara(contato);
    const arr = (messages.get(jid) || []).slice(-limite)
      .map((m) => ({ de: m.fromMe ? 'eu' : 'contato', ts: m.ts, texto: m.text }));
    return { content: [{ type: 'text', text: JSON.stringify({ jid, mensagens: arr }, null, 2) }] };
  },
);

server.tool(
  'wpp_enviar',
  'Envia uma mensagem de texto a um contato. AÇÃO EXTERNA (nível C): só com GO do Giuseppe. Desligado por padrão (WPP_ALLOW_SEND=1). Exige autorizado:true e motivo. Ritmo humano; limite por sessão.',
  {
    contato: z.string().describe('número (só dígitos, DDI+DDD) ou jid de contato conhecido'),
    texto: z.string().min(1),
    autorizado: z.boolean().describe('true só quando o Giuseppe deu GO para ESTE envio'),
    motivo: z.string().min(3).describe('por que / a mando de quê'),
  },
  async ({ contato, texto, autorizado, motivo }) => {
    if (!ALLOW_SEND) return { content: [{ type: 'text', text: 'Envio desligado (WPP_ALLOW_SEND não setado). Ligar é decisão de configuração.' }], isError: true };
    if (!autorizado) return { content: [{ type: 'text', text: 'Falta autorização explícita do Giuseppe (autorizado:true) para este envio.' }], isError: true };
    if (sendsThisSession >= MAX_SENDS) return { content: [{ type: 'text', text: `Limite de ${MAX_SENDS} envios por sessão atingido.` }], isError: true };
    if (connState !== 'aberto') await conectar({});
    const jid = jidPara(contato);
    await pausaHumana();
    const r = await sock.sendMessage(jid, { text: texto });
    sendsThisSession += 1;
    log(`envio #${sendsThisSession} -> ${jid} | motivo: ${motivo}`);
    return { content: [{ type: 'text', text: JSON.stringify({ enviado: true, jid, id: r?.key?.id || null, envios_nesta_sessao: sendsThisSession }, null, 2) }] };
  },
);

server.tool(
  'wpp_desconectar',
  'Fecha a conexão (volta ao modo sob demanda). A sessão pareada continua salva.',
  {},
  async () => { await desconectar(); return { content: [{ type: 'text', text: 'desconectado' }] }; },
);

// ---------------------------------------------------------------- CLI (parear/status fora do MCP)
const argv = process.argv.slice(2);
if (argv.includes('--status')) {
  console.log(JSON.stringify({ estado: connState, sessao_pareada: credsExistem(), envio_habilitado: ALLOW_SEND, auth_dir: AUTH_DIR }, null, 2));
  process.exit(0);
} else if (argv.includes('--parear')) {
  const i = argv.indexOf('--numero');
  if (i >= 0 && argv[i + 1]) process.env.WPP_NUMERO = argv[i + 1];
  const pedirCodigo = argv.includes('--codigo');
  conectar({ pedirCodigo }).then((r) => {
    log('estado:', r.estado);
    if (r.qr_png) log('QR salvo em:', r.qr_png);
    if (r.codigo) log('CÓDIGO DE PAREAMENTO:', r.codigo);
    log('No celular: WhatsApp › Aparelhos conectados › Conectar um aparelho. Aguardando...');
  }).catch((e) => { log('erro:', String(e)); process.exit(1); });
} else {
  const transport = new StdioServerTransport();
  server.connect(transport).then(() => log('MCP pronto (stdio).')).catch((e) => { log('erro ao iniciar MCP:', String(e)); process.exit(1); });
}
