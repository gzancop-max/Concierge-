// Jogar só pelo teclado. O que é desenhado no quadro ganha um botão invisível por cima: Tab e setas andam entre eles.
import type { Ret } from './disposicao.ts';
import { el, temTela } from './papel.ts';

export interface Alvo {
  f: string;
  rotulo: string;
  r: Ret;
  aperta?: () => void;
  desce?: () => void;
  sobe?: () => void;
}
interface Ganchos {
  alvos: () => Alvo[];
  /** a cena quer esta tecla? */ tecla: (k: string) => boolean;
  livre: () => boolean;
  primeira: () => void;
}
const SETAS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

export class Teclado {
  ligado = false;
  /** próximo foco desejado, pela chave data-f */ quer = '';
  private raiz = document.getElementById('papel')!;
  private bs = new Map<string, HTMLButtonElement>();
  private al = new Map<string, Alvo>();
  private ult: { f: string; r: DOMRect } | null = null;
  private viu = false;
  private segurou = false;
  private fim = new AbortController();
  private g: Ganchos;
  constructor(g: Ganchos) {
    this.g = g;
    const o = { capture: true, signal: this.fim.signal };
    addEventListener('keydown', e => this.desce(e), o);
    addEventListener('keyup', e => this.sobe(e), o);
    addEventListener(
      'pointerdown',
      () => {
        this.ligado = false;
      },
      o,
    );
    addEventListener(
      'focusin',
      e => {
        const b = e.target as HTMLElement;
        this.ult = { f: b.dataset?.f ?? '', r: b.getBoundingClientRect() };
      },
      o,
    );
  }
  destruir() {
    this.fim.abort();
    for (const b of this.bs.values()) b.remove();
    this.bs.clear();
  }
  private escopo(): HTMLElement {
    return [...document.querySelectorAll<HTMLElement>('.tela:not(.sai)')].at(-1) ?? this.raiz;
  }

  /** Chamado várias vezes por segundo: põe os botões invisíveis em cima das coisas e não deixa o foco se perder. */
  atualiza() {
    const cheia = temTela(),
      topo = this.escopo();
    for (const c of this.raiz.children) (c as HTMLElement).inert = cheia && c !== topo && !c.classList.contains('sai');
    const alvos = !cheia && this.g.livre() ? this.g.alvos() : [];
    this.al = new Map(alvos.map(a => [a.f, a]));
    for (const [f, b] of this.bs)
      if (!this.al.has(f)) {
        b.remove();
        this.bs.delete(f);
      }
    for (const a of alvos) {
      let b = this.bs.get(a.f);
      if (!b) {
        b = el('button', 'alvo') as HTMLButtonElement;
        b.type = 'button';
        b.dataset.f = a.f;
        b.onclick = () => this.al.get(a.f)?.aperta?.();
        this.bs.set(a.f, b);
      }
      if (b.getAttribute('aria-label') !== a.rotulo) b.setAttribute('aria-label', a.rotulo);
      const s = `left:${a.r.x | 0}px;top:${a.r.y | 0}px;width:${a.r.w | 0}px;height:${a.r.h | 0}px`;
      if (b.dataset.s !== s) {
        b.dataset.s = s;
        b.style.cssText = s;
      }
    }
    if (this.ligado && (cheia || this.g.livre())) this.recupera(topo, cheia);
  }
  private botoes(topo: HTMLElement) {
    return [...topo.querySelectorAll<HTMLElement>('button,input')].filter(b => {
      const r = b.getBoundingClientRect();
      return r.width > 0 && !(b as HTMLButtonElement).disabled && !b.closest('[inert]') && !b.closest('.sai');
    });
  }
  private recupera(topo: HTMLElement, cheia: boolean) {
    const a = document.activeElement as HTMLElement | null;
    if (this.quer) {
      const b = topo.querySelector<HTMLElement>(`[data-f="${this.quer}"]`);
      if (b) {
        this.quer = '';
        b.focus({ preventScroll: cheia });
        return;
      }
    }
    if (a && a !== document.body && topo.contains(a)) return;
    const bs = this.botoes(topo);
    if (!bs.length) return;
    const mesmo = !cheia && this.ult?.f ? bs.find(b => b.dataset.f === this.ult!.f) : null;
    (
      mesmo ??
      (cheia ? bs.find(b => b.matches('.bilh.sel, .placa')) : this.ult ? this.perto(bs, this.ult.r) : bs.find(b => b.classList.contains('alvo'))) ??
      bs[0]
    ).focus({ preventScroll: cheia });
  }
  private perto(bs: HTMLElement[], r: DOMRect) {
    const d = (b: HTMLElement) => {
      const q = b.getBoundingClientRect();
      return Math.hypot(q.x + q.width / 2 - r.x - r.width / 2, q.y + q.height / 2 - r.y - r.height / 2);
    };
    return [...bs].sort((a, b) => d(a) - d(b))[0];
  }

