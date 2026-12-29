// Todos os números do jogo ficam aqui. Ajuste com `npm run robos`.
export const ECO = {
  noites: 7, noiteDivida: 3,
  caixa: 10, confianca: 50, suspeita: 0,
  taxa: (n: number) => (n > 3 ? 26 : 21) + 3 * n,
  parcela: 77,               // dívida do tio, cobrada na 3ª noite
  // caução da concessão, cobrada na 7ª: quem tem confiança paga menos
  caucao: (conf: number) => Math.round(Math.max(74, Math.min(105, 74 + (68 - conf) * .5))), caucaoSuspeita: 1.2, descontoPasta: 20,
  golpe: 4, fichaLimpa: 10,      // recompensa por golpe evitado, só com suspeita abaixo disto
  gratFixa: 6, gratPct: 0.115,
  entregaErrada: { conf: -5, pct: 0.5, susp: 8, nenhum: -10 }, // coisa que foi para a pessoa errada: o dono cobra e o fiscal anota
  vozErrada: { conf: -20, pct: 1, susp: 30 }, // na noite sem luz, entregar à voz errada
  donoAtendido: 2, golpistaRecusado: 1, donoRecusado: -5,
  // vender antes do prazo: suspeita = fixa + parte do valor; de manhã o dono cobra parte do valor
  vendaCedo: { fator: .4, suspeita: 7.5, porValor: .21, dono: .28, conf: -2 },
  donoCobra: { vendi: -2, perdeu: -7, mentira: -6, suspeitaMentira: 14, indeniza: .5 },
  guardar: { sim: 2, nao: -2 }, daGuardaChuva: 3, daCedo: { conf: 2, susp: { cachorro: 10, casaco: 4 } as Record<string, number> }, // dar o que ainda tem data: a pessoa agradece, o fiscal anota
  cao: { certo: 7, errado: 24, deu: 30, esperou: 5 }, pastaCobrada: 18, // o cachorro não tem preço, mas tem dono: gorjeta do Nico, e a conta de quem errou
  suspeitaPorNoite: -2, suspeitaDepois: -6, fiscalMin: 15, multa: (s: number) => Math.round(30 + .9 * s), multaConf: -10, restoMulta: .3, interdicao: 92,
  advertencia: { parte: .1, multa: .2, conf: -5, volta: 20 }, // a primeira vez que passa do limite
  fiado: 1.3, fiados: 2,    // juros do que fica pendurado · quantas noites dá para pendurar até a dívida (depois dela, mais uma)
  tempo: { atender: 8, pergunta: 4, pista: 2, rodada: 4, luz: 2 }, oleo: 1, // luzes que a lanterna dá na 6ª noite
  limite: [0, 999, 999, 999, 54, 70, 40, 999], perdeTrem: -2,
  pechincha: { abre: [0.55, 0.78], paciencia: 3, prova: 0.08, defeito: 0.8, nota: 0.35, contou: 2, escondeu: -3 },
  iris: { iris1: 45, 'iris3:broche': 90, iris5: 58, iris7: 75 } as Record<string, number>, irisSobe: { 'iris3:broche': 110, iris5: 74, iris7: 95 } as Record<string, number>,
  // coisa oferecida ao balcão: [pede, baixa]
  vende: { ademar5: [24, 18], caetano5: [26, 20] } as Record<string, [number, number]>,
  lista: { premio: 22, viuConf: 3, viuSusp: -10, cegoSusp: 16, vendidoSusp: 14, vendidoConf: -8, devolve: 1 },
  costume: .007,                // quanto mais suspeita já existe, menos cada passo novo acrescenta
  malaSusp: 55,              // vender a mala do tio à Íris, na 7ª noite
  taxaAdiantada: 15, vela: 12,
  redime: { parte: .6, conf: 8, susp: -18 }, defeito: { parte: .5, conf: 6, naoConf: -7 },
  // audiência da 7ª noite
  juri: { admite: { conf: -2, susp: -6, honra: 1 }, desmente: { conf: 2, susp: 0, honra: 1 }, mente: { conf: -12, susp: 16, honra: -2 }, assume: { conf: -6, susp: 15, honra: -1 }, retira: { conf: 0, susp: 0, honra: 0 } },
  sentenca: { honra: 6, susp: .28, passa: 10, louvor: 68, bem: 45 },
};
