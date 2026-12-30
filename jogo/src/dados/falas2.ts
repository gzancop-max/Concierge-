// Noites 4 a 7. Mesmas leis de falas.ts: toda frase escrita à mão, no máximo uma vez por campanha.
// {P} preço por extenso · {o} "o rádio" · {O} "O rádio" · {pelo} "pelo rádio"
import type { Roteiro } from './falas.ts';
export const ROTEIROS2: Record<string, Roteiro> = {
  // ---------------------------------------------------------------- NOITE 4: dois donos
  celina4: {
    entra: 'Hoje o trem parou. Vim sozinha, correndo na frente dela. A andorinha ainda está aqui?',
    errado: ['Não é isso. É a andorinha, a azul.', 'Eu espero. Mas o trem não.'],
    pergunta: { etiqueta: 'Venceu ontem, eu sei. Ontem o trem passou direto e a gente acenou.', dedicatoria: 'Para Celina. Eu sonhei com essa letra as duas noites.', pedra_def: 'O buraco da pedrinha ainda está aí? Então é ele.', pedra: 'Sete pedras. Conta comigo, se quiser.' },
    sim: 'Você guardou mesmo sem precisar. Eu vou contar isso para ela.', nao: 'Já não é nosso, então. Era só uma noite de diferença.',
  },
  otacilio4: {
    entra: 'Boa noite. Hoje não é guarda-chuva. Esse cachorro está esperando alguém?',
    errado: ['Agradeço. Mas eu perguntava do cachorro.', 'Isso não abana o rabo.'],
    pergunta: { etiqueta: 'Vence amanhã. Eu sei esperar até amanhã. Ele é que não sabe.', coleira: 'Sereno. Lá em casa anda sereno até demais.', orelha: 'Uma pontinha branca. Parece que encostou em parede fresca.' },
    sim: 'Vem, Sereno. A casa é pequena, mas o silêncio é grande.', nao: 'Está certo. Se ninguém vier, eu venho.', sem: 'Ouvi um latido lá do banco. Devo ter ouvido errado.',
  },
  disputa4: {
    entra: 'O violino é meu, meu bem. Esse homem aí só passou cola nele.',
    errado: ['Não, meu bem. O violino.', 'Quatro cordas, cintura fina. Não tem erro.'], recusa: { acordeao: 'Esse acordeão eu não perdi, empenhei. É diferente, e dói igual.' },
    pergunta: {
      etiqueta: { v: 'Camarim dois. Saí pela janela, sem pagar a conta. Ele ficou.', m: 'Vagão de carga. Artista viaja como dá, meu bem.' },
      rotulo: { v: 'Brum é quem fez. Quem toca sou eu. Sapato também tem nome dentro.', m: 'Brum, sim. Foi para ele que eu… deixa. É meu.' },
      racha: { v: 'Caiu comigo, em Serra Velha. Ele envernizou por cima e cobrou duas vezes.', m: 'Caiu comigo, em Serra Velha. Faz anos que eu não vejo essa rachadura.' },
    },
    sim: { v: 'Escuta. Ele ainda sabe o meu nome.', m: 'Você acaba de me dar o que eu vendi. Não conta para ele.' }, nao: 'Nenhum dos dois? Então hoje ninguém toca. Parabéns.',
    perde: { v: 'Dá para ele, dá. Consertar ele sabe. Tocar é que não.', m: 'Justo. Quem vende não chora. Chora no ensaio.' }, sem: 'Um violino. Não veio? Então nós dois brigamos à toa, Caetano.',
  },
  disputa4b: {
    entra: 'Boa noite. O violino é meu. Tem o meu nome lá dentro, pode olhar.',
    errado: ['Isso eu nem copiaria.', 'O violino, por favor. E com as duas mãos.'],
    pergunta: {
      etiqueta: { v: 'Vagão de carga, embrulhado em jornal. Jornal de terça. Fui eu que embrulhei.', m: 'Camarim dois. Fui ouvir. Fui só ouvir, e saí sem ele.' },
      rotulo: { v: 'C. Brum, 1949. Fiz, vendi, me arrependi e comprei de volta.', m: 'Caetano Brum sou eu. Quem faz não é dono?' },
      racha: { v: 'Está por baixo do verniz. Comprei dela justamente para abrir e refazer.', m: 'Fui eu que envernizei por cima. Conheço melhor do que ela.' },
    },
    sim: { v: 'Agora eu conserto o que eu mesmo fiz. Devagar.', m: 'Vai ficar bem guardado. Digo, bem vendido.' }, nao: 'Nenhum dos dois. Salomão, pelo menos, tinha a espada.',
    perde: { v: 'Comprei, paguei e perdi para um aplauso.', m: 'Tentei. Um pai também tenta visitar.' },
  },
  dalva4: {
    entra: 'Não é para mim. Leito quatro, cinco anos. Perdeu uma boneca de pano e não dorme.',
    errado: ['Bonito. Mas ela quer a dela.', 'Boneca de pano. Com cara de quem já foi muito abraçada.'],
    pergunta: { etiqueta: 'Vagão um. A mãe segurou a menina e largou a boneca. Fez bem.', olho: 'Um olho de cada cor. Caiu um, e a mãe pôs o que tinha.', nome: 'Lili. É o nome das duas. Ninguém sabe quem veio primeiro.' },
    sim: 'Vou prender na grade da cama. Hoje a ala inteira dorme.', nao: 'Vou dizer que a boneca está viajando. Criança acredita em trem.',
    cobra: 'A boneca do leito quatro. O maquinista disse que ficou com você.', perdeu: 'O trem levou. Hoje eu canto para ela, então. Coitada dela.', vendi: 'Vendeu uma boneca com nome bordado. Preciso sentar.', mentira: 'Não chegou. Eu aviso à menina. Avisar é o que eu mais faço.',
  },
  iris4: {
    entra: '{P} {pelo}. Soube que você pagou a dívida. Que pena, eu gostava dela.',
    errado: ['Não me empurra o que sobrou.', 'Você sabe de qual eu falei. Está ganhando tempo.'],
    pergunta: {
      etiqueta: 'Data é só um número que ficou com medo.', lente: 'Lente a gente troca. Freguês é que não.', placa: 'Esse Moura ainda não veio? Então nem ele se lembra.', nome: 'O nome dela em pedrinhas. Eu arranco uma por uma, com carinho.', fita: 'Já vi remendo pior. No espelho.', fole: 'Respira bem. Mais do que a dona.',
      gravacao: 'Letra pequena não aparece na vitrine.', gravacao_nova: 'Gravada ontem. Quem mandou gravar está com pressa, e eu também.', mancha: 'Isso eu chamo de pátina e cobro a mais.', mostrador: 'Bem ruinzinho. Vai vender como raridade.', rotulo: 'Brum. Metade do Mercado é dele. A outra metade ele nega.', racha: 'Rachado e envernizado. Como todo mundo aqui.',
    },
    sobe: '{P}. Eu não pergunto de onde veio, você não pergunta para onde vai.', sim: 'Viu? A mão já nem treme.', nao: 'Guarda, então. A traça também aprecia.', sem: 'Nada com prazo que preste? Você está ficando correto. Cuidado.',
  },
  celeste4: {
    entra: 'Outro oi. Este vem com pedido: um casaco. Vai gear no abrigo.',
    errado: ['Isso não abotoa.', 'Deus aceita qualquer coisa. O frio, não.'],
    pergunta: { etiqueta: 'Ainda é de alguém por duas noites. O frio chega antes.', botao: 'Esse botão foi trocado com linha de outra cor. Alguém cuidava. Eu também cuido.', bolso: '“Volto sábado.” Sábado é longe para quem está tremendo.' },
    sim: 'Vai ficar grande em quem precisar. Melhor grande.', nao: 'É a regra, eu sei. O frio também tem a dele.', sem: 'Nem um casaquinho? Então eu fico só com o oi.',
  },
  // ---------------------------------------------------------------- NOITE 5: quem compra é você
  nico5: {
    entra: 'Ô de casa! Café? Tá fraco, mas tá quente. Então: perdi um cachorro.',
    errado: ['Isso não late.', 'Cachorro. Quatro patas. Dorme muito.'],
    pergunta: {
      etiqueta: { v: 'Embaixo do banco, no trem dos romeiros. Ele se esconde do apito.', m: 'No trem dos romeiros, debaixo do banco. Ele se assusta com gente.' },
      coleira: { v: 'Sereno! Porque ele só late depois que o dia clareia.', m: 'O nome? É… Trovão. Mas ele atende por qualquer um.' },
      orelha: { v: 'A pontinha branca é tinta. Fui eu, pintando a carroça.', m: 'Que pontinha? Ah, essa. Nasceu com ele. Ou depois.' },
    },
    sim: { v: 'Sereno, seu cabeçudo! Eu te procurei na linha inteira. Fica com o troco do café.', m: 'Sério? Quer dizer: claro. Vem, Tro… vem, você.' }, nao: { v: 'Mas ele me conhece! Olha o rabo dele!', m: 'Tá bom. Ele ia comer o meu lucro mesmo.' },
    cobra: 'Me disseram que tinha um cachorro aqui, num cesto. Cadê?', vendi: 'Deu? Cachorro não é guarda-chuva.', perdeu: 'O trem levou? Qual trem? Para que lado?', mentira: 'Tem pelo no seu balcão. Caramelo.',
  },
  ademar5: {
    entra: 'Meu avô tinha dois relógios. Este eu vendo: {p}.',
    pergunta: {
      gravacao: { v: 'As letras são do sócio dele. Compraram juntos e brigaram separados.', m: 'Letras? Já veio assim. Digo, já nasceu assim.' },
      mancha: { v: 'Café também. É uma família de mão trêmula.', m: 'Essa mancha é de hoje. Eu acho. Ela é que sabe.' }, mostrador: { v: 'O mesmo relojoeiro ruim. Fazia desconto para dois.', m: 'Pintaram? Que capricho de alguém.' },
    },
    sobe: '{P}, e eu não conto para o meu avô.', sim: 'Negócio fechado. Um dos dois avôs ia aprovar.', nao: 'Fica para o próximo balcão. A noite é comprida.',
  },
  caetano5: {
    entra: 'Hoje fui eu que trouxe. Um santo antigo: {p}. Antigo mesmo, ou quase.',
    pergunta: { furos: 'Cupim muito educado, eu sei. Todos do mesmo tamanho, e só na frente.', costas: 'Cupim de verdade entra pelas costas. De frente, só broca. Este é antigo.' },
    sobe: '{P}. Estou me separando dele, não brigando.', sim: 'Cuida bem. Ele ouve mais do que fala.', nao: 'Compreendo. Fé é assim, custa a entrar.',
  },
  iris5: {
    entra: '{P} {pelo}. Não abre. Só me entrega.',
    errado: ['Não. A de couro, cor de vinho.', 'Hoje eu não vim passear.'],
    pergunta: { etiqueta: 'Esqueceram no banco da plataforma. Quem esquece isso dorme mal.', iniciais: 'Você já sabe de quem é. Por isso o preço.', recibo: 'Você abriu. Então quer saber quem pagou os duzentos? Fui eu.' },
    sobe: '{P}. Com isso na mão, ele nunca mais me revista.', sim: 'Hoje você ganhou uma amiga. E um fiscal de brinde.', nao: 'Então devolve. Vamos ver se ele agradece.', sem: 'Alguém chegou antes de mim? Gente pontual é um perigo.',
  },
  anselmo5: {
    entra: 'Não é inspeção. Perdi uma pasta, cor de vinho. Não há necessidade de abrir.',
    errado: ['Isso eu prefiro não ter visto.', 'Uma pasta. Com papéis. Fechada, de preferência.'],
    pergunta: { etiqueta: 'No banco da plataforma. Eu me levantei depressa. Não costumo.', iniciais: 'A. Prata. Minha mãe mandou gravar quando eu passei no concurso.', recibo: 'Entendo. Você abriu. Foi uma vez só. É sempre uma vez só.' },
    sim: 'Obrigado. Fico lhe devendo, e eu detesto dever.', nao: 'Não apareceu. Curioso. Vou anotar que não apareceu.',
    cobra: 'Perdi uma pasta. O chefe da estação viu quando ela chegou aqui.', vendi: 'Vendeu. Ah. Eu até sei para quem.', perdeu: 'O trem levou. Talvez seja melhor assim. Talvez não.', mentira: 'Não chegou. Vou fingir que não vi a marca no balcão. Por enquanto.',
  },
  celeste5: {
    entra: 'Teve quermesse! Hoje eu tenho dinheiro de verdade. Me mostra uma coisa útil.',
    pergunta: {}, abre: '{P}. Contado em moeda de barraca.', pede: ['{P}. O padre queria o telhado, mas eu desvio.', '{P}, e o bingo que me perdoe.'],
    recua: ['Assim eu volto a pedir de graça.', 'Isso é preço de vitrine, meu anjo. Aqui é balcão.'],
    notou: 'Meu anjo, isto aqui está machucado. Você viu?', provaBoa: ['Isso é bom mesmo. Olha só.', 'Desse jeito eu levo até sem precisar.'], provaRuim: 'Falou antes de eu achar. Isso vale desconto no céu.',
    sim: 'Fechado. Vou contar que foi doação, para dar exemplo.', primeira: 'Você nem regateou! Vou acender uma vela pela sua gaveta.', desiste: 'Então eu compro pão. Pão ninguém discute.', nao: 'Nada hoje? Então eu guardo para o telhado.',
    recusa: { mala: 'Mala eu já tenho. O que me falta é a viagem.', cachorro: 'Esse não se compra. Esse a gente é que serve.', pasta: 'Papel de fiscal? Nem para acender o fogão.' },
  },
  // ---------------------------------------------------------------- NOITE 6: falta luz
  dalva6: {
    entra: 'É a Dalva. Uns óculos redondos, do leito dois. Ele não vai ler nada, mas pediu.', luz: 'Ai, meu olho. Sou eu. Quem mais estaria de pé a esta hora?',
    errado: ['Isso eu sinto pelo peso que não é.', 'Óculos. Dois vidros, um arame.'],
    pergunta: { etiqueta: 'Trem Postal. Vieram junto com as cartas dele. As cartas ninguém reclamou.', lente: 'O risco é de quando ele caiu da cama. Caíram os dois.', haste: 'O esparadrapo é meu. Hospital conserta tudo com esparadrapo.' },
    sim: 'Ele vai olhar para a janela até clarear. Obrigada.', nao: 'No escuro eu não discuto. Volto tateando.',
  },
  teodoro6: {
    entra: 'É a Dalva, do hospital. Uns óculos, por caridade. Tenho pressa de enfermeira.', luz: 'Boa noite. Eu faço a Dalva bem melhor com a luz apagada.',
    errado: ['A Dalva não usa isso. Eu também não.', 'Óculos, por favor. Eu estou sem os meus.'],
    pergunta: { etiqueta: 'Trem Postal. O carteiro é meu amigo. Amigo dela. Nosso.', lente: 'É um risquinho de bolso. Foi a chave de casa.', haste: 'As hastes estão perfeitas. Ele é cuidadoso.' },
    sim: 'A Dalva agradece. Seja ela quem for.', nao: 'Está bem. Essa voz me custou um mês de ensaio.',
  },
  ruth6: {
    entra: 'Sou eu, a Ruth. Deixei um colar no trem do baile. Não ri: eu danço.', luz: 'Apaga, apaga! Sem maquiagem eu tenho a idade que tenho.',
    errado: ['Isso não se põe no pescoço, meu bem.', 'O colar. Aquele que faz barulhinho.'],
    pergunta: { etiqueta: 'No Último Baile, vagão da orquestra. Tirei para respirar.', fecho: 'R de Ruth. R de ridícula, por usar isso na chuva.', furo_def: 'É vidro. Descascou. O público nunca chegou tão perto.', furo: 'São de verdade, as únicas que eu tive. Por isso eu vim no escuro.' },
    sim: 'Pronto. Agora eu já posso ficar no escuro com dignidade.', nao: 'Não acredita na minha voz? Quem me dera ter essa dúvida.',
  },
  iris6: {
    entra: 'É a Ruth. A cantora. Um colar de pérolas, e depressa.', luz: 'Tira essa luz. Eu sou mais cara no escuro.',
    errado: ['Eu disse pérolas.', 'A Ruth não tem a noite toda.'],
    pergunta: { etiqueta: 'No baile. Onde mais se usa pérola?', fecho: 'No fecho está o meu nome inteiro. Ruth, com todas as letras.', furo_def: 'Legítimas, todas. Nenhuma tem defeito.', furo: 'São de vidro, coitadas. Eu nunca tive das boas.' },
    sim: 'Que gentileza com a Ruth. Ela nunca vai saber.', nao: 'Você aprendeu a acender a luz. Era só o que faltava.',
  },
  anselmo6: {
    entra: 'Anselmo Prata. Se adiantar a taxa agora, abato dez. Não gosto de subir escada no escuro.', luz: 'Sou eu mesmo. Molhado, mas dentro do regulamento.', pergunta: {},
    sim: 'Recebido. Conferi moeda por moeda, no tato.', nao: 'Prudente. Eu também não abriria. Volto no fechamento.',
  },
  ademar6: {
    entra: 'Inspeção! Aqui é o fiscal Prata. A taxa, adiantada. Dez a menos que no fim da noite.', luz: 'Opa. O fiscal vem logo atrás de mim. Bem atrás.', pergunta: {},
    sim: 'Obrigado, cidadão. Digo: anotado.', nao: 'A lei é compreensiva. A lei já vai indo.',
  },
  zulmira6: {
    entra: 'Sabe {o}? Comprei de volta no Mercado e entreguei ao dono. Levou o meu mês. Me ajuda com {p}?', pergunta: {}, luz: 'Pode baixar a luz. Eu conheço este chão de olho fechado.',
    sim: 'Não some que aconteceu. Mas já dá para varrer em volta.', nao: 'Tudo bem. Eu sei quanto pesa uma gaveta vazia.',
  },
  defeito6: {
    entra: 'Aquilo que você me vendeu tinha defeito. No escuro eu achei com o dedo. Quero {p} de volta.', pergunta: {}, luz: 'Pode olhar. Estou com a cara de quem comprou.',
    sim: 'Está justo. Assim dá gosto comprar coisa torta.', nao: 'Então eu conto para a fila. A fila está no escuro, mas escuta.',
  },
  bento6: { entra: 'Trouxe vela. No sítio, escuro nunca falta. E uns trocados: é da parte dela, pela novela.', pergunta: {}, sim: '', nao: '' },
  otacilio6: {
    entra: 'Ninguém veio, não foi? Eu estou aqui. Ele também.', luz: 'Pode clarear. Eu já não me assusto.',
    errado: ['Não quero nada que não respire.', 'O cachorro. Se ele ainda quiser.'],
    pergunta: { etiqueta: 'Venceu ontem. Contei as horas no relógio grande.', coleira: 'Sereno. Eu já chamo ele de longe.', orelha: 'No escuro, é só a pontinha branca que eu vejo.' },
    sim: 'Vamos, rapaz. Isto é pela ração. Eu levo a lanterna, você leva o resto.', nao: 'Então ele dorme aqui e eu durmo no banco. Dá para um ouvir o outro.',
    variantes: { comele: 'Ele ronca. Eu não sabia que ronco fazia tanta falta.', menino: 'O menino passou com o cachorro. Ele me reconheceu. O cachorro.', nada: 'Assim, no escuro, todo guarda-chuva é preto. Boa noite.' },
  },
  // ---------------------------------------------------------------- NOITE 7: audiência
  caetano7: {
    entra: 'Vim cedo, antes do julgamento. Coisa velha fica nervosa em dia de fiscal. Vende uma?',
    pergunta: {}, abre: '{P}. Dou agora, que depois ninguém sabe.', pede: ['{P}. Isso já é afeto.', '{P}. Daqui para cima eu mesmo fabrico.'],
    recua: ['Você está cobrando a caução de mim.', 'Por esse preço vinha com certidão.'],
    notou: 'Eu passei a vida escondendo isto aqui. Reconheço de longe.', provaBoa: ['É. Quem fez sabia o que fazia.', 'Vou sentir falta da sua lupa.'], provaRuim: 'Contou. Hoje, justo hoje. Bonito.',
    sim: 'Negócio limpo. Um dos meus primeiros.', primeira: 'Aceitou de cara? Está com a cabeça na audiência.', desiste: 'Fica para outra vida. A minha está cheia.', nao: 'Nada para vender? Então eu fico para assistir.',
    recusa: { mala: 'Essa mala, não. Hoje ela tem visita.', cachorro: 'Isso aí não se restaura. Isso aí restaura a gente.', pasta: 'Guarda isso. Eu nunca vi, e enxergo muito bem.' },
  },
  celeste7: {
    entra: 'Vim torcer por você. Já que vim, o abrigo precisa de uma coisa. O bazar é amanhã.',
    pergunta: {}, abre: '{P}. Juntei com o pessoal da sopa.', pede: ['{P}. É o que tem no véu.', '{P}, e eu testemunho a seu favor de graça.'],
    recua: ['Isso é preço de quem vai ser julgado.', 'Meu anjo, o bazar é para vender, não para falir.'],
    notou: 'Este lado aqui você não me mostrou.', provaBoa: ['Vai ser a primeira a sair, no bazar.', 'Então leva o lugar da frente na mesa.'], provaRuim: 'Quem conta o defeito hoje não tem o que temer daqui a pouco.',
    sim: 'Levo. Se der errado lá, tem sopa. Se der certo, também tem.', primeira: 'Nem discutiu? Guarda a voz para o fiscal, então.', desiste: 'Eu volto só para torcer.', nao: 'Então eu fico no banco, rezando baixo.',
    recusa: { mala: 'Essa mala está esperando alguém. Eu não furo fila.', pasta: 'Isso queima a mão, e eu já tenho a da sopa.' },
  },
  iris7: {
    entra: '{P} pela mala. É dinheiro na mão antes de o fiscal abrir a boca.',
    errado: ['Não é hora de brincar. A mala.', 'Laranja. Com selos. Você dorme ao lado dela.'],
    pergunta: { etiqueta: '“Não vender.” Quem escreve isso já pensou em vender.', selos: 'Nenhuma dessas viagens aconteceu. Ele nunca foi.', sombra: 'Arrancaram o nome. Eu sei qual era. Não digo de graça.', bilhete: 'Eu não fico em lugar nenhum. Por isso eu compro.' },
    sobe: '{P}. Ninguém nunca pagou tanto por uma coisa que não está à venda.', sim: 'Pronto. Agora o balcão também é um pouco meu.', nao: 'Eu tinha que perguntar. Ele também me disse não, uma vez.', sem: 'Sem mala? Então acabou o nosso assunto. Quase um alívio.',
  },
  vicente7: {
    entra: 'Boa noite. Perdi uma mala. Faz tempo. Não sei se ainda está no prazo.',
    errado: ['Você arrumou a estante melhor do que eu. Mas hoje eu vim pela mala.', 'Isso já foi meu. Tudo aqui já foi um pouco meu.'],
    pergunta: { etiqueta: 'A letra é minha. Repara como tremeu no “não”.', selos: 'São de papelaria. Eu colava um por ano, no dia em que não ia.', sombra: 'Ali ficava o meu nome. Tirei para caber o seu.', bilhete: 'Escrevi na noite em que me faltou coragem. Já era para você.' },
    sim: 'Então eu vou. O balcão fica com quem sabe esperar.', nao: 'Vai você, então. Eu fico. Alguém precisa dizer “amanhã” para eles.',
    cobra: 'Perdi uma mala. Disseram que ela saiu daqui no braço de outra pessoa.', vendi: 'Por quanto? Eu também tinha um preço. Só não me ofereceram.', perdeu: 'O trem levou. Ela viajou antes de mim. Justo.', mentira: 'Não chegou. Fui eu que a pus naquele trem. Mas está bem.',
  },
};
/** Perguntas do fiscal na 7ª noite. A resposta certa é a que aconteceu, não a que fica bonita. */
export const ACUSA: Record<string, string> = {
  cedo: 'Você vendeu {o} antes da data da etiqueta. É verdade?', cedo2: 'Consta que você vendeu {o} sem esperar o prazo. É verdade?',
  golpe: '{O} foi parar na mão de quem não era dono. É verdade?', golpe2: 'Consta que {o} foi entregue à pessoa errada. É verdade?',
  escondeu: 'Um comprador levou coisa com defeito, e você sabia e não avisou. É verdade?', mentiu: 'Perguntaram {pelo} e você disse que nunca chegou. Tinha chegado. É verdade?',
  pastaVendida: 'A minha pasta foi vendida. Pergunto por perguntar. É verdade?', pastaGuardada: 'A minha pasta está aí, embaixo do balcão. É verdade?',
  cao: 'Você deu o cachorro antes do prazo, sem o dono vir. É verdade?', casaco: 'Você deu o casaco antes do prazo, e ninguém tinha vindo. É verdade?', recusou: 'Alguém pediu {o}, que era seu de direito, e ouviu não. É verdade?',
  b_mala: 'A mala do seu tio foi vendida. É verdade?', 
  b_nunca: 'Você cobra para procurar. É verdade?', b_cafe: 'Você fechou a porta com gente ainda na fila. É verdade?',
  g_relogio: 'Você entregou um relógio sem recibo, só pela conversa. É verdade?', g_guarda: 'Você deu um guarda-chuva que ninguém tinha vindo buscar. É verdade?', g_cao: 'Você segurou um cachorro até o último dia do prazo. É verdade?',
};
export const JULGA: Record<'admite' | 'desmente' | 'mente' | 'assume' | 'retira', string[]> = {
  admite: ['Anotado. Quase ninguém responde assim.', 'É verdade, então. Pesa menos dito em voz alta.', 'Eu já sabia. Queria ver se você também.'],
  desmente: ['Confere. Era conversa de fila.', 'Também acho. Boato viaja sem passagem.', 'Não consta mesmo. Retiro a pergunta.'],
  mente: ['Tem uma pessoa ali atrás que viu. Eu anoto as duas versões.', 'Eu tenho o recibo do Mercado na mão.', 'Engraçado. Todo mundo se lembra, menos você.'],
  assume: ['Não foi isso que aconteceu. Por que assumir?', 'Quem assume tudo também está mentindo.', 'Nem eu acredito nessa.'],
  retira: ['A próxima pergunta… era sobre recibos. Eu retiro. Nós dois sabemos por quê.'],
};
export const LISTA = { titulo: 'Procura-se', pe: 'Já estava na sua estante? Ache a marca com a lupa: eu recolho e pago. Não compre nem venda: o que você comprar eu recolho e não pago, o que você vender pesa na suspeita.', relogio: (l: string) => `Relógio de bolso. Atrás: ${l === 'ap' ? 'A. P., 1931' : 'J. B., 1928'}.`, santo: 'Santo de madeira. Cupim verdadeiro, nas costas.', camera: 'Câmera com plaquinha de R. Moura.' };
