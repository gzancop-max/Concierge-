// Um objeto = forma na estante + vistas desenhadas + marcas que só a lupa revela.
export type Efeito = 'bom' | 'defeito' | 'neutro';
export interface Marca { ponto: string; rotulo: string; efeito: Efeito }
export interface Vista { img: string; marcas: Record<string, Marca> }
export interface TipoObjeto {
  nome: string; artigo: 'o' | 'a'; valor: number; forma: string[]; material: 'madeira' | 'metal' | 'pano' | 'barro' | 'papel' | 'couro';
  alca: [number, number]; // onde a etiqueta amarra (0..1 do desenho)
  vistas: (v: Variante) => { frente: Vista; verso?: Vista; aberto?: Vista };
  naoVende?: boolean; prova?: string; // prova: a marca que confere com a lista do fiscal
  chance?: number; // chance de nascer com defeito
  variantes?: string[];
}
export interface Variante { def: boolean; letra: string }
const V = (img: string, ponto?: string, rotulo = '', efeito: Efeito = 'neutro'): Vista => ({ img, marcas: ponto ? { [ponto]: { ponto, rotulo, efeito } } : {} });

export const OBJETOS: Record<string, TipoObjeto> = {
  guardachuva: { nome: 'guarda-chuva', artigo: 'o', valor: 35, forma: ['11', '10', '10'], material: 'pano', alca: [.42, .30], variantes: ['dm', 'b'],
    vistas: v => v.letra === 'dm' ? { frente: V('guardachuva_frente'), verso: V('guardachuva_verso', 'letras', 'Placa do cabo') } : { frente: V('guardachuva_frente'), verso: V('guardachuva_verso-b', 'racha', 'Curva do cabo', 'defeito') } },
  mala: { nome: 'mala', artigo: 'a', valor: 160, forma: ['111', '111'], material: 'couro', alca: [.62, .16],
    vistas: () => ({ frente: V('mala_frente', 'selos', 'Selos de viagem'), verso: V('mala_verso', 'sombra', 'Mancha clara'), aberto: V('mala_aberto', 'bilhete', 'Bilhete') }) },
  radio: { nome: 'rádio', artigo: 'o', valor: 60, forma: ['11', '11'], material: 'madeira', alca: [.74, .30], chance: .35,
    vistas: v => ({ frente: V('radio_frente', 'marca', 'Mostrador'), verso: v.def ? V('radio_verso-def', 'valvula', 'Soquete', 'defeito') : V('radio_verso', 'valvulas', 'Válvulas', 'bom') }) },
  relogio: { nome: 'relógio de bolso', artigo: 'o', prova: 'gravacao', valor: 80, forma: ['1'], material: 'metal', alca: [.5, .10], chance: .35, variantes: ['ap', 'jb'],
    vistas: v => ({ frente: v.def ? V('relogio_frente-def', 'mostrador', 'Letras do mostrador', 'defeito') : V('relogio_frente', 'mancha', 'Mancha do mostrador'), verso: V('relogio_verso-' + v.letra, 'gravacao', 'Gravação', 'bom') }) },
  camera: { nome: 'câmera', artigo: 'a', prova: 'placa', valor: 110, forma: ['11'], material: 'metal', alca: [.08, .40], chance: .4,
    vistas: v => ({ frente: v.def ? V('camera_frente-def', 'lente', 'Lente', 'defeito') : V('camera_frente', 'lente', 'Lente', 'bom'), verso: V('camera_verso', 'placa', 'Plaquinha') }) },
  livro: { nome: 'livro de receitas', artigo: 'o', valor: 45, forma: ['1', '1'], material: 'papel', alca: [.62, .10], chance: .35,
    vistas: v => ({ frente: V('livro_frente'), aberto: v.def ? V('livro_aberto-def', 'rosto', 'Folha de rosto', 'defeito') : V('livro_aberto', 'rosto', 'Folha de rosto', 'bom') }) },
  filtro: { nome: 'filtro de barro', artigo: 'o', valor: 55, forma: ['11', '11', '11'], material: 'barro', alca: [.62, .10], chance: .35,
    vistas: v => ({ frente: V('filtro_frente', 'selo', 'Selo', 'bom'), verso: v.def ? V('filtro_verso-def', 'trinca', 'Barro de trás', 'defeito') : V('filtro_verso') }) },
  bule: { nome: 'bule', artigo: 'o', valor: 40, forma: ['11', '11'], material: 'metal', alca: [.74, .30], chance: .4,
    vistas: v => ({ frente: V('bule_frente', 'esmalte', 'Flor de esmalte', 'bom'), verso: v.def ? V('bule_verso-def', 'lascas', 'Esmalte de trás', 'defeito') : V('bule_verso') }) },
  broche: { nome: 'broche de andorinha', artigo: 'o', valor: 150, forma: ['1'], material: 'metal', alca: [.80, .12], chance: .6,
    vistas: v => ({ frente: v.def ? V('broche_frente-def', 'pedra', 'Pedras da asa', 'defeito') : V('broche_frente', 'pedra', 'Pedras da asa', 'bom'), verso: V('broche_verso', 'dedicatoria', 'Atrás') }) },
  alianca: { nome: 'aliança', artigo: 'a', valor: 110, forma: ['1'], material: 'metal', alca: [.80, .22],
    vistas: v => ({ frente: V('alianca_frente'), aberto: v.def ? V('alianca_aberto-def', 'gravacao', 'Gravação', 'defeito') : V('alianca_aberto', 'gravacao', 'Gravação', 'bom') }) },
  santo: { nome: 'santo de madeira', artigo: 'o', prova: 'costas', valor: 90, forma: ['1', '1'], material: 'madeira', alca: [.62, .42], chance: .35,
    vistas: v => v.def ? { frente: V('santo_frente-def', 'furos', 'Furos do manto', 'defeito'), verso: V('santo_verso-def') } : { frente: V('santo_frente'), verso: V('santo_verso', 'costas', 'Furos das costas', 'bom') } },
  acordeao: { nome: 'acordeão', artigo: 'o', valor: 110, forma: ['11', '11'], material: 'madeira', alca: [.90, .10], chance: .4,
    vistas: v => ({ frente: V('acordeao_frente', 'nome', 'Nome em pedrinhas'), verso: v.def ? V('acordeao_verso-def', 'fita', 'Fole', 'defeito') : V('acordeao_verso', 'fole', 'Fole', 'bom') }) },
  // ---- noites 4 a 7
  violino: { nome: 'violino', artigo: 'o', valor: 130, forma: ['1', '1', '1'], material: 'madeira', alca: [.51, .20],
    vistas: () => ({ frente: V('violino_frente', 'rotulo', 'Rótulo de dentro'), verso: V('violino_verso', 'racha', 'Rachadura', 'defeito') }) },
  boneca: { nome: 'boneca de pano', artigo: 'a', valor: 35, forma: ['1', '1'], material: 'pano', alca: [.78, .50],
    vistas: () => ({ frente: V('boneca_frente', 'olho', 'Olhos'), verso: V('boneca_verso', 'nome', 'Costura das costas') }) },
  casaco: { nome: 'casaco', artigo: 'o', valor: 50, forma: ['11', '11'], material: 'pano', alca: [.50, .21],
    vistas: () => ({ frente: V('casaco_frente', 'botao', 'Botões'), aberto: V('casaco_aberto', 'bolso', 'Bolso de dentro') }) },
  colar: { nome: 'colar de pérolas', artigo: 'o', valor: 140, forma: ['1'], material: 'metal', alca: [.90, .40], chance: .5,
    vistas: v => ({ frente: V('colar_frente', 'fecho', 'Fecho'), verso: v.def ? V('colar_verso-def', 'furo', 'Furo da conta', 'defeito') : V('colar_verso', 'furo', 'Furo da conta', 'bom') }) },
  pasta: { nome: 'pasta do fiscal', artigo: 'a', valor: 60, forma: ['11', '11'], material: 'couro', alca: [.60, .14],
    vistas: () => ({ frente: V('pasta_frente', 'iniciais', 'Plaquinha'), aberto: V('pasta_aberto', 'recibo', 'Recibo') }) },
  oculos: { nome: 'par de óculos', artigo: 'o', valor: 30, forma: ['11'], material: 'metal', alca: [.95, .42],
    vistas: () => ({ frente: V('oculos_frente', 'lente', 'Lente', 'defeito'), verso: V('oculos_verso', 'haste', 'Haste') }) },
  cachorro: { nome: 'cachorro', artigo: 'o', valor: 0, naoVende: true, forma: ['11', '11'], material: 'pano', alca: [.90, .66],
    vistas: () => ({ frente: V('cachorro_frente', 'coleira', 'Coleira'), verso: V('cachorro_verso', 'orelha', 'Orelha') }) },
};
export const pelo = (t: string) => (OBJETOS[t].artigo === 'o' ? 'pelo ' : 'pela ') + OBJETOS[t].nome;
export const oObj = (t: string) => OBJETOS[t].artigo + ' ' + OBJETOS[t].nome;
export const OObj = (t: string) => OBJETOS[t].artigo.toUpperCase() + ' ' + OBJETOS[t].nome;