  private desce(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key,
      cheia = temTela();
    const nossa = k in SETAS || ['Tab', 'Enter', ' ', 'Escape'].includes(k) || k.length === 1;
    if (!nossa) return;
    this.ligado = true;
    if (!this.viu && !cheia) {
      this.viu = true;
      this.g.primeira();
    }
    if (e.repeat && this.segurou && (k === ' ' || k === 'Enter')) {
      e.preventDefault();
      return;
    }
    if (!cheia && !(e.repeat && !(k in SETAS)) && this.g.tecla(k)) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (k === 'Tab') {
      e.preventDefault();
      this.proximo(e.shiftKey ? -1 : 1);
      return;
    }
    const a = document.activeElement as HTMLElement,
      alvo = this.al.get(a?.dataset?.f ?? '');
    if (alvo?.desce && (k === ' ' || k === 'Enter')) {
      e.preventDefault();
      if (!e.repeat) {
        this.segurou = true;
        alvo.desce();
      }
      return;
    }
    const s = SETAS[k];
    if (!s || (a instanceof HTMLInputElement && a.type === 'range' && s[0])) return;
    e.preventDefault();
    this.anda(s);
  }
  /** Tab dá a volta: do último botão volta ao primeiro. */
  private proximo(passo: 1 | -1) {
    const bs = this.botoes(this.escopo());
    if (!bs.length) return;
    const i = bs.indexOf(document.activeElement as HTMLElement),
      b = bs[i < 0 ? (passo > 0 ? 0 : bs.length - 1) : (i + passo + bs.length) % bs.length];
    b.focus();
    b.scrollIntoView({ block: 'nearest' });
  }
  private sobe(e: KeyboardEvent) {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    // quem segurou Espaço no carimbo solta já com o foco em "Desfazer": isso não é um clique nele
    if (this.segurou) e.preventDefault();
    this.segurou = false;
    for (const a of this.al.values()) a.sobe?.();
    if (this.al.get((document.activeElement as HTMLElement)?.dataset?.f ?? '')?.desce) e.preventDefault();
  }
  private anda([dx, dy]: [number, number]) {
    const topo = this.escopo(),
      bs = this.botoes(topo),
      a = document.activeElement as HTMLElement;
    if (!a || a === document.body || !topo.contains(a)) {
      this.recupera(topo, topo !== this.raiz);
      return;
    }
    const r = a.getBoundingClientRect(),
      cx = r.x + r.width / 2,
      cy = r.y + r.height / 2;
    let melhor: HTMLElement | null = null,
      menor = Infinity;
    for (const b of bs) {
      if (b === a) continue;
      const q = b.getBoundingClientRect(),
        x = q.x + q.width / 2 - cx,
        y = q.y + q.height / 2 - cy,
        frente = x * dx + y * dy,
        lado = Math.abs(x * dy) + Math.abs(y * dx);
      if (frente < 4) continue;
      const n = frente + lado * 2.2;
      if (n < menor) {
        menor = n;
        melhor = b;
      }
    }
    if (melhor) {
      melhor.focus();
      melhor.scrollIntoView({ block: 'nearest' });
    } else if (dy) this.escopo().scrollBy({ top: dy * 80 });
  }
}
