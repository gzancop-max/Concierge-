// Todos os números do jogo ficam aqui. Ajuste com `npm run robos`.
export const ECO = {
  noites: 3,
  caixa: 6, confianca: 50, suspeita: 0,
  taxa: (n: number) => 25 + 3 * n,
  parcela: 70,               // dívida do tio, cobrada na 3ª noite
  gratFixa: 10, gratPct: 0.12,
  entregaErrada: { conf: -7, pct: 0.25 },
  donoAtendido: 2, golpistaRecusado: 1, donoRecusado: -5,
  // vender antes do prazo: suspeita = fixa + parte do valor; de manhã o dono cobra parte do valor
  vendaCedo: { fator: .9, suspeita: 8, porValor: .35, dono: .5 },
  donoCobra: { vendi: -13, perdeu: -7, mentira: -6, suspeitaMentira: 17, indeniza: 1 },
  guardar: { sim: 2, nao: -2 }, daGuardaChuva: 3,
  suspeitaPorNoite: -2, fiscalMin: 15, multa: (s: number) => Math.round(60 + 1.6 * s), multaConf: -10, interdicao: 92,
  fiado: 1.3, fiados: 2,    // juros do que fica pendurado · quantas noites dá para pendurar
  tempo: { atender: 8, pergunta: 4, pista: 2, rodada: 4 },
  limite: [0, 999, 48, 66], perdeTrem: -2,
  pechincha: { abre: 0.65, paciencia: 3, prova: 0.08, defeito: 0.8, nota: 0.35, contou: 2, escondeu: -3 },
};
