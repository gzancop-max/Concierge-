// Tudo fica neste aparelho (localStorage). Nada é enviado a lugar nenhum.
import type { Estado } from '../regras/jogo.ts';

const K = 'odva.v1.';
/** Cena que ainda não foi vista quando a partida foi guardada: a carta de abertura ou a mala no escuro. */
export type Pendente = 'inicio' | 'mala' | null;
export interface Opcoes {
  som: number;
  musica: number;
  texto: number;
  calmo: boolean;
}

/** Onde o navegador não deixa guardar (página dentro de outra, aba anônima), a partida vive só enquanto a página está aberta. */
const memoria = new Map<string, string>();
const deixa = () => {
  try {
    localStorage.setItem(K + 'teste', '1');
    localStorage.removeItem(K + 'teste');
    return true;
  } catch {
    return false;
  }
};
const ler = <T>(k: string): T | null => {
  try {
    const s = memoria.get(k) ?? localStorage.getItem(K + k);
    return s ? (JSON.parse(s) as T) : null;
  } catch {
    return null;
  }
};
const por = (k: string, v: unknown) => {
  memoria.delete(k);
  try {
    if (v == null) localStorage.removeItem(K + k);
    else localStorage.setItem(K + k, JSON.stringify(v));
    return true;
  } catch {
    if (v != null) memoria.set(k, JSON.stringify(v));
    return false;
  }
};
const estado = (k: string) => {
  const e = ler<Estado>(k);
  return e?.versao === 2 ? e : null;
};
/** Números das noites guardadas, em ordem. */
const quais = (): number[] => {
  const r: number[] = [...memoria.keys()].flatMap(k => k.match(/^noite(\d+)$/)?.[1] ?? []).map(Number);
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const m = localStorage.key(i)?.match(/^odva\.v1\.noite(\d+)$/);
      if (m && !r.includes(+m[1])) r.push(+m[1]);
    }
  } catch {
    /* sem armazenamento */
  }
  return r.sort((a, b) => a - b);
};
const calmoDoAparelho = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export const salvar = {
  /** Falso quando a partida some ao fechar a página. */
  deixa: deixa(),
  partida: () => estado('partida'),
  guardar: (e: Estado | null) => por('partida', e),

  /** O começo de cada noite já jogada, da 1ª à última. */
  noites: (): Estado[] =>
    quais()
      .map(n => estado('noite' + n))
      .filter((e): e is Estado => !!e),
  guardarNoite: (e: Estado) => por('noite' + e.noite, e),
  /** Ao voltar a uma noite, as seguintes deixam de valer. */
  esquecerDepoisDe: (n: number) => {
    for (const k of quais()) if (k > n) por('noite' + k, null);
    por('noite', null);
  },

  pendente: (): Pendente => ler<Pendente>('pendente'),
  guardarPendente: (p: Pendente) => por('pendente', p),
  semDicas: () => !!ler<boolean>('semdicas'),
  guardarSemDicas: (v: boolean) => por('semdicas', v || null),
  /** Pulou só o passo a passo da 1ª noite: as frases das outras continuam. */
  pulouAPrimeira: () => !!ler<boolean>('pulou1'),
  guardarPulou: (v: boolean) => por('pulou1', v || null),

  opcoes: (): Opcoes => ({ som: 0.8, musica: 0.5, texto: 1, calmo: calmoDoAparelho(), ...ler<Partial<Opcoes>>('opcoes') }),
  guardarOpcoes: (o: Opcoes) => por('opcoes', o),
};
