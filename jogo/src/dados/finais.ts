// Os finais. Cada um tem cenas próprias; o destino das pessoas sai do que aconteceu com cada uma.
import type { Estado } from '../regras/jogo.ts';
import { ECO } from './economia.ts';
export interface Final { titulo: string; cenas: string[]; ultima: string; imagem: string }
export const FINAIS: Record<'fica' | 'viaja' | 'mercado', (e: Estado) => Final> = {
  fica: e => {
    const levou = e.destinos.some(d => d.tipo === 'mala' && d.como === 'devolvido');
    return {
      titulo: 'O dono veio', imagem: 'mala',
      cenas: levou ? ['O tio Vicente abre a mala no balcão. Está vazia, fora o bilhete. Ele dobra o casaco e põe lá dentro.', 'O trem para em Pedra Funda por três minutos. Pela primeira vez em onze anos, ele sobe.']
        : ['O tio Vicente olha o lugar vazio onde a mala ficava. Ri baixo. “Ela foi sem mim.”', 'Ele compra uma passagem só de ida e não leva nada nas mãos.'],
      ultima: 'Tem um pacote preso na placa. Dentro, uma plaquinha com o seu nome.',
    };
  },
  viaja: () => ({
    titulo: 'Vou com ela', imagem: 'mala',
    cenas: ['A mala é leve. Dentro cabe o que você quiser, e o bilhete agora é para outra pessoa.', 'Da janela do trem, a luz do balcão vai ficando do tamanho de uma lâmpada, de um botão, de nada.'],
    ultima: 'O tio Vicente veste o avental. “O dono vem amanhã”, diz ele a quem pergunta. E sorri.',
  }),
  mercado: e => ({
    titulo: 'Filial do Mercado', imagem: 'moeda',
    cenas: [`${e.caixa >= 10 ? 'A caução está paga, e sobrou.' : 'A caução está paga, no limite.'} De manhã, a Íris manda trocar a lâmpada por uma mais forte.`, 'O tio Vicente espera o trem sentado no chão da plataforma. Não tem onde se apoiar.'],
    ultima: 'As etiquetas novas não têm data. Têm preço.',
  }),
};
export const TOM: Record<string, string> = {
  louvor: 'Na plataforma, já dizem o seu nome quando alguém perde alguma coisa.', aprova: 'Na plataforma, dizem que depende da noite. Quase sempre é bom.', raspa: 'Na plataforma, dizem: pergunta lá, mas pergunta duas vezes.',
};
/** [pessoa, texto]: a primeira linha verdadeira de cada um. */
export function destinosDasPessoas(e: Estado): [string, string][] {
  const f = e.fatos, D = e.destinos, foi = (t: string, como: string) => D.some(d => d.tipo === t && d.como === como && !d.reparado), refeito = (t: string) => D.some(d => d.tipo === t && d.reparado); const viaja = f.final === 'viaja', r: [string, string][] = [];
  const p = (quem: string, ...op: [unknown, string][]) => { const x = op.find(o => o[0]); if (x) r.push([quem, x[1]]); };
  p('otacilio', [D.some(d => d.tipo === 'cachorro' && d.para === 'otacilio'), 'Otacílio passa todo fim de tarde com o Sereno. ' + (f.otacilio === 'deu' ? 'O guarda-chuva vai na coleira, fechado.' : 'Já não pergunta pelo guarda-chuva.')], [f.nico === 'certo' && f.otacilio === 'deu', 'Otacílio leva o seu guarda-chuva ao portão do Nico, aos domingos. Diz que é pelo cachorro.'], [f.otacilio === 'deu', 'Otacílio usa o guarda-chuva que você deu. Parou de perguntar pelo outro.'], [1, 'Otacílio ainda pergunta pelo guarda-chuva preto. Agora ele espera a resposta sentado.']);
  p('celina', [f.celina === 'devolvido', 'A mãe de Celina usou a andorinha no casamento dela. A alfinetada foi de propósito.'], [refeito('broche'), 'A andorinha voltou para Celina embrulhada em pano de chão. Ela nunca soube quem pagou.'], [foi('broche', 'cedo') || foi('broche', 'legal'), 'Celina viu a andorinha na lapela de uma desconhecida. Foi para casa contando até sete.'], [f.celina === 'vendido', 'Celina disse à mãe que a andorinha tinha voado.']);
  p('bento', [foi('radio', 'devolvido'), 'O rádio do Bento toca a novela das oito. A vizinhança inteira ouve pelo muro.'], [refeito('radio'), 'O rádio voltou para o Bento com atraso. Ela perdeu três capítulos e inventou melhores.'], [foi('radio', 'cedo'), 'Bento parou de passar em frente à vitrine. Assobia a música de abertura, só o começo.']);
  p('dalva', [f.boneca === 'sim' && f.dalva === 'sim', 'Dalva ganhou uma folga. Usou para dormir, com o guarda-chuva pendurado na porta.'], [f.boneca === 'sim', 'A menina do leito quatro teve alta. A boneca saiu primeiro.'], [f.dalva === 'nao', 'Dalva comprou outro guarda-chuva. Mandou gravar o nome inteiro.'], [1, 'Dalva continua com cinco minutos. Quatro, na verdade.']);
  p('ruth', [f.violino === 'certo' && f.violinoDe === 'ruth', 'Ruth toca no coreto às terças. Canta de boca aberta, agora.'], [f.violino === 'errado' && f.violinoDe === 'ruth', 'Ruth passa pela vitrine e corrige a afinação no ar, com os dedos.'], [f.violino === 'errado', 'Ruth toca um violino que não é dela. Toca pedindo desculpas.'], [foi('acordeao', 'cedo'), 'Ruth canta sem acordeão. Descobriram, e aplaudiram mais.']);
  p('caetano', [f.violino === 'certo' && f.violinoDe === 'caetano', 'Caetano assinou um violino por fora, pela primeira vez.'], [f.violino, 'Caetano abriu a oficina com a porta para a rua. Na placa: “Recente”.']);
  p('nico', [f.nico === 'certo', 'Nico pintou a carroça de novo. O Sereno agora tem as duas orelhas brancas.'], [f.nico === 'mentira', 'Nico ganhou um filhote da Irmã Celeste. O nome é Trovão.'], [f.nico === 'errado', 'Nico devolveu o cachorro à plataforma, com um bilhete e meio pão. Alguém o levou para casa.'], [f.nico === 'injusto', 'Nico não vende mais café do lado do seu balcão.']);
  p('celeste', [f.celeste4 === 'deu', 'No abrigo, um casaco grande demais passa de cama em cama. Todo mundo chama de “o emprestado”.'], [f.celeste4 === 'nao', 'A Irmã Celeste abriu uma caixa de agasalhos com o nome do balcão. “Para você lembrar”, disse.'], [f.honesto, 'A Irmã Celeste manda gente comprar com você. Avisa que você conta os defeitos.']);
  p('anselmo', [f.deve, 'Anselmo Prata pediu transferência e devolveu duzentos, em envelope sem nome.'], [f.pasta === 'vendeu', 'Anselmo Prata não revista mais ninguém do Mercado. Anda com a pasta amarrada no pulso.'], [f.pasta === 'guardou', 'Anselmo Prata cumprimenta de longe. Você sabe por quê, e ele sabe que você sabe.'], [f.juri_mente, 'Anselmo Prata guardou a folha com as suas duas versões. Às vezes ele relê.'], [1, 'Anselmo Prata foi promovido. Conta as etiquetas de outra estação.']);
  p('teodoro', [f.aliancaGolpe, 'Teodoro usa a aliança de outra pessoa e conta uma história linda sobre ela.'], [f.teodoroVerdade && foi('alianca', 'devolvido'), 'Teodoro voltou para Lourdes. Levou uma semana para ela acreditar que era ele.'], [f.teodoroVerdade && D.some(d => d.tipo === 'alianca'), 'Teodoro conta a verdade em todo balcão, agora. Ninguém acredita.'], [1, 'Teodoro virou ator de companhia. Ganha menos, mas anunciam antes.']);
  p('iris', [f.final === 'mercado', 'Íris passa às sextas para ver as contas. Traz bom-dia, já não traz preço.'], [f.final === 'viaja', 'Íris estava no mesmo vagão. Ofereceu quarenta pela sua passagem.'], [!D.some(d => d.como === 'cedo'), 'Íris nunca levou nada seu. Conta isso no Mercado como quem conta vantagem.'], [1, 'Íris ainda passa todas as noites. Agora ela diz boa-noite antes do preço.']);
  p('zulmira', [f.redimiu === 'sim', 'Zulmira se aposentou com o nome limpo. O seu também, ela esfregou.'], [viaja, 'Zulmira varreu o seu lado do balcão e não deixou ninguém pisar por uma semana.'], [1, 'Zulmira entregou a chave do depósito. “Gaveta três ainda emperra.”']);
  return r;
}
/** Conselho da derrota: por causa e pelo ato que mais pesou. */
export const CONSELHO: Record<string, string> = {
  'susp:oferta': 'Vender antes da data rende na hora e pesa na suspeita: quanto mais cara a coisa, mais pesa. Uma vez dá para aguentar. Duas seguidas, quase nunca.',
  'din:cheio': 'Não cabia tudo, e o mais barato já tinha ficado de fora. O trem escolhido na véspera decide o que vem: um deles costuma caber melhor na estante que você tem.',
  'susp:cobra': 'Quando o dono cobra, dizer que não chegou aumenta muito a suspeita. Assumir custa confiança e dinheiro, mas não chama o fiscal.',
  'susp:lista': 'Coisa da lista do fiscal: passe a lupa antes de comprar. Se já está na estante, ache a marca, e ele paga em vez de multar.',
  'susp:audiencia': 'Na audiência, responda o que aconteceu. Abra o livro se não lembrar.', 'susp:compra': 'Vender a um comprador antes da data também conta como venda proibida. Olhe a etiqueta: só o que está livre é seu.', 'susp': 'A suspeita cai um pouco a cada noite. Depois de um passo arriscado, espere uma noite.',
  'conf:cobra': 'O dono voltou e a coisa não estava mais lá. O que tem data ainda é de alguém.', 'conf:reclama': 'Você disse não ao dono. Compare a resposta com o que a lupa mostra: quem fala a verdade acerta o detalhe.', 'susp:cobra:perdido': 'O fiscal deu falta do que o trem levou. Coisa com nome de autoridade não pode ficar no carrinho.', 'conf:cobra:dado': 'Você deu uma coisa que ainda tinha dono. Antes de dar, olhe a data e o nome na etiqueta.', 'conf:cobra:perdido': 'O trem levou a coisa, e o dono voltou por ela. Antes de abrir o balcão, gire e mude as peças: cada uma que fica de fora pode ter dono.', 'conf:repara': 'Não remediar uma venda custa confiança. Quando a gaveta aguenta, vale pagar.', 'conf:carta:dono': 'O dono descobriu a venda. O que tem data ainda é de alguém: venda depois dela.', 'conf:carta:escondeu': 'Quem compra acha o defeito em casa. Mostrar na hora baixa o preço, mas guarda a confiança.', 'conf:carta:lista': 'Você vendeu coisa da lista do fiscal. Passe a lupa nas marcas antes de vender.', 'conf:advertencia': 'A advertência custa confiança. A suspeita alta chega antes dela: dê uma noite de descanso.', 'conf:flagra': 'O fiscal achou etiqueta sem objeto. Chegue à 3ª noite com a suspeita baixa.', 'conf:carta': 'Uma coisa foi para a pessoa errada. Pergunte sobre o defeito ou a etiqueta e veja se a resposta combina com o objeto.',
  'conf:cobra:nao': 'Dizer ao dono que a coisa nunca chegou custa mais confiança do que contar o que houve, e ainda levanta suspeita. Conte.',
  'conf:audiencia:sim': 'Você assumiu o que não tinha feito, e isso pesa contra. Responda o que aconteceu. Na dúvida, abra o livro.', 'susp:audiencia:sim': 'Você assumiu o que não tinha feito, e isso pesa contra. Responda o que aconteceu. Na dúvida, abra o livro.',
  'conf:trem': 'Gente na fila perdeu o último trem. Cada pergunta e cada lupa gasta minutos: nem todo caso precisa de tudo.', 'conf:audiencia': 'Mentir com testemunha na sala custa mais do que o erro.', 'conf': 'Confiança volta devagar: devolva ao dono e recuse quem inventa.',
  'din:reclama': 'Cada dono atendido deixa uma gratificação. Você recusou quem era dono, e esse dinheiro foi embora.', 'din:compra': 'O preço está no rosto: peça mais enquanto a pessoa ainda olha para o objeto, e mostre o que a lupa achou de bom.', 'din:perdido': 'O que não coube na estante foi embora no trem. Nem tudo cabe: deixe de fora o que vale menos.',
  'susp:carta:golpe': 'Uma coisa foi para a pessoa errada, e o fiscal anotou. Antes de entregar, veja quem está na sua frente, e faça a pergunta que só o dono responde.',
  'din:naocoube': 'Você não errou com ninguém: não cabia tudo. O trem escolhido na véspera decide o que vem, e uma venda antes da data, uma só, costuma cobrir a conta. Ela tem preço.',
  'din:sobra': 'Tinha coisa vencida na estante, e comprador no balcão. O que venceu é seu: mostre a quem compra e peça mais do que a primeira oferta.',
  'din:limpo': 'Você não errou com ninguém: vieram poucos donos, e a noite rendeu pouco. Noite assim se salva pechinchando o que venceu, ou com uma venda antes da data, que tem preço.',
  'din:fiado': 'O que você fica devendo volta na noite seguinte, quase sempre maior. Vale atrasar uma vez; duas seguidas comem a noite.',
  'din:cedo': 'A venda antes da data rende na hora, mas a multa e o dono vêm depois. Desta vez, saiu mais caro do que rendeu.',
  'din:cobra:perdido': 'O trem levou a coisa, e o dono voltou por ela. Antes de abrir o balcão, gire e mude as peças: cada uma que fica de fora pode ter dono.', 'din:repara': 'Devolver o dinheiro limpa o nome, mas sai da gaveta. Antes de aceitar, veja se sobra para a conta da noite.',
  'din:carta:golpe': 'Uma coisa foi para a pessoa errada, e o dono de verdade cobrou. Pergunte sobre o defeito e compare a resposta com o que a lupa mostra.', 'din:susp': `Cada 10 pontos de suspeita somam ${Math.round(10 * ECO.caucaoSuspeita)} à caução. Ela cai um pouco por noite: depois da 4ª, vender antes da data sai mais caro do que rende.`, 'din:conf': 'Confiança alta barateia a caução. Devolver ao dono e recusar quem inventa também é dinheiro.', 'din:advertencia': 'A advertência leva parte da gaveta. Com a suspeita alta, espere antes de outra venda proibida.', 'din:lista': 'Coisa da lista do fiscal: ache a marca com a lupa, e ele paga em vez de multar.',
  'din:carta': 'O dono cobrou o que foi vendido antes da hora. A venda adiantada rende menos do que parece.', 'din:cobra': 'O dono voltou, e a coisa já tinha saído. Quem diz que volta às vezes volta: olhe a etiqueta antes de vender.', 'din:taxa': 'No escuro, a voz engana. Luz no rosto antes de abrir a gaveta.', 'din:flagra': 'A multa cresce com a suspeita. Chegue à noite da conta com a suspeita baixa.',
  'din': `Guarde para a conta grande: ${ECO.parcela} na 3ª noite, a caução na 7ª. Coisa vencida é sua: venda aos compradores.`,
};
