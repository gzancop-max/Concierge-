// Todos os números do jogo ficam aqui. Ajuste com `npm run robos`.
export const ECO = {
  noites: 7, noiteDivida: 3,
  caixa: 10, confianca: 50, suspeita: 0,
  taxa: (n: number) => (n > 3 ? 23 : 21) + 3 * n,
  parcela: 71,               // dívida do tio, cobrada na 3ª noite
  // caução da concessão, cobrada na 7ª: quem tem confiança paga menos
  caucao: (conf: number) => Math.round(Math.max(31, Math.min(88, 31 + (68 - conf) * .9))), caucaoSuspeita: 3, descontoPasta: 20,
  golpe: 1, fichaLimpa: 10,      // recompensa por golpe evitado, só com suspeita abaixo disto
  gratFixa: 6, gratPct: 0.11,
  entregaErrada: { conf: -5, pct: 0.25 },
  donoAtendido: 2, golpistaRecusado: 1, donoRecusado: -5,
  // vender antes do prazo: suspeita = fixa + parte do valor; de manhã o dono cobra parte do valor
  vendaCedo: { fator: .4, suspeita: 9.5, porValor: .24, dono: .35, conf: -2 },
  donoCobra: { vendi: -2, perdeu: -7, mentira: -6, suspeitaMentira: 14, indeniza: .7 },
  guardar: { sim: 2, nao: -2 }, daGuardaChuva: 3,
  suspeitaPorNoite: -2, suspeitaDepois: -6, fiscalMin: 15, multa: (s: number) => Math.round(55 + 1.5 * s), multaConf: -10, restoMulta: .6, interdicao: 92,
  advertencia: { parte: .1, conf: -8, volta: 20 }, // a primeira vez que passa do limite
  fiado: 1.3, fiados: 2,    // juros do que fica pendurado · quantas noites dá para pendurar até a dívida (depois dela, mais uma)
  tempo: { atender: 8, pergunta: 4, pista: 2, rodada: 4, luz: 2 }, oleo: 1, // luzes que a lanterna dá na 6ª noite
  limite: [0, 999, 999, 999, 54, 70, 40, 999], perdeTrem: -2,
  pechincha: { abre: 0.65, paciencia: 3, prova: 0.08, defeito: 0.8, nota: 0.35, contou: 2, escondeu: -3 },
  iris: { iris1: 45, 'iris3:broche': 90, iris5: 55, iris7: 138 } as Record<string, number>, irisSobe: { 'iris3:broche': 110, iris5: 70, iris7: 172 } as Record<string, number>,
  // coisa oferecida ao balcão: [pede, baixa]
  vende: { ademar5: [46, 38], caetano5: [52, 42] } as Record<string, [number, number]>,
  lista: { premio: 6, viuConf: 3, viuSusp: -10, cegoSusp: 16, vendidoSusp: 14, vendidoConf: -4 },
  costume: .007,                // quanto mais suspeita já existe, menos cada passo novo acrescenta
  malaSusp: 22,              // vender a mala do tio à Íris, na 7ª noite
  taxaAdiantada: 10, vela: 12,
  redime: { parte: .6, conf: 8, susp: -18 }, defeito: { parte: .5, conf: 6, naoConf: -7 },
  // audiência da 7ª noite
  juri: { admite: { conf: -2, susp: -6, honra: 1 }, desmente: { conf: 2, susp: 0, honra: 1 }, mente: { conf: -12, susp: 16, honra: -2 }, assume: { conf: -4, susp: 0, honra: -1 }, retira: { conf: 0, susp: 0, honra: 0 } },
  sentenca: { honra: 6, susp: .41, passa: 10, louvor: 68, bem: 45 },
};
