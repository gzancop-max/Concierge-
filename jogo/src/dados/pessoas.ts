export type Expr = 'neutro' | 'simpatico' | 'desconfiado' | 'contrariado';
export interface Pessoa { nome: string; oficio: string; voz: number; humor: Expr; interesse?: Record<string, number>; altura: number }
// humor: o rosto de chegada. É da pessoa, nunca da visita: não pode entregar quem mente.
// altura: ajuste fino da silhueta. voz: tom do murmúrio sintetizado (Hz).
export const PESSOAS: Record<string, Pessoa> = {
  zulmira: { nome: 'Zulmira', oficio: 'faxineira', voz: 190, humor: 'simpatico', altura: .98 },
  dalva: { nome: 'Dalva', oficio: 'enfermeira da noite', voz: 215, humor: 'neutro', altura: 1 },
  otacilio: { nome: 'Otacílio', oficio: 'viúvo', voz: 105, humor: 'neutro', altura: 1.02 },
  teodoro: { nome: 'Teodoro', oficio: 'viajante, diz ele', voz: 130, humor: 'simpatico', altura: 1.04 },
  iris: { nome: 'Íris Quaresma', oficio: 'compradora do Mercado', voz: 230, humor: 'simpatico', altura: 1 },
  bento: { nome: 'Bento', oficio: 'dono de um rádio', voz: 98, humor: 'neutro', altura: .98 },
  ademar: { nome: 'Ademar', oficio: 'passageiro', voz: 145, humor: 'contrariado', altura: 1.02 },
  celina: { nome: 'Celina', oficio: 'filha de alguém', voz: 260, humor: 'neutro', altura: .92 },
  anselmo: { nome: 'Anselmo Prata', oficio: 'fiscal', voz: 112, humor: 'desconfiado', altura: 1.05 },
  caetano: { nome: 'Caetano Brum', oficio: 'restaurador', voz: 125, humor: 'neutro', altura: 1.02,
    interesse: { santo: 3, broche: 3, relogio: 2, radio: 2, camera: 2, livro: 2, alianca: 2, acordeao: 1, bule: 1, filtro: 1, guardachuva: 0, violino: 3, colar: 2, boneca: 1, casaco: 0, oculos: 1, pasta: 0 } },
  celeste: { nome: 'Irmã Celeste', oficio: 'do abrigo', voz: 205, humor: 'simpatico', altura: .98,
    interesse: { filtro: 3, bule: 3, guardachuva: 3, radio: 2, santo: 2, livro: 1, acordeao: 1, camera: 0, relogio: 0, alianca: 0, broche: 0, violino: 0, colar: 0, boneca: 3, casaco: 3, oculos: 2, pasta: 0 } },
  ruth: { nome: 'Ruth Maldonado', oficio: 'cantora', voz: 175, humor: 'simpatico', altura: 1 },
  nico: { nome: 'Nico', oficio: 'vende café', voz: 285, humor: 'simpatico', altura: .86 },
  vicente: { nome: 'Tio Vicente', oficio: 'dono anterior do balcão', voz: 110, humor: 'neutro', altura: 1.02 },
};
