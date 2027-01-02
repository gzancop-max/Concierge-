const U = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'catorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
const D = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
const C = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
export function extenso(n: number): string {
  if (n < 20) return U[n]; if (n < 100) return D[(n / 10) | 0] + (n % 10 ? ' e ' + U[n % 10] : ''); if (n === 100) return 'cem';
  return C[(n / 100) | 0] + (n % 100 ? ' e ' + extenso(n % 100) : '');
}
export const Extenso = (n: number) => { const s = extenso(n); return s[0].toUpperCase() + s.slice(1); };
