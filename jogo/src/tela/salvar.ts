import type { Estado } from '../regras/jogo.ts';
const K = 'odva.v1.'; export interface Opcoes { som: number; musica: number; texto: number; calmo: boolean }
const ler = <T>(k: string): T | null => { try { const s = localStorage.getItem(K + k); return s ? JSON.parse(s) as T : null; } catch { return null; } };
const por = (k: string, v: unknown) => { try { v == null ? localStorage.removeItem(K + k) : localStorage.setItem(K + k, JSON.stringify(v)); return true; } catch { return false; } };
export const salvar = {
  partida: () => { const e = ler<Estado>('partida'); return e?.versao === 1 ? e : null; }, guardar: (e: Estado | null) => por('partida', e),
  noite: () => { const e = ler<Estado>('noite'); return e?.versao === 1 ? e : null; }, guardarNoite: (e: Estado | null) => por('noite', e),
  opcoes: (): Opcoes => ({ som: .8, musica: .5, texto: 1, calmo: typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches, ...ler<Partial<Opcoes>>('opcoes') }), guardarOpcoes: (o: Opcoes) => por('opcoes', o),
};
