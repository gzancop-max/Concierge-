// Toda fala é escrita à mão e aparece no máximo uma vez por campanha (testes/regras.ts confere).
// {P} = preço por extenso · {pelo} = "pelo rádio" · {o} = "o rádio"
// Pergunta: v = quem diz a verdade, m = quem mente. Uma mentira sempre bate de frente com algo que se vê no desenho.
import { ECO } from './economia.ts';
import { ROTEIROS2 } from './falas2.ts';
export type Resp = string | { v: string; m: string };
export interface Roteiro {
  entra: string; errado?: string[]; pergunta: Record<string, Resp>;
  sim: Resp; nao: Resp; sobe?: string; depois?: string;
  cobra?: string; vendi?: string; perdeu?: string; mentira?: string; sem?: string;
  abre?: string; pede?: string[]; recua?: string[]; notou?: string; provaBoa?: string[]; provaRuim?: string; primeira?: string; desiste?: string; mala?: string;
  recusa?: Record<string, string>; perde?: Resp; luz?: string; variantes?: Record<string, string>;
}
export const ROTEIROS: Record<string, Roteiro> = {
  // ---------------------------------------------------------------- NOITE 1
  dalva1: {
    entra: 'Tenho seis minutos. Cinco, na verdade. Um guarda-chuva preto, cabo torto. Tem as minhas letras: D. M.',
    errado: ['Esse não é o meu. O meu tem uma plaquinha com letras.', 'Também não. Olha atrás do cabo, por favor.'],
    pergunta: { etiqueta: 'Trem das sete, banco da janela. Eu dormi sentada.', letras: 'D. M., Dalva Moreira. Minha mãe gravava o nome em tudo, até em meia.' },
    sim: 'Obrigada. Hoje alguém chega seco em casa.', nao: 'É meu, e está chovendo. Tudo bem, eu corro.',
    cobra: 'Sumiu? Eu só tenho quatro minutos.', perdeu: 'Perder o que já estava perdido. Tem que ter talento.', vendi: 'Vendeu. Certo. Boa chuva para nós dois.', mentira: 'Não chegou. Está bem. Estou cansada demais para discutir.',
  },
  otacilio1: { entra: 'Boa noite. Hoje também não, imagino. É um guarda-chuva preto. Eu sei, são todos. Volto amanhã.', pergunta: {}, sim: '', nao: '' },
  teodoro1: {
    entra: 'Perdi uma mala. Verde-escura. Digamos, da cor que você tiver aí.',
    errado: ['É minha também, mas hoje eu vim pela mala.', 'Isso eu aceito, se a mala demorar.'],
    pergunta: {
      etiqueta: 'Eu vim do litoral. Trem direto, não parou em serra nenhuma.', selos: 'Selo? Nunca pus selo. Essa mala nem viaja, ela me espera em casa.',
      sombra: 'Aí ficava o meu nome. Qual nome? O que estava aí, ora.', bilhete: 'Fui eu que escrevi. A letra é da minha esposa.',
    },
    sim: 'Que pessoa de fé. Ela vai lhe fazer falta.', nao: 'Na outra vez eu era meu irmão. Eu aviso que não deu.',
  },
  iris1: {
    entra: '{P} {pelo}. Bom dia.', sem: 'Eu vim pelo rádio. Alguém madrugou mais do que eu.',
    errado: ['Não. O rádio.', 'Está me fazendo perder tempo ou ganhando coragem?'],
    pergunta: {
      etiqueta: 'Vence amanhã, eu sei ler. Por isso são quarenta e cinco, e não vinte.', marca: 'Não me conta a história. História encarece.',
      valvula: 'Falta uma válvula. Eu vi do trem. Continuo pagando.', valvulas: 'Quatro válvulas acesas. Alguém cuidava. Azar de alguém.',
    },
    sobe: '{P}. E você nunca me viu.', sim: 'Pronto. Doeu menos do que a taxa.', nao: '“O dono vem amanhã.” É o que está escrito, não é? Boa sorte com isso.',
  },
  // ---------------------------------------------------------------- NOITE 2
  otacilio2: {
    entra: 'Boa noite. Um guarda-chuva preto, se tiver aparecido. Se não, eu volto. Eu volto de qualquer jeito.',
    errado: ['É bonito. Mas não protege da chuva.', 'Desculpe. Não é isso, não.'],
    pergunta: { etiqueta: 'Esse chegou outro dia. O meu faz onze anos.', racha: 'O meu não tinha rachadura. Ela cuidava dele.' },
    sim: 'Não é o meu. Mas serve para voltar para casa. Obrigado.', nao: 'Então até amanhã. O banco já me conhece.', sem: 'Nem um preto, hoje? Faz sentido. Está chovendo para todo mundo.',
  },
  ademar2: {
    entra: 'Um relógio de bolso, com letras atrás. Era do meu avô. Agora é meu.',
    errado: ['Isso não dá as horas.', 'Relógio. De bolso. Redondo, com argola.'],
    pergunta: {
      etiqueta: { v: 'Vagão três, no trem de Salinas. Tirei para dar corda e esqueci no banco.', m: 'Vagão… o do meio. São todos do meio, não são?' },
      gravacao_ap: { v: 'A. P., 1931. Américo Pontes. Foi o ano em que ele parou de beber.', m: 'A. P., claro. De 1928, ano em que ele nasceu.' },
      gravacao_jb: { v: 'J. B., 1928. Juvenal Brito. Ganhou no jogo e nunca mais jogou.', m: 'As letras são J. P. Gravação velha engana mesmo.' },
      mancha: { v: 'Essa mancha perto do cinco é café. Ele lia o jornal inteiro na mesa.', m: 'Mancha? O mostrador dele é limpo, limpo. Eu cuido.' },
      mostrador: { v: 'Um relojoeiro ruim pintou o nome de novo. Cada letra saiu de um jeito.', m: 'O nome é o original de fábrica. Nunca ninguém mexeu.' },
    },
    sim: { v: 'Vou dar corda nele aqui mesmo. Escuta só.', m: 'Que bom. Quer dizer: que alívio.' },
    nao: { v: 'Meu avô ia gostar de você. Ele desconfiava até do padre.', m: 'Relógio é o que não falta. Boa noite.' },
    cobra: 'Eu telefonei, e disseram que tinha. Cadê o relógio?', perdeu: 'Então parou em algum lugar. Igual a ele.', vendi: 'Vendido. E eu aqui, contando os minutos.', mentira: 'Quem atendeu descreveu até as letras. Mas tudo bem.',
  },
  bento2: {
    entra: 'Disseram que nem adiantava vir. Eu vim. É um rádio, um Serenata.',
    errado: ['Esse não toca.', 'O meu é redondo em cima, feito igreja.'],
    pergunta: {
      etiqueta: 'Seu Vicente escreveu isso na minha frente. Quem demorou fui eu.', marca: 'Serenata. Minha mulher dizia que até o nome era caro.',
      valvula: 'Está faltando uma válvula, eu sei. Vendi para pagar a passagem.', valvulas: 'São quatro. A segunda demora a acender, mas acende.',
    },
    sim: 'Hoje ela ouve a novela. Três semanas ela perguntou, e eu dizia: amanhã.', nao: 'Entendo. Eu também não acreditava mais em mim.',
    cobra: 'Cadê o rádio? A etiqueta dizia que o dono vinha amanhã. Sou eu.', vendi: 'Por quanto? Não, deixa. Melhor ela não saber.', perdeu: 'Perdido duas vezes. Eu e ele.', mentira: 'Engraçado. Ficou a marca dele na poeira da estante.',
  },
  iris2: {
    entra: '{P} {pelo}. Boa noite, que já escureceu.',
    errado: ['Se eu quisesse isso, já estava na minha bolsa.', 'Não. Eu fui clara no preço e no objeto.'],
    pergunta: {
      etiqueta: 'Prazo é promessa de quem já foi embora.', lente: 'A lente eu olho em casa. Aqui eu olho você.', placa: 'R. Moura não vem. Gente que grava o nome confia demais.',
      nome: 'Ruth canta às terças. De boca fechada, se reparar bem.', fita: 'Remendo se esconde com fita. Fita se esconde com preço.', fole: 'Fole bom. Pena que ela só empenha.',
      gravacao: 'Letra de morto não me assusta.', mancha: 'Mancha sai. Dúvida é que fica.', mostrador: 'Refeito, sim. Quem compra de mim não usa lupa.', marca: 'Rádio de novo? Então o dono não veio.', valvula: 'Continua faltando a mesma válvula. E o mesmo dono.', valvulas: 'Ainda acende. Que teimosia.',
      rosto: 'Livro eu compro fechado.',
    },
    sobe: '{P}. É a última vez que eu subo hoje.', sim: 'Você aprende rápido. Não foi elogio.', nao: 'Está bem. Guarda a etiqueta, eu guardo o dinheiro.',
    depois: 'E aquele broche de andorinha, ali… Amanhã eu volto com uma nota de cem.', sem: 'Estante vazia. Admiro a coragem.',
  },
  celina2: {
    entra: 'Um broche de andorinha, azul. É da minha mãe. Ela chega amanhã com o recibo. Você guarda para mim?',
    errado: ['Não. É pequeno, azul, com asas.', 'Você está testando se eu estou inventando?'],
    pergunta: {
      etiqueta: 'Caiu na plataforma dois. Eu ouvi cair e achei que era moeda.', dedicatoria: 'Atrás está escrito “p/ Celina”. Sou eu.',
      pedra_def: 'Falta uma pedrinha na asa. Fui eu que perdi, com seis anos.', pedra: 'As pedrinhas estão todas aí. São sete. Eu contava para dormir.',
    },
    sim: 'Promete? Então eu volto amanhã, no último trem.', nao: 'Eu venho mesmo assim. Vai que você muda de ideia.', sem: 'Um broche de andorinha, azul… Não apareceu? Eu volto amanhã, com a minha mãe.',
  },
  // ---------------------------------------------------------------- NOITE 3
  caetano3: {
    entra: 'Compro coisa velha. Vencida, de preferência: vencida não tem dono. Me mostra uma.',
    pergunta: {}, abre: '{P}. É um começo, não uma ofensa.', pede: ['{P}. Estou sendo sentimental.', '{P}. A próxima palavra é boa-noite.'],
    recua: ['Por esse valor eu faço um igual. Digo, mandaria fazer.', 'Você está olhando para o meu casaco, não para a peça.'],
    notou: 'E isto aqui, você ia me contar quando?', provaBoa: ['Bem visto. Isso vale, sim.', 'Está ficando difícil enganar você.'], provaRuim: 'Obrigado por dizer. Quase ninguém diz.',
    sim: 'Fechado. Bonito, né? Digo, para quem fez.', primeira: 'Sem pechinchar? Assim eu me acostumo mal.', desiste: 'Fique com ele. Combina com a poeira.', nao: 'Nada para mim? A poeira continua muito bonita.',
    mala: 'Essa eu não compro. Tem nome demais aí dentro.',
  },
  teodoro3: {
    entra: 'Perdi uma aliança. Essa é minha mesmo. Olha que situação.',
    errado: ['Hoje não. Hoje eu só quero o que é meu.', 'Em outra noite eu diria que sim.'],
    pergunta: {
      etiqueta: { v: 'Tirei na pia para lavar a mão. Lavei a mão e fui embora.', m: 'Na pia do banheiro. Tirei com sabão. Quase não saía.' },
      gravacao: { v: 'T. e L. Teodoro e Lourdes. Nove anos. Já está quase apagado, como eu.', m: 'C. e T. Ela fazia questão de vir primeiro.' },
      gravacao_nova: { v: '', m: 'T. e L., Teodoro e Lourdes. Vinte anos de uso, todo santo dia.' },
    },
    sim: { v: 'Você me devolveu a única coisa que eu não inventei.', m: 'Foi um prazer fazer negócio. Digo, reencontrar.' },
    nao: { v: 'Justo. Eu também não acreditaria em mim.', m: 'Valeu a tentativa. Você melhorou muito.' },
    cobra: 'Dessa vez era minha, e sumiu. Tem graça, se você pensar.', vendi: 'Eu pediria indenização, mas teria que provar quem sou.', perdeu: 'Perdi duas vezes a mesma mulher.', mentira: 'Mentiu bem. Falo com autoridade.',
  },
  iris3: {
    entra: '{P} {pelo}. Nem tirei a luva.',
    errado: ['Eu disse andorinha.', 'Você sabe o que eu vim buscar.'],
    pergunta: { etiqueta: 'Ela prometeu voltar. É o que mais passa por aqui: gente prometendo.', dedicatoria: 'Eu sei o que está escrito atrás. Fui eu que vendi, faz tempo.', pedra_def: 'A pedra que falta está comigo.', pedra: 'Sete pedras. Já foram minhas, por uma tarde.' },
    sobe: '{P}. É a sua noite inteira, em cima do balcão.', sim: 'Você não me ligou. Eu que passei.', nao: 'Então espera a menina. Tomara que o trem pare.', sem: 'Sem andorinha? Então eu não tenho mais nada para fazer aqui.',
  },
  celeste3: {
    entra: 'Vim só dar um oi. E levar uma coisa útil para a cozinha do abrigo, se couber no bolso.',
    pergunta: {}, abre: '{P}. Foi o que rendeu a sacolinha.', pede: ['{P}. Deus está vendo você fazer isso.', '{P}, e esta semana eu rezo no escuro.'],
    recua: ['Com esse preço eu levo é a estante.', 'Nem o bispo cobra isso. E olha que ele cobra.'],
    notou: 'Eu enxergo pouco, mas isso aqui eu vi.', provaBoa: ['Bem-feito, então. Vai durar mais do que eu.', 'Você vende melhor do que eu peço.'], provaRuim: 'Gente honesta dá até pena de pechinchar.',
    sim: 'Deus lhe pague. E eu também: está aqui.', primeira: 'Já? Eu tinha ensaiado três argumentos.', desiste: 'Então fica para o próximo inverno.', nao: 'Não faz mal. O oi já estava dado.',
    mala: 'Pesada demais para quem vai a pé.',
  },
  celina3: {
    entra: 'Cheguei! Minha mãe está ali no banco, de pé ela não aguenta. O recibo está aqui.',
    errado: ['O broche. Você lembra, não lembra?', 'Por favor. O último trem não espera.'],
    pergunta: {
      etiqueta: 'O recibo é de 1952. O papel já virou quase pano, olha.', dedicatoria: 'Quer que eu leia sem olhar? “Para Celina.” Com P e barra.',
      pedra_def: 'Ela nunca quis pôr outra pedra no lugar. Disse que o buraco também era meu.', pedra: 'Nenhuma caiu. Que bom que ninguém mexeu.',
    },
    sim: 'Ela vai chorar. Depois vai reclamar do preço da passagem.', nao: 'Eu tenho o recibo na mão. Por que você não me deixa ver?',
    cobra: 'Ontem ele estava aqui. Eu vi. Cadê?', vendi: 'Vou dizer a ela que se perdeu de novo. É mais fácil.', perdeu: 'Você nem abriu espaço para ele. Era tão pequeno.', mentira: 'Eu vi você fechar a mão em cima dele.',
  },
  ...ROTEIROS2,
};
// Conversa de canto: Zulmira só fala quando ninguém está falando.
export const ZULMIRA: Record<string, string> = {
  carrinho1: 'Chegou coisa. Arrasta para a estante.', gira1: 'Mala, só de pé. Toca nela.', cheio: 'O que não couber, o trem leva.',
  inspecionar: 'Vira o cabo. Passa a lupa.', carimbar: 'É dela? Segura o carimbo.', perguntar1: 'Toca na etiqueta. Pergunta para ele.', trazer: 'Puxa da estante para o balcão.',
  contas1: 'Taxa de hoje: vinte e quatro. E na terceira noite vem a dívida do seu tio.', radio1: 'Essa etiqueta diz isso faz três semanas. Seu tio renovava toda noite.',
  mentira2: 'Moço que decora a resposta, eu desconfio.', prazo3: 'Vencido não tem dono. O resto tem.', alianca3: 'Etiqueta qualquer um lê. Pergunta do que só a lupa mostra.', pede3: 'Sobe no + e pede. Se exagerar, ele cansa.', pechincha3: 'O preço está na cara dele. Repara.', tarde: 'O último trem não demora. Anda.',
  dois4: 'São dois. Ouve os dois. Pergunta do que só a lupa acha.', dois4b: 'Quem conserta também sabe do defeito.', lista5: 'Olha na lista do fiscal antes de pagar.', escuro6: 'Óleo para um rosto só. Quem dá para conferir, pergunta.', audiencia7: 'Responde o que aconteceu. O livro, ele só deixa abrir uma vez.', fama: 'A Irmã Celeste passou reto. Fama corre.',
};
export const FISCAL = {
  paga: 'Está certo. Conferi duas vezes, por educação.', falta: 'Não é nada pessoal. Se fosse, eu teria vindo sem a pasta.',
  flagra: 'Tem mais etiqueta do que objeto aqui. Pode contar, eu espero.', multa: 'Suspeita em {s}: a multa é de {m}. Está escrito, com letra boa.', advertencia: 'Isto é um aviso, com multa. Aviso eu só dou um. O segundo vem com fita e lacre.', limpo: 'Vinte ganchos, vinte etiquetas. Quase fiquei decepcionado.', fiado: 'Falta dinheiro na gaveta. Eu anoto. Com juros, que papel também custa.', fiado2: 'De novo. Eu anoto, com letra maior. Amanhã eu não anoto mais.', fiado0: 'Falta dinheiro, mas não falta coisa na estante. Eu anoto. Sem juros, desta vez.', fiado4: 'Página nova, dívida nova. Esta eu anoto a lápis.',
  resto: 'A dívida eu levo hoje. O resto da multa fica anotado para amanhã.',
  listaViu5: 'Este é da lista, e você separou. Aqui está a recompensa.', listaCego5: '{O} está na lista. Estava na sua estante. Você não viu, ou não quis ver?', listaComprou: '{O} é da lista, e você pagou por isso. Eu levo. O dinheiro, peça a quem vendeu.', listaViu6: 'Mais um da lista. Você está fazendo o meu serviço.', listaCego6: '{O}, da lista, aqui de novo. Eu levo, e levo nota.',
  louvor: 'A concessão é sua. Vou escrever “sem ressalvas”. Nunca escrevi isso.', aprova: 'A concessão é sua. Com ressalvas. Todo mundo tem.', raspa: 'A concessão é sua. Por pouco. Eu assino antes que eu mude de ideia.', devo: 'Abati vinte da caução. Agora não devo mais nada.',
};
export const TIO = {
  inicio: `A chave é sua. A dívida também. Eu vendi antes da data uma vez só. Foi o bastante.|Cada coisa fica guardada até a data da etiqueta; só depois é sua para vender. No fim da terceira noite cobram R ${ECO.parcela}, fora a taxa de cada noite.`,
  noite2: `Gaveta três emperra. Levanta e puxa.|Hoje vem quem mente: quem perdeu de verdade lembra do defeito, quem inventa não.`,
  noite3: 'Hoje cobram a dívida. Você vai fazer a conta, eu sei. Eu também fiz.|O que já venceu é seu: se alguém quiser comprar, dá para pechinchar.',
  noite4: 'Você pagou. Na sétima noite tem audiência, e uma caução para ficar com o balcão.|Hoje tem último trem: quem ainda estiver na fila quando ele sair vai embora. A hora está lá no alto.',
  noite5: 'Comprar é apostar que alguém vai querer.|Hoje vão querer vender para você, e o que você compra é seu na hora. Só não compre nem venda o que está na lista do fiscal: é roubado, e ele descobre.',
  noite6: 'Vem temporal. No escuro, todo mundo tem a voz de alguém.|No escuro só se vê um vulto, e o óleo dá para um rosto. Os outros, você confere perguntando.',
  noite7: 'Eu vou estar na plataforma.|Hoje quem responde é você, e nem tudo o que ele pergunta aconteceu. Puxa pela memória: o livro só se abre uma vez.',
};
export const CARTAS: Record<string, [string, string]> = {
  advertencia: ['Anselmo Prata, fiscal', 'Passei cedo e deixei a multa na gaveta. Fica avisado. Da próxima vez eu trago a fita.'],
  dalva_sim: ['Dalva', 'Cheguei seca. O leito quatro mandou agradecer, e nem sabe o quê.'],
  dalva_nao: ['Dalva', 'Cheguei molhada. Febre às três. Quem me atendeu fui eu.'],
  mala_teodoro: ['T.', 'Abri a mala. Tem um bilhete para quem ficar no balcão. Não sou eu. Devolvo.'],
  radio_vendido: ['Zulmira', 'O rádio já está na vitrine do Mercado, tocando novela. Etiqueta nova: 95.'],
  radio_guardado: ['Zulmira', 'O rádio ligou sozinho de madrugada. Deve ser a umidade. Deve.'],
  relogio_golpe: ['O filho do dono', 'O relógio era do meu pai, e vocês deram a outro. Segue a conta.'],
  relogio_certo: ['Ademar', 'Acertei o relógio pelo da estação. Descobri que o errado era o da estação.'],
  relogio_injusto: ['Ademar', 'Levei as fotos do meu avô ao fiscal. Ele anotou o seu nome.'],
  relogio_mentiroso: ['Anselmo Prata', 'Um rapaz de boné contou a história do avô em três balcões. Só o seu não comprou.'],
  otacilio_deu: ['Zulmira', 'O viúvo passou reto hoje cedo. De guarda-chuva aberto. Sem chuva nenhuma.'],
  otacilio_nao: ['Zulmira', 'O viúvo dormiu no banco. Pus um jornal em cima.'],
  dono_camera: ['R. Moura', 'Minha câmera está na vitrine do Mercado, com a minha placa. Quanto pagaram por mim?'],
  dono_acordeao: ['Ruth Maldonado', 'Hoje eu canto sem acordeão. Todo mundo vai descobrir por quê.'],
  dono_relogio: ['O filho do dono', 'Vi o relógio do meu pai no bolso de um estranho. Ele me deu as horas.'],
  dono_livro: ['Nena', 'Era o caderno da minha avó. A receita do bolo está nele. Só nele.'],
  dono_guardachuva: ['Um passageiro', 'Cheguei a tempo de buscar e tarde para encontrar. Choveu.'],
  dono_radio: ['Zulmira', 'Um homem de chapéu de palha parou em frente ao Mercado. Ouviu a novela inteira de pé.'],
  dono_alianca: ['L.', 'Se ele voltar aí, não conte que foi vendida. Ele inventa coisa melhor.'],
  celina_espera: ['Celina', 'Minha mãe já está no trem. Ela não dorme em trem. Você guardou, não guardou?'],
  celina_devolvido: ['Celina', 'Ela dormiu com ele na mão. A alfinetada foi de leve.'],
  celina_vendido: ['Zulmira', 'A menina ficou no banco até o trem apitar. A mãe perguntava o que foi, e ela dizia: nada.'],
  celina_naoveio: ['Celina', 'O trem não parou em Pedra Funda. Vimos a luz do balcão passar. Guarda mais uma noite?'],
  celina_tarde: ['Celina', 'Chegamos com a luz acesa e a fila andando. O trem não esperou. Amanhã eu tento.'],
  escondeu: ['Um comprador', 'Descobri o defeito em casa. Você sabia? A pergunta é só essa.'],
  honesto: ['Um comprador', 'Você podia ter escondido o defeito. Mandei três amigos aí.'],
  lista: ['Anselmo Prata', 'Segue a lista do que foi roubado na linha. Cada coisa tem a sua marca. O senhor da estação tem lupa.'],
  violino_ruth: ['Ruth Maldonado', 'Toquei de janela aberta. Ninguém jogou nada. Para mim, é sucesso.'], violino_caetano: ['Caetano Brum', 'Tirei o verniz. A rachadura continua lá. Agora dá para ver, e é bonita.'],
  alianca_golpe: ['Uma viúva, por escrito', 'A aliança tinha o nome do meu marido por dentro. Quem buscou não era ele.'],
  violino_semruth: ['Ruth Maldonado', 'Ele já vendeu o meu violino. Quem comprou não sabe afinar. Eu ouvi da rua.'], violino_semcaetano: ['Caetano Brum', 'Ela tocou o meu violino no coreto. Toca bem. Continua sendo meu.'],
  violino_nenhum: ['Zulmira', 'O fiscal levou o violino, até alguém decidir. Ficaram dois velhos na chuva, dividindo um guarda-chuva. Vai entender.'],
  boneca_sim: ['Dalva', 'A menina dormiu em dois minutos. A boneca ficou de vigia.'], boneca_nao: ['Dalva', 'Ninguém dormiu no leito quatro. Nem no três, nem no cinco.'],
  cao_dado: ['Zulmira', 'O viúvo comprou osso no açougue. Disse que era para ele mesmo.'], casaco_nao: ['Irmã Celeste', 'Geou. Dormimos três por cobertor, contando história de casaco.'], casaco_dado: ['O dono do casaco', 'Voltei no sábado. Soube que ele foi para o abrigo. Deixa. Lá faz mais frio.'],
  nico_certo: ['Nico', 'Ele dormiu em cima da caixa de café. Ninguém comprou, mas todo mundo parou.'], nico_errado: ['Nico', 'Ele não me obedece. Fica olhando a linha. Acho que é de outra pessoa. Desculpa.'], nico_injusto: ['Nico', 'Passei a noite chamando ele pela grade. Ele respondeu.'], nico_mentira: ['Zulmira', 'O menino do café queria tanto um cachorro que inventou um. Não briga com ele.'],
  pasta_devolveu: ['Anselmo Prata', 'Recebi. Contei as folhas. Estão todas. Inclusive aquela.'], pasta_guardou: ['Zulmira', 'O fiscal revirou até o meu balde. Procurava alguma coisa cor de vinho.'], pasta_vendeu: ['Íris Quaresma', 'A pasta já rendeu. Mandei lembranças ao fiscal, com cópia.'], pasta_perdida: ['Zulmira', 'Acharam papel de fiscal voando na linha, daqui até Serra Velha.'],
  lista_vendido: ['Anselmo Prata', 'Achei na casa de um comprador o que estava na minha lista. Ele disse onde comprou.'],
  oculos_sim: ['Dalva', 'Ele pôs os óculos e pediu a janela. Choveu bonito.'], oculos_nao: ['Dalva', 'Emprestei os meus. Ele leu errado e riu. Serviu.'], oculos_golpe: ['Dalva', 'Disseram que eu já tinha buscado os óculos. Eu não estive aí.'],
  colar_sim: ['Ruth Maldonado', 'Cantei de colar. O teatro tinha sete pessoas e nenhuma foi embora.'], colar_nao: ['Ruth Maldonado', 'Cantei de pescoço nu. Ninguém reparou. Isso é que doeu.'], colar_golpe: ['Ruth Maldonado', 'Soube que eu busquei o meu colar ontem. Que elegante da minha parte.'],
  taxa_golpe: ['Anselmo Prata', 'Recolheram a taxa em meu nome. Eu não recolho sem lanterna. A de ontem continua valendo.'], redimiu: ['Zulmira', 'Varri embaixo do seu balcão. Tinha menos coisa do que eu pensava.'], naoredimiu: ['Zulmira', 'Este mês eu almoço no abrigo. A Irmã Celeste cozinha mal, mas cozinha.'],
  dono_violino: ['Zulmira', 'O violino está na vitrine, sem corda. Os dois foram olhar. Nenhum entrou.'], dono_colar: ['Ruth Maldonado', 'Vi o meu colar no pescoço de uma manequim. Ela não canta.'], dono_casaco: ['Um homem sem casaco', 'Eu deixei bilhete no bolso. Alguém leu?'],
  dono_boneca: ['Dalva', 'A boneca está no Mercado, com o preço no pé. Não contei à menina.'], dono_oculos: ['Dalva', 'Os óculos dele estão na vitrine, olhando para a rua.'], dono_santo: ['O sacristão', 'O altar ficou com a marca do pé dele. O senhor vigário perguntou, e eu tossi.'], dono_filtro: ['Uma cozinheira', 'O filtro era da casa da minha mãe. A água lá nunca mais teve o mesmo gosto.'], dono_bule: ['Nena', 'Vi o nosso bule na feira. Paguei duas vezes pela mesma lembrança.'],
  silencio: ['Zulmira', 'Ninguém escreveu. Também é uma resposta.'],
};
export const TRENS: Record<number, { id: string; nome: string; linha: string; traz: string }[]> = {
  2: [{ id: 'salinas', nome: 'Noturno de Salinas', linha: 'Gente de posses, coisa cara.', traz: 'camera' }, { id: 'serra', nome: 'Misto da Serra', linha: 'Músicos e feirantes. Volume grande.', traz: 'acordeao' }],
  3: [{ id: 'litoral', nome: 'Expresso do Litoral', linha: 'Leilão de igreja: vale mais. Bom para o restaurador.', traz: 'santo' }, { id: 'carga', nome: 'Cargueiro da Serra', linha: 'Tralha de cozinha: rende pouco. Bom para o abrigo.', traz: 'filtro' }],
};
export const TRENS2 = {
  4: [{ id: 'romaria', nome: 'Trem da Romaria', linha: 'Gente simples, noite de geada. Traz agasalho.', traz: 'casaco' }, { id: 'teatro', nome: 'Noturno do Teatro', linha: 'Artistas saindo às pressas. Coisa que vale.', traz: 'camera' }],
  5: [{ id: 'feira', nome: 'Trem da Feira', linha: 'Cozinha e quintal. Venda fácil para a Irmã.', traz: 'filtro' }, { id: 'leilao', nome: 'Trem do Leilão', linha: 'Peça antiga. Vale mais, demora a vender.', traz: 'santo' }],
  6: [{ id: 'postal', nome: 'Trem Postal', linha: 'Carta, remédio, encomenda. Gente esperando.', traz: 'oculos' }, { id: 'baile', nome: 'Último Baile', linha: 'Joia, perfume e gente com pressa.', traz: 'colar' }],
};
Object.assign(TRENS, TRENS2);
export const DERROTAS: Record<string, { titulo: string; texto: string; porque: string }> = {
  taxa: { titulo: 'A gaveta não fechou a conta', texto: 'Anselmo Prata baixa a porta de aço sem fazer barulho. Ele pede desculpas pelo barulho mesmo assim.', porque: 'Faltaram {x} para a taxa, e não há mais fiado.' },
  parcela: { titulo: 'A dívida mudou de mãos', texto: 'O balcão amanhece com outro nome na placa. Zulmira guarda a sua chave no bolso do avental.', porque: 'Faltaram {x} para pagar a taxa e a dívida do seu tio.' },
  caucao: { titulo: 'A última conta', texto: 'Anselmo Prata fecha a pasta devagar. Ele conferiu três vezes, torcendo para errar.', porque: 'Faltaram {x} para a taxa e a caução da concessão.' },
  audiencia: { titulo: 'A concessão não foi renovada', texto: 'A fila ouve a sentença em silêncio. Alguém tira o chapéu. Ninguém olha para você.', porque: '{conta}' },
  confianca: { titulo: 'Ninguém mais pergunta por nada', texto: 'As pessoas perdem as coisas e seguem viagem. Ninguém confia no balcão.', porque: 'A confiança chegou a zero: gente demais saiu daqui sem o que era seu.' },
  interdicao: { titulo: 'Interditado', texto: 'Uma fita, um carimbo, uma assinatura bonita. O fiscal enfim terminou a ameaça.', porque: 'A suspeita passou do limite: vendas antes do prazo e respostas que não batiam.' },
};
