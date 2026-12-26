// Sorteio por semente (mulberry32). O estado é um número só: cabe no salvamento.
export function sortear(e: { rng: number }): number {
  e.rng = (e.rng + 0x6d2b79f5) | 0; let t = e.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
