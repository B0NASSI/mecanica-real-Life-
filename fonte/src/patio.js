import { raleia } from './raleia.js';
import * as THREE from 'three';
import { viva, faixa } from './empresa.js';
import { k_no, k_Hu, k_o6, sujaMaterial, k_bl, k_pa, k_mi, k_qo, k_Fa } from './chao.js';
import { k_ci, k_Sn, k_eA, k_J2, k__1, k_gi, k_M1, k_yv, k_on, k_KI, criaCarreta, k_x1, k_vl, k_gr, k_QI, k_fs, k_E1 } from './conjunto.js';
import { criaMalha, k_gl } from './gente.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CAR_INFO } from './cars.js';
import { VAGAS_A, PORTA_A } from './ala.js';

let MOTORISTAS = [
  'Seu Nestor',
  'Gringo',
  'Baiano',
  'Polaco',
  'Ti\xE3o',
  'Alem\xE3o',
  'Dona Marlene',
  'Ferrugem',
  'Goiano',
  'Carioca',
  'Seu Ol\xEDvio',
  'Mineiro',
  'Paran\xE1',
  'Zeca',
  'Dona Neusa',
  'Maranh\xE3o',
  'Chic\xE3o',
  'Seu Ary',
  'Paulista',
  'Nico',
  'Juvenal',
  'Seu H\xE9lio',
  'Catarina',
  'Ga\xFAcho',
];
let k_Wu = { e: 'lado esquerdo', d: 'lado direito' };
let OBRAS = [
  ['ar', 'Ar comprimido central', 3500, 'Chave pneum\xE1tica. Porca e parafuso saem quase duas vezes mais r\xE1pido.'],
  ['pecas', 'Sala de pe\xE7as', 6e3, 'Estoque pr\xF3prio. Toda pe\xE7a sai 15% mais barata.'],
  ['frio', 'Kit de refrigera\xE7\xE3o', 4e3, 'Man\xF4metro e g\xE1s. Atende o aparelho de frio das c\xE2maras frias.', 'patio'],
  ['cabine', 'Cabine de pintura', 9e3, 'Servi\xE7o de lataria e pintura paga 20% a mais.', 'patio'],
];
let k_c6 = (t, e = 1) => t.toFixed(e).replace('.', ',');
let PECAS_RODA = {
  pneu: {
    n: 'Pneus',
    d: 'O par desta ponta do eixo.',
    ex: 'Medir o sulco',
    dur: 0.7,
    ler: t => [
      ['Sulco', k_c6(t < 0.5 ? 1.4 + (t / 0.5) * 2.4 : 4.2 + (t - 0.5) * 20) + ' mm'],
      ['Trocar abaixo de', '4,0 mm'],
    ],
    pr: 760,
    fx: 'Trocar o par',
    pc: 'rod',
  },
  rol: {
    n: 'Rolamento do cubo',
    d: 'Faz a roda girar solta. Seco, esquenta at\xE9 pegar fogo.',
    ex: 'Girar a roda e escutar',
    exp: 'lev',
    dur: 1.1,
    ler: t => [['Som ao girar', t >= 0.5 ? 'Liso' : 'Ronca e trava']],
    pr: 180,
    fx: 'Trocar e engraxar',
    pc: 'tam',
  },
  lona: {
    n: 'Lonas de freio',
    d: 'Encostam no tambor e seguram a carreta.',
    ex: 'Medir a lona',
    exp: 'tam',
    dur: 0.7,
    ler: t => [
      ['Espessura', k_c6(t < 0.5 ? 3 + (t / 0.5) * 4.6 : 8.4 + (t - 0.5) * 20) + ' mm'],
      ['Trocar abaixo de', '8,0 mm'],
    ],
    pr: 140,
    fx: 'Rebitar lonas novas',
    pc: 'tam',
  },
  tamb: {
    n: 'Tambor',
    d: 'Onde a lona agarra. Passou da medida, trinca.',
    ex: 'Medir o tambor',
    exp: 'tam',
    dur: 0.7,
    ler: t => [
      ['Di\xE2metro interno', k_c6(419 + (1 - t) * 8) + ' mm'],
      ['M\xE1ximo', '423,0 mm'],
    ],
    pr: 290,
    fx: 'Trocar o tambor',
    pc: 'tam',
  },
  cui: {
    n: 'Cu\xEDca de freio',
    d: 'O ar entra nela e empurra a alavanca do freio.',
    ex: 'Pisar no freio e escutar',
    dur: 1,
    ler: t => [['Com o freio acionado', t >= 0.5 ? 'N\xE3o vaza' : 'Sopra pelo respiro']],
    pr: 110,
    fx: 'Trocar a cu\xEDca',
    pc: '',
  },
  cat: {
    n: 'Regulagem do freio',
    d: 'A catraca tira a folga entre a lona e o tambor.',
    ex: 'Medir o curso',
    dur: 0.7,
    ler: t => [
      ['Curso da haste', Math.round(t >= 0.5 ? 44 - (t - 0.5) * 20 : 84 - t * 70) + ' mm'],
      ['M\xE1ximo', '45 mm'],
    ],
    pr: 0,
    fx: 'Regular a catraca',
    pc: '',
    ap: 'Gire a catraca at\xE9 a faixa verde. Apertado demais, a roda arrasta.',
  },
  mola: {
    n: 'Feixe de molas',
    d: 'Nove l\xE2minas presas no eixo pelos grampos.',
    ex: 'Olhar l\xE2mina por l\xE2mina',
    dur: 0.9,
    ler: t => [['L\xE2minas', t >= 0.5 ? 'Inteiras' : 'Duas quebradas']],
    pr: 460,
    fx: 'Trocar o feixe',
    pc: 'rod',
    ap: 'Aperte os quatro grampos por igual, 700 N\xB7m.',
  },
  bal: {
    n: 'Balancim da suspens\xE3o',
    d: 'Divide o peso entre um eixo e o outro.',
    ex: 'For\xE7ar com a alavanca',
    dur: 0.9,
    ler: t => [['Folga na bucha', t >= 0.5 ? 'Firme' : '9 mm, bate']],
    pr: 150,
    fx: 'Trocar as buchas',
    pc: 'lev',
    ap: 'Aperte o pino do balancim at\xE9 a faixa verde.',
  },
};
let k_tA = ['tub', 'res', 'valv', 'gra', 'chi', 'long'];
let k_Df = ['card', 'dif', 'cxm', 'esc', 'mfl'];
let PECAS_CHASSI = {
  tub: {
    n: 'Tubula\xE7\xE3o de ar',
    d: 'Corre por baixo do chassi at\xE9 cada eixo.',
    ex: 'Passar sab\xE3o ao longo do chassi',
    dur: 1.2,
    ler: t => [['Vazamento', t >= 0.5 ? 'Nenhum' : 'Flex\xEDvel rachado no eixo 2']],
    pr: 120,
    fx: 'Trocar os flex\xEDveis',
  },
  res: {
    n: 'Reservat\xF3rio de ar',
    d: 'Guarda o ar do freio. Junta \xE1gua por dentro.',
    ex: 'Abrir o dreno',
    dur: 0.8,
    ler: t => [['Saiu pelo dreno', t >= 0.5 ? 'S\xF3 ar' : '\xC1gua com \xF3leo']],
    pr: 90,
    fx: 'Drenar e trocar o dreno',
  },
  valv: {
    n: 'V\xE1lvula rel\xE9',
    d: 'Manda o ar para as cu\xEDcas na hora da freada.',
    ex: 'Pisar no freio e escutar a v\xE1lvula',
    dur: 1,
    ler: t => [['Resposta', t >= 0.5 ? 'R\xE1pida' : 'Demora e sopra']],
    pr: 310,
    fx: 'Trocar a v\xE1lvula rel\xE9',
  },
  gra: {
    n: 'Grampos das molas',
    d: 'Prendem o feixe de molas no eixo.',
    ex: 'Bater a chave e sentir o aperto',
    dur: 1,
    ler: t => [['Grampos', t >= 0.5 ? 'Firmes' : 'Dois frouxos, feixe andando']],
    pr: 180,
    fx: 'Trocar os grampos',
    ap: 'Aperte em cruz at\xE9 a faixa verde.',
  },
  chi: {
    n: 'Chicote el\xE9trico',
    d: 'Leva a luz do cavalo at\xE9 a traseira.',
    ex: 'Seguir o fio at\xE9 a traseira',
    dur: 1.1,
    ler: t => [['Chicote', t >= 0.5 ? 'Inteiro' : 'Ro\xE7ando no chassi, fio aparente']],
    pr: 140,
    fx: 'Refazer o chicote e prender',
  },
  long: {
    n: 'Longarinas do chassi',
    d: 'As duas vigas que seguram tudo.',
    ex: 'Passar a lanterna e bater o martelo',
    dur: 1.4,
    ler: t => [['Longarina', t >= 0.5 ? 'Sem trinca' : 'Trinca no suporte da mola']],
    pr: 420,
    fx: 'Soldar e refor\xE7ar com chapa',
  },
  card: {
    n: 'Cardan e cruzetas',
    d: 'Leva a for\xE7a do c\xE2mbio ao diferencial.',
    ex: 'For\xE7ar o cardan com a m\xE3o',
    dur: 1,
    ler: t => [['Folga na cruzeta', t >= 0.5 ? 'Nenhuma' : 'Folga e estalo']],
    pr: 380,
    fx: 'Trocar as cruzetas',
    ap: 'Aperte as abra\xE7adeiras at\xE9 a faixa verde.',
  },
  dif: {
    n: 'Diferencial',
    d: 'Divide a for\xE7a entre as rodas.',
    ex: 'Olhar o n\xEDvel e o retentor',
    dur: 1,
    ler: t => [['Retentor do pinh\xE3o', t >= 0.5 ? 'Seco' : 'Vazando \xF3leo']],
    pr: 260,
    fx: 'Trocar o retentor e completar o \xF3leo',
  },
  cxm: {
    n: 'Caixa de c\xE2mbio por baixo',
    d: 'Buj\xE3o, retentor traseiro e suporte.',
    ex: 'Procurar \xF3leo escorrido',
    dur: 0.9,
    ler: t => [['Retentor traseiro', t >= 0.5 ? 'Seco' : 'Pingando']],
    pr: 220,
    fx: 'Trocar o retentor',
  },
  esc: {
    n: 'Escapamento',
    d: 'Cano, silencioso e suportes.',
    ex: 'Procurar furo e suporte solto',
    dur: 0.9,
    ler: t => [['Silencioso', t >= 0.5 ? 'Inteiro' : 'Furado e solto do suporte']],
    pr: 290,
    fx: 'Trocar o silencioso',
  },
  mfl: {
    n: 'Flex\xEDveis de freio do cavalo',
    d: 'Levam o ar at\xE9 as cu\xEDcas do cavalo.',
    ex: 'Dobrar o flex\xEDvel e olhar',
    dur: 0.9,
    ler: t => [['Flex\xEDvel', t >= 0.5 ? 'Macio' : 'Ressecado e rachado']],
    pr: 110,
    fx: 'Trocar os flex\xEDveis',
  },
  mang: {
    n: 'Mangueiras de ar',
    d: 'Vermelha \xE9 emerg\xEAncia, azul \xE9 servi\xE7o.',
    ex: 'Passar sab\xE3o e procurar bolha',
    dur: 1.1,
    ler: t => [['Bolha no engate', t >= 0.5 ? 'Nenhuma' : 'Borbulha na vermelha']],
    pr: 60,
    fx: 'Trocar as mangueiras',
  },
  pino: {
    n: 'Pino-rei',
    d: 'Prende a carreta na quinta-roda do cavalo.',
    ex: 'Medir com o gabarito',
    dur: 0.8,
    ler: t => [
      ['Di\xE2metro', k_c6(50.8 - (1 - t) * 3.6) + ' mm'],
      ['M\xEDnimo', '49,0 mm'],
    ],
    pr: 620,
    fx: 'Trocar o pino-rei',
    ap: 'Parafusos da mesa em cruz, at\xE9 a faixa verde.',
  },
  pe: {
    n: 'P\xE9 de apoio',
    d: 'Segura a frente quando o cavalo sai.',
    ex: 'Girar a manivela',
    dur: 0.9,
    ler: t => [['Manivela', t >= 0.5 ? 'Leve' : 'Travada, engrenagem gasta']],
    pr: 240,
    fx: 'Trocar a caixa da manivela',
  },
  luz: {
    n: 'Lanternas',
    d: 'Freio, seta e posi\xE7\xE3o.',
    ex: 'Acender as luzes',
    dur: 0.6,
    ler: t => [['Acendem', t >= 0.5 ? '6 de 6' : '3 de 6']],
    pr: 70,
    fx: 'Trocar l\xE2mpadas e chicote',
  },
};
let PECAS_TIPO = {
  racao: {
    ros: {
      n: 'Rosca do tubo',
      d: 'O helicoide que leva a ra\xE7\xE3o at\xE9 a ponta.',
      ex: 'Girar a rosca e medir a folga',
      dur: 1.2,
      ler: t => [['Helicoide', t >= 0.5 ? 'Inteiro' : 'Gasto, a ra\xE7\xE3o volta']],
      pr: 520,
      fx: 'Trocar o helicoide',
    },
    lcil: {
      n: 'Cilindro de eleva\xE7\xE3o',
      d: 'Levanta o tubo e segura no alto.',
      ex: 'Levantar o tubo e marcar a altura',
      dur: 1.1,
      ler: t => [['Segura no alto', t >= 0.5 ? 'Sim' : 'Arria sozinho, retentor vazando']],
      pr: 480,
      fx: 'Trocar o reparo do cilindro',
    },
    giro: {
      n: 'Coroa de giro',
      d: 'Vira o tubo para o lado do silo.',
      ex: 'Girar e sentir os dentes',
      dur: 1,
      ler: t => [['Giro', t >= 0.5 ? 'Macio' : 'Aos trancos, dente quebrado']],
      pr: 390,
      fx: 'Trocar a coroa e o pinh\xE3o',
    },
    hid: {
      n: 'Bomba e mangueiras hidr\xE1ulicas',
      d: 'Tomada de for\xE7a, bomba e comando.',
      ex: 'Ligar a bomba e procurar vazamento',
      dur: 1,
      ler: t => [['Press\xE3o', t >= 0.5 ? 'No verde' : 'Baixa, mangueira babando']],
      pr: 260,
      fx: 'Trocar mangueiras e reparar a bomba',
    },
    comp: {
      n: 'Comportas do fundo',
      d: 'Abrem a ra\xE7\xE3o de cada boca para a rosca.',
      ex: 'Abrir e fechar boca por boca',
      dur: 0.9,
      ler: t => [['Comportas', t >= 0.5 ? 'Fecham todas' : 'Uma n\xE3o fecha']],
      pr: 180,
      fx: 'Trocar a guia da comporta',
    },
  },
  porc: {
    rmp: {
      n: 'Rampa traseira',
      d: 'Desce para o animal embarcar e desembarcar.',
      ex: 'Baixar e subir a rampa',
      dur: 1,
      ler: t => [['Rampa', t >= 0.5 ? 'Desce e trava' : 'Emperrada, cabo desfiado']],
      pr: 240,
      fx: 'Trocar o cabo e as roldanas',
    },
    div: {
      n: 'Divis\xF3rias internas',
      d: 'Separam os lotes e seguram na freada.',
      ex: 'Balan\xE7ar cada divis\xF3ria',
      dur: 0.9,
      ler: t => [['Divis\xF3rias', t >= 0.5 ? 'Firmes' : 'Soltas, pino cortado']],
      pr: 160,
      fx: 'Trocar pinos e dobradi\xE7as',
    },
    neb: {
      n: 'Nebulizador de \xE1gua',
      d: 'Refresca os animais na viagem.',
      ex: 'Ligar a bomba e olhar os bicos',
      dur: 0.9,
      ler: t => [['Bicos', t >= 0.5 ? 'Todos saindo' : 'Entupidos, bomba fraca']],
      pr: 130,
      fx: 'Limpar os bicos e trocar a bomba',
    },
    pis: {
      n: 'Piso antiderrapante',
      d: 'Chapa xadrez dos dois andares.',
      ex: 'Passar a bota e olhar a chapa',
      dur: 0.9,
      ler: t => [['Piso', t >= 0.5 ? '\xC1spero' : 'Liso e com chapa solta']],
      pr: 300,
      fx: 'Trocar as chapas',
    },
  },
  fria: {
    frio: {
      n: 'Aparelho de frio',
      d: 'Motor, correia e g\xE1s no alto da frente.',
      ex: 'Ligar e ler a temperatura',
      dur: 1.3,
      ler: t => [
        ['L\xE1 dentro', t >= 0.5 ? '-18 \xB0C' : '-4 \xB0C'],
        ['Pedido da carga', '-18 \xB0C'],
      ],
      pr: 390,
      fx: 'Trocar a correia e completar o g\xE1s',
      k: 'frio',
    },
    borr: {
      n: 'Borracha das portas',
      d: 'N\xE3o deixa o calor entrar.',
      ex: 'Prender uma folha de papel',
      dur: 0.8,
      ler: t => [['A folha', t >= 0.5 ? 'Fica presa' : 'Sai sem for\xE7a']],
      pr: 160,
      fx: 'Trocar a borracha',
    },
  },
  gran: {
    enc: {
      n: 'Lona de cobertura',
      d: 'Protege o gr\xE3o da chuva.',
      ex: 'Procurar rasgo',
      dur: 0.8,
      ler: t => [['Lona', t >= 0.5 ? 'Inteira' : 'Rasgo de 40 cm']],
      pr: 330,
      fx: 'Trocar a lona',
    },
    tmp: {
      n: 'Tampas laterais',
      d: 'Seguram a carga e abrem na descarga.',
      ex: 'Conferir os fechos',
      dur: 0.8,
      ler: t => [['Fechos', t >= 0.5 ? 'Firmes' : 'Dois abertos, vaza gr\xE3o']],
      pr: 120,
      fx: 'Trocar os fechos',
    },
  },
  side: {
    cor: {
      n: 'Cortina',
      d: 'Abre de ponta a ponta para carregar de lado.',
      ex: 'Procurar rasgo',
      dur: 0.8,
      ler: t => [['Cortina', t >= 0.5 ? 'Inteira' : 'Rasgada no p\xE9']],
      pr: 360,
      fx: 'Trocar a cortina',
    },
    est: {
      n: 'Esticadores',
      d: 'As fitas que deixam a cortina firme.',
      ex: 'Puxar as fitas',
      dur: 0.8,
      ler: t => [['Fitas', t >= 0.5 ? 'Firmes' : 'Catracas espanadas']],
      pr: 90,
      fx: 'Trocar os esticadores',
    },
  },
  tanq: {
    val: {
      n: 'V\xE1lvula de descarga',
      d: 'Embaixo do tanque, por onde sai a carga.',
      ex: 'Olhar embaixo',
      dur: 0.8,
      ler: t => [['V\xE1lvula', t >= 0.5 ? 'Seca' : 'Pingando']],
      pr: 290,
      fx: 'Trocar a sede da v\xE1lvula',
    },
    ved: {
      n: 'Veda\xE7\xE3o das bocas',
      d: 'Borracha das tampas de cima.',
      ex: 'Subir e conferir',
      dur: 0.9,
      ler: t => [['Borracha', t >= 0.5 ? 'Macia' : 'Ressecada, entra ar']],
      pr: 95,
      fx: 'Trocar as veda\xE7\xF5es',
    },
  },
  basc: {
    cil: {
      n: 'Cilindro hidr\xE1ulico',
      d: 'Levanta a ca\xE7amba.',
      ex: 'Levantar e segurar um minuto',
      dur: 1.3,
      ler: t => [['Ca\xE7amba', t >= 0.5 ? 'Parada no alto' : 'Desce sozinha']],
      pr: 540,
      fx: 'Trocar o reparo do cilindro',
    },
    tra: {
      n: 'Trava da tampa',
      d: 'S\xF3 pode abrir quando a ca\xE7amba sobe.',
      ex: 'For\xE7ar a tampa',
      dur: 0.8,
      ler: t => [['Trava', t >= 0.5 ? 'Firme' : 'Abre no tranco']],
      pr: 140,
      fx: 'Trocar a trava',
    },
  },
};
let QUEIXAS = [
  ['tub', 1, ['O ar n\xE3o segura parado. De manh\xE3 o man\xF4metro est\xE1 no zero.']],
  ['res', 1, ['Sai \xE1gua no freio quando dreno, e no frio congela.']],
  ['esc', 1, ['O ronco aumentou e entra fuma\xE7a na cabine.']],
  ['gra', 2, ['Escuto um estalo de ferro embaixo quando fa\xE7o curva carregado.']],
  ['valv', 2, ['Piso no freio e a carreta demora para responder.']],
  ['chi', 2, ['As luzes piscam sozinhas quando passo em buraco.']],
  ['card', 2, ['Vibra o assoalho inteiro acima de 60.', 'D\xE1 um estalo embaixo quando arranco.']],
  ['dif', 2, ['T\xE1 pingando \xF3leo no ch\xE3o da garagem, l\xE1 atr\xE1s.']],
  ['cxm', 2, ['Mancha de \xF3leo embaixo do c\xE2mbio toda manh\xE3.']],
  ['mfl', 2, ['O freio do cavalo est\xE1 mole e baixa o ar.']],
  ['long', 3, ['Ela anda de lado na estrada, parece caranguejo.']],
  ['ros', 1, ['A ra\xE7\xE3o n\xE3o sobe no tubo, fica moendo no fundo.'], 'racao'],
  ['lcil', 1, ['Levanto o tubo e ele vai arriando sozinho em cima do silo.'], 'racao'],
  ['giro', 2, ['O tubo gira aos trancos e n\xE3o para onde eu quero.'], 'racao'],
  ['hid', 2, ['O comando ficou lento e est\xE1 babando \xF3leo.'], 'racao'],
  ['comp', 2, ['Uma boca n\xE3o fecha e mistura a ra\xE7\xE3o de dois avi\xE1rios.'], 'racao'],
  ['rmp', 1, ['A rampa de tr\xE1s n\xE3o desce, descarrego no bra\xE7o.'], 'porc'],
  ['div', 1, ['As divis\xF3rias soltaram e os porcos se amontoam na freada.'], 'porc'],
  ['neb', 2, ['O nebulizador n\xE3o joga \xE1gua e o bicho chega passando mal.'], 'porc'],
  ['pis', 2, ['O piso ficou liso, o porco escorrega e se machuca.'], 'porc'],
  ['mola', 1, ['Ca\xED num buraco na 116 e ela ficou torta de um lado.', 'Um lado t\xE1 mais baixo que o outro, mesmo vazia.']],
  ['cui', 1, ['O ar baixa sozinho toda vez que piso no freio.', 'Escuto um sopro l\xE1 atr\xE1s quando freio.']],
  ['lona', 1, ['Na descida da serra ela n\xE3o segurou como antes.', 'Demora para parar carregada.']],
  ['luz', 1, ['O guarda me parou por causa das lanternas.']],
  ['mang', 1, ['Engato o ar e escuto soprar atr\xE1s da cabine.']],
  ['pneu', 2, ['T\xE1 comendo pneu de um eixo s\xF3. Troquei e comeu de novo.']],
  ['rol', 2, ['Saiu fuma\xE7a de uma roda na viagem.', 'Tem uma roda que chega fervendo.']],
  ['bal', 2, ['Bate ferro com ferro embaixo em toda lombada.']],
  ['cat', 2, ['Na freada um lado segura e o outro n\xE3o.']],
  ['pe', 2, ['Fui desengatar e a manivela n\xE3o girou.']],
  ['pino', 3, ['D\xE1 um tranco no engate cada vez que arranco.']],
  ['tamb', 3, ['Quando freio, a carreta inteira treme.']],
  ['frio', 1, ['Sa\xED com 18 abaixo de zero e cheguei com 4. Quase perdi a carga.'], 'fria'],
  ['borr', 1, ['A porta t\xE1 suando e pinga \xE1gua na carga.'], 'fria'],
  ['enc', 1, ['Choveu e molhou a soja.'], 'gran'],
  ['tmp', 1, ['Vai deixando gr\xE3o pela estrada.'], 'gran'],
  ['cor', 1, ['A cortina rasgou e vai batendo na estrada.'], 'side'],
  ['est', 1, ['A cortina n\xE3o estica mais, a carga t\xE1 balan\xE7ando.'], 'side'],
  ['val', 1, ['Pinga embaixo o dia inteiro.'], 'tanq'],
  ['ved', 1, ['O leite chega azedo. Diz que t\xE1 entrando ar.'], 'tanq'],
  ['cil', 1, ['Ela sobe e vai descendo sozinha.'], 'basc'],
  ['tra', 1, ['A tampa de tr\xE1s abriu no meio do caminho.'], 'basc'],
];
let k__l = { x0: -6.4, x1: 3, z: 0 };
let k_nA = ['p93t', 'fnm180', 'm1113b', 'p93t', 'fnm'];
let k_Bf = {
  p93t: [3.36, -6.05, -6.05, 1],
  fnm: [4.1, -4.5, -4.45, 1.35],
  fnm180: [4.4, -5.9, -5.9, 2.03],
  m1113b: [3.55, -5.8, -5.8, 0.38],
};
let k_SI = { p93t: [2, -3.42], fnm: [2.75, -1.65], fnm180: [2.9, -3.84], m1113b: [2.22, -3.38] };
let k_xl = t => 4.4 - k_Bf[t.mod][0];
let k_y1 = 10;
let k_JI = { x: 0, z: 0 };
let k_Sv = { cjr: 'racao', cjb: 'cjb', cjs: 'cjs', cjp: 'porc', cjf: 'fria' };
let k_eL = { esc: -0.16, cxm: 0.1, flx: 0.3, amo: -0.3, prt: 0.27, tqc: -0.33, card: -0.06, dif: -0.3, mfl: 0.28 };
Object.assign(k_no, {
  cjp: { n: 'Porcadeiro' },
  cjf: { n: 'Ba\xFA frigor\xEDfico' },
  cjr: { n: 'Graneleiro de ra\xE7\xE3o' },
  cjb: { n: 'Ba\xFA' },
  cjs: { n: 'Carga seca' },
  bx: { n: 'Por baixo' },
});
PECAS_TIPO.cjr = PECAS_TIPO.racao;
PECAS_TIPO.cjp = PECAS_TIPO.porc;
PECAS_TIPO.cjf = PECAS_TIPO.fria;
PECAS_TIPO.bx = {};
PECAS_TIPO.cjb = {
  bpt: {
    n: 'Portas e trincos do ba\xFA',
    d: 'Duas folhas atr\xE1s, com var\xE3o e trinco.',
    ex: 'Abrir, fechar e puxar o var\xE3o',
    dur: 1,
    ler: t => [['Fechamento', t >= 0.5 ? 'Justo' : 'Folga, var\xE3o torto']],
    pr: 210,
    fx: 'Trocar o var\xE3o e os trincos',
  },
  bas: {
    n: 'Assoalho do ba\xFA',
    d: 'Chapa e travessas que seguram a carga.',
    ex: 'Bater no assoalho e procurar furo',
    dur: 1,
    ler: t => [['Assoalho', t >= 0.5 ? 'Firme' : 'Podre perto da porta']],
    pr: 340,
    fx: 'Trocar a chapa do assoalho',
  },
  bfx: {
    n: 'Fixa\xE7\xE3o do ba\xFA no chassi',
    d: 'Grampos em U e cal\xE7os de madeira.',
    ex: 'Bater a chave nos grampos',
    dur: 0.9,
    ler: t => [['Grampos', t >= 0.5 ? 'Apertados' : 'Ba\xFA andando no chassi']],
    pr: 160,
    fx: 'Trocar os grampos e os cal\xE7os',
  },
};
PECAS_TIPO.cjs = {
  stp: {
    n: 'Tampas e fueiros',
    d: 'Tampas de madeira, dobradi\xE7as e fueiros.',
    ex: 'Abrir e fechar cada tampa',
    dur: 1,
    ler: t => [['Tampas', t >= 0.5 ? 'Travam' : 'Dobradi\xE7a quebrada']],
    pr: 190,
    fx: 'Trocar dobradi\xE7as e travas',
  },
  sas: {
    n: 'Assoalho de madeira',
    d: 'T\xE1buas em cima das travessas.',
    ex: 'Bater nas t\xE1buas e procurar podre',
    dur: 1,
    ler: t => [['T\xE1buas', t >= 0.5 ? 'Firmes' : 'Duas podres']],
    pr: 280,
    fx: 'Trocar as t\xE1buas',
  },
  sfx: {
    n: 'Fixa\xE7\xE3o da carroceria',
    d: 'Grampos em U e cal\xE7os de madeira.',
    ex: 'Bater a chave nos grampos',
    dur: 0.9,
    ler: t => [['Grampos', t >= 0.5 ? 'Apertados' : 'Carroceria andando no chassi']],
    pr: 160,
    fx: 'Trocar os grampos e os cal\xE7os',
  },
};
Object.assign(PECAS_CHASSI, {
  flx: {
    n: 'Flex\xEDveis de freio',
    d: 'Mangueiras de borracha que levam o fluido at\xE9 as rodas.',
    ex: 'Dobrar o flex\xEDvel e procurar rachadura',
    dur: 0.9,
    ler: t => [['Borracha', t >= 0.5 ? 'Inteira' : 'Rachada, suando fluido']],
    pr: 70,
    fx: 'Trocar os flex\xEDveis',
  },
  amo: {
    n: 'Amortecedores e buchas',
    d: 'Seguram a carroceria e tiram a batida.',
    ex: 'Procurar \xF3leo no amortecedor e folga na bucha',
    dur: 1,
    ler: t => [
      ['Amortecedor', t >= 0.5 ? 'Seco' : 'Vazando \xF3leo'],
      ['Buchas', t >= 0.5 ? 'Firmes' : 'Esfareladas'],
    ],
    pr: 240,
    fx: 'Trocar amortecedores e buchas',
  },
  prt: {
    n: 'C\xE1rter e buj\xE3o',
    d: 'O fundo do motor, visto de baixo.',
    ex: 'Passar a m\xE3o e procurar \xF3leo',
    dur: 0.8,
    ler: t => [['C\xE1rter', t >= 0.5 ? 'Seco' : 'Pingando pela junta']],
    pr: 60,
    fx: 'Trocar a junta e o buj\xE3o',
  },
  tqc: {
    n: 'Tanque e mangueiras de combust\xEDvel',
    d: 'Cintas do tanque e mangueiras at\xE9 o motor.',
    ex: 'Seguir a mangueira com a lanterna',
    dur: 0.9,
    ler: t => [['Mangueiras', t >= 0.5 ? 'Secas' : 'Ressecadas, cheiro de combust\xEDvel']],
    pr: 85,
    fx: 'Trocar as mangueiras e as cintas',
  },
});
QUEIXAS.push(
  ['bpt', 1, ['A porta de tr\xE1s abre sozinha na estrada.'], 'cjb'],
  ['bas', 1, ['Caiu caixa pelo assoalho, tem um buraco l\xE1 atr\xE1s.'], 'cjb'],
  ['bfx', 2, ['O ba\xFA estala e anda em cima do chassi.'], 'cjb'],
  ['stp', 1, ['A tampa do lado n\xE3o trava e vai batendo.'], 'cjs'],
  ['sas', 1, ['Afundou uma t\xE1bua com a carga em cima.'], 'cjs'],
  ['sfx', 2, ['A carroceria estala e anda em cima do chassi.'], 'cjs'],
);
function criaPatio(t) {
  let { cena: e, tex: n, $: a, folha: i, topo: r, ev: o, diz: s, din: c, ef: l } = t,
    d = {},
    u = () => t.S && t.S.pat,
    f = L => !!(u() && u().ar[L]),
    m = null,
    h = null,
    p = {},
    A = [],
    g = '',
    b = Array(10).fill(null),
    _ = [],
    x = [],
    M = '',
    y = null,
    v = 0,
    T = 0,
    S = '',
    E = null,
    R = [],
    j = '',
    C = [
      [-3.6, -39.6],
      [7.4, -39.6],
      [-3.6, -36.5],
      [7.4, -36.5],
    ],
    N = L => {
      let se = k_Hu[L.fr] || k_Hu.rodo;
      return se.cima
        ? `${se.s[0] + se.s.slice(1).toLowerCase().replace(/ c/, ' C')} ${se.n[0] + se.n.slice(1).toLowerCase()}`
        : `${se.n[0] + se.n.slice(1).toLowerCase()} ${se.s[0] + se.s.slice(1).toLowerCase()}`;
    },
    O = () => (f('pecas') ? 0.85 : 1),
    ne = L => Math.round((L * O()) / 5) * 5;
  function Q(L) {
    let se = u(),
      ee = ['porc', 'gran', 'fria', 'porc', 'side', 'tanq', 'basc', 'racao'],
      ke = [...se.fila, ...se.vg].filter(Boolean),
      ae = L || k_ci(ee.filter(yt => !ke.some(Mt => Mt.tipo == yt))) || k_ci(ee),
      je = k_ci(['jacare', 's113', 'fnm210', 'm1113', 'm1113']),
      we = () => 0.6 + k_Sn() * 0.38,
      De = 'rodo',
      $e = {
        id: t.S.uid++,
        tipo: ae,
        mod: je,
        fr: De,
        liv: je == 's113' ? 1 : 0,
        comb: 0.3 + k_Sn() * 0.5,
        cor: je == 'm1113' ? '#6fa9c4' : k_Hu[De].cab,
        cli: k_ci(MOTORISTAS.filter(yt => !ke.some(Mt => Mt.cli == yt))) || k_ci(MOTORISTAS),
        e: {},
        g: { mang: we(), pino: we(), pe: we(), luz: we() },
        al: [0, 1, 2].map(() => Math.round((k_Sn() - 0.5) * 4)),
        vi: {},
        st: {},
        gasto: 0,
        culpa: [],
        ext: [],
        cav: je != 'm1113' && k_Sn() < 0.6 ? 1 : 0,
      };
    for (let yt = 0; yt < 3; yt++)
      for (let Mt of ['e', 'd']) {
        let xt = ($e.e[yt + Mt] = { pneu: we(), rol: we(), lona: we(), tamb: we(), cui: we(), cat: we(), mola: we() });
        (yt < 2 && (xt.bal = we()), ($e.st[yt + Mt] = { l: 0, ro: 0, ta: 0 }));
      }
    for (let yt in PECAS_TIPO[ae]) $e.g[yt] = we();
    for (let yt of [...k_tA, ...k_Df]) $e.g[yt] = we();
    let Xe = 1 + se.n / 2,
      Je = QUEIXAS.filter(yt => yt[1] <= Xe && (!yt[3] || yt[3] == ae) && (yt[0] != 'frio' || f('frio'))),
      lt = se.n < 1 ? 1 : se.n < 4 ? 1 + (k_Sn() < 0.6) : 2 + (k_Sn() < 0.4),
      vt = [];
    for (; vt.length < lt;) {
      let yt = Je.filter(xt => xt[3] && !vt.includes(xt)),
        Mt = yt.length && !vt.length && k_Sn() < 0.45 ? k_ci(yt) : k_ci(Je);
      vt.includes(Mt) || vt.push(Mt);
    }
    let ct = 0;
    for (let yt of vt) {
      let Mt = yt[0];
      if (PECAS_RODA[Mt]) {
        let xt = (k_Sn() * (Mt == 'bal' ? 2 : 3)) | 0,
          gn = k_ci(['e', 'd']),
          ln = Mt == 'lona' ? [xt + 'e', xt + 'd'] : [xt + gn];
        for (let pn of ln) (($e.e[pn][Mt] = 0.05 + k_Sn() * 0.2), $e.culpa.push(pn + '.' + Mt), (ct += PECAS_RODA[Mt].pr || 60));
        Mt == 'pneu' && (($e.al[xt] = k_ci([-1, 1]) * ((9 + k_Sn() * 9) | 0)), $e.culpa.push('al' + xt), (ct += 60));
      } else (($e.g[Mt] = 0.05 + k_Sn() * 0.2), $e.culpa.push('g.' + Mt), (ct += (PECAS_CHASSI[Mt] || PECAS_TIPO[ae][Mt]).pr));
    }
    for (let yt = 0, Mt = 1 + ((k_Sn() * 2) | 0); yt < Mt; yt++) {
      let xt = ((k_Sn() * 3) | 0) + k_ci(['e', 'd']),
        gn = k_ci(['pneu', 'lona', 'cui', 'cat', 'rol']);
      $e.e[xt][gn] >= 0.5 && (($e.e[xt][gn] = 0.12 + k_Sn() * 0.25), $e.ext.push(xt + '.' + gn));
    }
    return (
      ($e.fala = vt.map(yt => k_ci(yt[2])).join(' ')),
      ($e.pay = Math.round((520 + lt * 260 + ct * 1.7) / 10) * 10),
      ($e.sinal = Math.round(($e.pay * 0.35) / 10) * 10),
      $e
    );
  }
  let X = L => ({ p93t: 'Scania P93', fnm180: 'FNM 180', m1113b: 'Mercedes 1113', fnm: 'FNM D-11000' })[L] || ut(L),
    re = L => (L.cj ? X(L.mod) : N(L)) + ', ' + k_no[L.tipo].n.toLowerCase();
  function Ae(L, se) {
    let ee = u(),
      ke = [...ee.fila, ...ee.vg].filter(Boolean),
      ae = L || k_ci(k_nA.filter(ct => !ke.some(yt => yt.cj && yt.mod == ct))) || k_ci(k_nA),
      je = se || (ae == 'p93t' ? k_ci(['cjr', 'cjp', 'cjp', 'cjr', 'cjf']) : ae == 'fnm' ? 'cjs' : k_Sn() < 0.8 ? 'cjr' : 'cjb'),
      we = () => 0.6 + k_Sn() * 0.38,
      De = {
        id: t.S.uid++,
        cj: 1,
        tipo: je,
        mod: ae,
        fr: 'rodo',
        liv: 0,
        comb: 0.5,
        cor:
          ae == 'p93t'
            ? k_ci(['#ecebe4', '#ecebe4', '#d9d4c4', '#2c5a86', '#b8482e'])
            : k_ci(['#2f6b3f', '#c9a227', '#b8482e', '#2c5a86', '#e9e6dc', '#7d2a2a', '#3f8f86']),
        cli: k_ci(MOTORISTAS.filter(ct => !ke.some(yt => yt.cli == ct))) || k_ci(MOTORISTAS),
        e: {},
        g: { luz: we() },
        al: [0, 0, 0],
        vi: {},
        st: {},
        gasto: 0,
        culpa: [],
        ext: [],
        cav: 0,
      };
    for (let ct in PECAS_TIPO[je]) De.g[ct] = we();
    for (let ct of [...k_tA, ...k_Df]) ct != 'mfl' && (De.g[ct] = we());
    let $e = 2 + ee.n / 2,
      Xe = QUEIXAS.filter(ct => De.g[ct[0]] != null && ct[1] <= $e && (!ct[3] || ct[3] == k_Sv[je]) && (ct[0] != 'frio' || f('frio'))),
      Je = Math.min(Xe.length, ee.n < 1 ? 1 : ee.n < 4 ? 1 + (k_Sn() < 0.6) : 2 + (k_Sn() < 0.4)),
      lt = [];
    for (; lt.length < Je;) {
      let ct = Xe.filter(Mt => Mt[3] && !lt.includes(Mt)),
        yt = ct.length && !lt.length && k_Sn() < 0.6 ? k_ci(ct) : k_ci(Xe);
      lt.includes(yt) || lt.push(yt);
    }
    let vt = 0;
    for (let ct of lt) {
      let yt = ct[0];
      ((De.g[yt] = 0.05 + k_Sn() * 0.2), De.culpa.push('g.' + yt), (vt += (PECAS_CHASSI[yt] || PECAS_TIPO[je][yt]).pr));
    }
    {
      let ct = Object.keys(De.g).filter(yt => De.g[yt] >= 0.5 && yt != 'luz');
      for (let yt = 0, Mt = 1 + ((k_Sn() * 2) | 0); yt < Mt && ct.length; yt++) {
        let xt = ct.splice((k_Sn() * ct.length) | 0, 1)[0];
        ((De.g[xt] = 0.12 + k_Sn() * 0.25), De.ext.push('g.' + xt));
      }
    }
    return (
      (De.fala = lt.map(ct => k_ci(ct[2])).join(' ')),
      (De.pay = Math.round((480 + lt.length * 260 + vt * 1.7) / 10) * 10),
      (De.sinal = Math.round((De.pay * 0.35) / 10) * 10),
      De
    );
  }
  function Me(L) {
    let se = new THREE.Group(),
      ee = L.mod == 'p93t' ? k_eA(L.cor, k_Sv[L.tipo], n) : k_J2(L.mod, L.cor);
    return (
      L.tipo == 'cjr' && k__1(ee, n),
      (ee.position.x = k_xl(L)),
      ee.traverse(ke => {
        ke.isMesh && (ke.castShadow = !0);
      }),
      se.add(ee),
      (se.userData = {
        cj: 1,
        tr: ee,
        lg: L.tipo == 'cjr' ? ee.userData.lg : null,
        luz: [],
        est: {},
        pe: { position: { y: 0 } },
        mang: { visible: !1 },
        canto() {},
        vidro() {},
        passo() {},
        fora() {
          ee.traverse(ke => {
            ke.isMesh && ke.geometry.dispose();
          });
        },
      }),
      se
    );
  }
  let oe = (L, se) => {
    let ee = L.mod == 'p93t' ? k_eA(L.corNova || L.cor, k_Sv[L.cjt], n, se) : k_J2(L.mod, L.cor, se);
    return (L.cjt == 'cjr' && k__1(ee, n), ee);
  };
  function ve(L, se) {
    let ee = u();
    (t.modo('lista'), r('Escolha a vaga', `${re(L)}, de ${L.cli}`, t.casa));
    let ke = {};
    (i(
      '<div class="g2" style="gap:6px">' +
        k_gi
          .map((ae, je) => {
            let we = ee.vg[je];
            return (
              we || (ke['vg' + je] = () => se(je)),
              `<button id="vg${je}" class="${we ? 'l' : 'p'}" ${we ? 'disabled' : ''} style="text-align:left;line-height:1.2;padding:8px 10px${we ? ';opacity:.55' : ''}"><b>Vaga ${je + 1}</b><br><small>${we ? (we.meu ? 'Seu' : we.cli) + ' \xB7 ' + k_no[we.tipo].n.toLowerCase() : je < 5 ? 'Livre \xB7 fila da frente' : 'Livre \xB7 fila do fundo'}</small></button>`
            );
          })
          .join('') +
        '</div>',
    ),
      o(ke));
  }
  let G = () => {
      let L = u();
      return (
        `<h2 style="margin-top:14px">Para o galp\xE3o: conjuntos e carretas</h2><div class="ln"><span>Vagas livres</span><b>${L.vg.filter(ee => !ee).length} de ${k_M1}</b></div>` +
        L.fila
          .map(
            ee =>
              `<button class="it" id="q${ee.id}"><div><b>${ee.cj ? X(ee.mod) + ' ' + k_no[ee.tipo].n.toLowerCase() : k_no[ee.tipo].n}</b><small>${ee.cj ? 'Conjunto' : ee.cav ? 'Cavalo e carreta' : 'Carreta'} \xB7 ${ee.cli}: \u201C${ee.fala}\u201D</small></div><span>${c(ee.pay)}</span></button>`,
          )
          .join('')
      );
    },
    $ = () => {
      let L = u(),
        se = {};
      return (L.fila.forEach((ee, ke) => (se['q' + ee.id] = () => tt(ke))), se);
    };
  function me() {
    let L = u();
    if (!(!L || !L.ar.patio)) {
      if (!L.ini && ((L.ini = 1), !L.vg[0] && !L.n)) {
        let se = Q('porc');
        ((L.vg[0] = se), (t.S.m += se.sinal));
      }
      for (
        L.ini2 ||
          ((L.ini2 = 1),
          [
            [1, 'porc'],
            [5, 'racao'],
            [7, 'porc'],
          ].forEach(([se, ee], ke) => {
            let ae = L.mec[ke];
            if (L.vg[se] || !ae) return;
            let je = Q(ee);
            ((je.cav = 0), (je.mec = ae.id), (je.dur = yn(je, ae)), (je.pg = 0.15 + ke * 0.22), (je.feito = 0), (L.vg[se] = je));
          })),
          L.ini3 || ((L.ini3 = 1), [...L.vg, ...L.fila].some(se => se && /racao|porc/.test(se.tipo)) || (L.fila = [Q('racao'), Q('porc')]));
        L.fila.length < 5;
      )
        L.fila.push(L.fila.filter(se => se.cj).length < 2 ? Ae() : Q());
      if (!L.fila.some(se => se.tipo == 'porc')) {
        let se = L.fila.findIndex(ee => !ee.cj);
        L.fila[se < 0 ? 4 : se] = Q('porc');
      }
      if (!L.fila.some(se => se.tipo == 'cjr')) {
        let se = L.fila.findIndex(ee => ee.cj);
        L.fila[se < 0 ? 0 : se] = Ae(k_ci(['fnm180', 'm1113b', 'p93t']), 'cjr');
      }
      if (!L.fila.some(se => se.mod == 'p93t')) {
        let se = L.fila.findIndex(ee => ee.cj && ee.tipo != 'cjr');
        se >= 0 && (L.fila[se] = Ae('p93t', 'cjp'));
      }
      _t();
    }
  }
  let Z = (L, se) =>
      se.startsWith('al') ? (Math.abs(L.al[se[2]]) <= 3 ? 1 : 0) : se[0] == 'g' ? L.g[se.slice(2)] : L.e[se.slice(0, 2)][se.slice(3)],
    F = (L, se) => {
      if (se.startsWith('al')) return `Alinhamento do eixo ${+se[2] + 1}`;
      if (se[0] == 'g') {
        let ee = se.slice(2);
        return (PECAS_CHASSI[ee] || PECAS_TIPO[L.tipo][ee]).n;
      }
      return `${PECAS_RODA[se.slice(3)].n}, eixo ${+se[0] + 1} ${se[1] == 'e' ? 'esquerdo' : 'direito'}`;
    },
    P = L => Object.keys(L.st).find(se => L.st[se].l || L.st[se].ro || L.st[se].ta);
  function I() {
    if (m) return;
    ((m = new THREE.Group()), e.add(m));
    let L = {},
      se = n(1024, 1024, (Xe, Je, lt) => {
        ((Xe.fillStyle = '#8b897f'), Xe.fillRect(0, 0, Je, lt));
        for (let vt = 0; vt < 12e3; vt++)
          ((Xe.fillStyle = `rgba(${k_Sn() < 0.5 ? '40,38,32' : '214,210,196'},${k_Sn() * 0.1})`),
            Xe.fillRect(k_Sn() * Je, k_Sn() * lt, 1 + k_Sn() * 4, 1 + k_Sn() * 4));
        for (let vt = 0; vt < 20; vt++) {
          let ct = k_Sn() * Je,
            yt = k_Sn() * lt,
            Mt = 20 + k_Sn() * 80,
            xt = Xe.createRadialGradient(ct, yt, 2, ct, yt, Mt);
          (xt.addColorStop(0, 'rgba(30,24,18,.28)'),
            xt.addColorStop(1, 'rgba(30,24,18,0)'),
            (Xe.fillStyle = xt),
            Xe.fillRect(0, 0, Je, lt));
        }
        ((Xe.strokeStyle = '#0003'), (Xe.lineWidth = 3));
        for (let vt of [0, 512]) (Xe.beginPath(), Xe.moveTo(vt, 0), Xe.lineTo(vt, lt), Xe.moveTo(0, vt), Xe.lineTo(Je, vt), Xe.stroke());
      });
    ((se.wrapS = se.wrapT = THREE.RepeatWrapping), se.repeat.set(12.5, 8.6));
    let ee = (() => {
        let Xe = new THREE.Shape();
        (Xe.moveTo(-39, -26.95), Xe.lineTo(39, -26.95), Xe.lineTo(39, 26.95), Xe.lineTo(-39, 26.95), Xe.closePath());
        for (let ct of [...k_yv, k__l]) {
          let yt = ct.x0 + 25.7,
            Mt = ct.x1 + 25.7,
            xt = -(ct.z + 0.5 + 14.65),
            gn = -(ct.z - 0.5 + 14.65),
            ln = new THREE.Path();
          (ln.moveTo(yt, xt), ln.lineTo(yt, gn), ln.lineTo(Mt, gn), ln.lineTo(Mt, xt), ln.closePath(), Xe.holes.push(ln));
        }
        let Je = new THREE.ShapeGeometry(Xe),
          lt = Je.attributes.position,
          vt = Je.attributes.uv;
        for (let ct = 0; ct < lt.count; ct++) vt.setXY(ct, (lt.getX(ct) + 39) / 78, (lt.getY(ct) + 26.95) / 53.9);
        return Je;
      })(),
      ke = new THREE.Mesh(ee, new THREE.MeshStandardMaterial({ map: se, roughness: 0.95, ...L }));
    (k_o6(ke.material, 5, 2),
      sujaMaterial(ke.material, { tex: 'concreto', tam: 3.2, plano: 1, k: 0.8, kn: 1, forca: 0.05, sujo: 0, rug: 0.2 }),
      (ke.receiveShadow = !0),
      (ke.rotation.x = -k_on / 2),
      ke.position.set(-25.7, -0.012, -14.65),
      m.add(ke));
    let ae = criaMalha(),
      je = '#cfc5ac',
      we = '#23606a';
    (((Xe, Je, lt, vt) => {
      (ae.cx(Xe, 1.5, Je, je, lt, 2, vt),
        ae.cx(Xe, 1.25, Je, we, lt, 0.625, vt),
        ae.cx(Xe + 0.06, 0.08, Je + 0.06, '#c23a1e', lt, 2.78, vt));
    })(22.4, 0.2, 2.15, -41.6),
      ae.cx(9.2, 0.16, 0.1, '#3d484b', -26, 2.7, 12.1),
      ae.cx(9.2, 0.1, 0.08, '#3d484b', -26, 0.12, 12.1));
    for (let Xe = 0; Xe < 31; Xe++) ae.cx(0.05, 2.55, 0.05, '#4a5659', -30.5 + Xe * 0.3, 1.4, 12.1);
    for (let Xe of k_gi) for (let Je of [-1, 1]) ae.cx(21, 0.008, 0.1, '#e2b52a', Xe.x - 5.4, 0, Xe.z + Je * 2.15);
    for (let Xe of C) for (let Je of [-1, 1]) ae.cx(10.4, 0.008, 0.1, '#e9e6dc', Xe[0], 0, Xe[1] + Je * 1.5);
    (m.add(U('Garagem particular', 'Ve\xEDculos da casa', 6.4, 1.3, 1.9, 1.95, -41.47, 0)),
      ae.cx(0.16, 1.9, 1.55, je, -9.16, 3.6, -7.1),
      ae.cx(0.16, 2.65, 1.55, we, -9.16, 1.32, -7.1),
      ae.cx(0.16, 2.1, 10.2, je, -9.16, 3.6, 3.95),
      ae.cx(0.16, 2.55, 10.2, we, -9.16, 1.27, 3.95),
      ae.cx(0.16, 0.7, 5.2, je, -9.16, 4.3, -3.8),
      ae.cx(0.5, 0.14, 17.6, '#8a4a34', -9.25, 4.72, 0.55));
    ae.cx(18.4, 4.7, 0.1, je, 0, 2.35, -8.05);
    // a passagem para a ala dos carros fica aberta nesta parede
    (ae.cx(PORTA_A[0] + 9.2, 4.7, 0.1, je, (PORTA_A[0] - 9.2) / 2, 2.35, 9.17), ae.cx(9.2 - PORTA_A[1], 4.7, 0.1, je, (PORTA_A[1] + 9.2) / 2, 2.35, 9.17), ae.cx(PORTA_A[1] - PORTA_A[0], 2.1, 0.1, je, (PORTA_A[0] + PORTA_A[1]) / 2, 3.65, 9.17));
    for (let Xe = 0; Xe < 5; Xe++) ae.p(new THREE.TorusGeometry(0.38, 0.15, 10, 24), '#17181a', -63.2, 0.15 + Xe * 0.27, -0.6, k_on / 2);
    for (let Xe = 0; Xe < 3; Xe++) ae.p(new THREE.TorusGeometry(0.38, 0.15, 10, 24), '#17181a', -63.1, 0.15 + Xe * 0.27, -1.7, k_on / 2);
    for (let [Xe, Je] of [
      [-10.6, '#c23a1e'],
      [-10.6, '#2b5b8c'],
    ])
      ae.cil(0.29, 0.29, 0.88, Je, Xe, 0.44, Je == '#c23a1e' ? 3 : 3.7, 0, 0, 0, 24);
    ae.cx(1.2, 0.12, 1, '#7a5a34', -10.9, 0.1, 8.6);
    for (let Xe = 0; Xe < 4; Xe++) ae.cx(1.1 - Xe * 0.18, 0.05, 0.09, '#453b34', -10.9, 0.19 + Xe * 0.055, 8.5);
    ae.cx(0.9, 0.5, 0.5, '#6b4a2c', -10.9, 0.25, 10.2);
    for (let [Xe, Je] of [
      [12.6, -9.6],
      [12.6, -40.6],
    ])
      (ae.cil(0.09, 0.12, 7, '#8b877c', Xe, 3.5, Je), ae.cx(0.12, 0.08, 1.4, '#5b6468', Xe, 6.9, Je + 0.6));
    {
      let Xe = criaMalha(),
        Je = criaMalha(),
        lt = criaMalha(),
        vt = '#2f4a52',
        ct = '#59646a',
        yt = -64.7,
        Mt = -9.1,
        xt = -41.6,
        gn = -15.8,
        ln = 12.3,
        pn = 8.2,
        ea = 3.1,
        Pi = Mt - yt,
        en = (Mt + yt) / 2,
        ra = [
          [xt, gn],
          [gn, ln],
        ],
        Da = (In, na, ua, Ba, va, za, co = ct) => {
          let Nr = Ba - na,
            Ts = va - ua;
          Xe.cx(za, za, Math.hypot(Nr, Ts), co, In, (na + Ba) / 2, (ua + va) / 2, Math.atan2(-Nr, Ts));
        },
        un = (In, na, ua, Ba, va = 0, za = pn) => {
          let co = Math.abs(na - In) || 0.3,
            Nr = Math.abs(Ba - ua) || 0.3,
            Ts = (In + na) / 2,
            F1 = (ua + Ba) / 2;
          (va < 2.8 &&
            (ae.cx(co, 1.25, Nr, we, Ts, 0.625, F1),
            ae.cx(co, 1.55, Nr, je, Ts, 2.025, F1),
            ae.cx(co + 0.06, 0.08, Nr + 0.06, '#c23a1e', Ts, 2.8, F1)),
            lt.cx(
              Math.max(0.12, co - 0.06),
              za - Math.max(2.8, va),
              Math.max(0.12, Nr - 0.06),
              '#c3ccd0',
              Ts,
              (Math.max(2.8, va) + za) / 2,
              F1,
            ));
        };
      (un(yt, Mt, xt, xt), un(yt, Mt, ln, ln), un(yt, yt, xt, ln), un(Mt, Mt, 9.3, ln), un(Mt, Mt, -8.3, 9.3, 4.75));
      for (let [In, na] of [
        [xt, -39.1],
        [-32.7, -31.1],
        [-24.7, -23.1],
        [-16.7, -14.9],
        [-8.5, -8.3],
      ])
        un(Mt, Mt, In, na, 0, 5.6);
      un(Mt, Mt, xt, -8.3, 5.6);
      for (let In = 0; In <= 6; In++) {
        let na = Mt - (In * Pi) / 6;
        for (let ua of [xt + 0.22, gn, ln - 0.22])
          (Xe.cx(0.3, pn, 0.3, vt, na, pn / 2, ua), ((In && In < 6) || ua == gn) && Xe.cx(0.4, 0.6, 0.4, '#d9a520', na, 0.3, ua));
        for (let [ua, Ba] of ra) {
          let va = (ua + Ba) / 2,
            za = (Ba - ua) / 2;
          (Da(na, pn, ua, pn, Ba, 0.16, vt), Da(na, pn + 0.06, ua, pn + ea, va, 0.16, vt), Da(na, pn + ea, va, pn + 0.06, Ba, 0.16, vt));
          for (let co of [-0.66, -0.33, 0, 0.33, 0.66]) Da(na, pn, va + co * za, pn + ea * (1 - Math.abs(co)), va + co * za + 0.001, 0.08);
          for (let co of [-1, 1])
            (Da(na, pn, va + co * za * 0.66, pn + ea * 0.67, va + co * za * 0.33, 0.07),
              Da(na, pn, va + co * za * 0.33, pn + ea, va, 0.07));
          if (In % 1 == 0)
            for (let co of [-0.5, 0.5]) Je.cx(0.9, 0.1, 0.9, '#fff6dc', na - (In < 6 ? Pi / 12 : 0), pn - 0.12, va + co * za);
        }
      }
      for (let [In, na] of ra) {
        let ua = (In + na) / 2,
          Ba = (na - In) / 2;
        for (let va of [-1, 1])
          for (let za of [0.12, 0.32, 0.52, 0.72, 0.92]) Xe.cx(Pi, 0.09, 0.1, ct, en, pn + ea * (1 - za) + 0.14, ua + va * za * Ba);
      }
      let Et = Xe.fim({ roughness: 0.6, metalness: 0.35 });
      ((Et.castShadow = !1), m.add(Et));
      let Bt = Je.fim({ emissive: '#fff2d0', emissiveIntensity: 1.5 });
      ((Bt.castShadow = !1), m.add(Bt));
      let sa = n(64, 256, (In, na, ua) => {
        for (let Ba = 0; Ba < ua; Ba++) {
          let va = 0.5 + 0.5 * Math.cos((Ba / ua) * 40 * k_on),
            za = (176 + va * 58) | 0;
          ((In.fillStyle = `rgb(${za},${za + 4},${za + 8})`), In.fillRect(0, Ba, na, 1));
        }
      });
      ((sa.wrapS = sa.wrapT = THREE.RepeatWrapping), sa.repeat.set(1, 1));
      let ia = lt.fim({ roughness: 0.55, metalness: 0.3 });
      m.add(ia);
      {
        let In = [],
          na = '#c3ccd0';
        for (let Ba of [yt, Mt]) for (let [va, za] of ra) In.push(Ba, pn, va, Ba, pn, za, Ba, pn + ea + 0.1, (va + za) / 2);
        let ua = new THREE.BufferGeometry();
        (ua.setAttribute('position', new THREE.Float32BufferAttribute(In, 3)),
          ua.computeVertexNormals(),
          m.add(
            new THREE.Mesh(ua, new THREE.MeshStandardMaterial({ color: na, roughness: 0.55, metalness: 0.3, side: THREE.DoubleSide })),
          ));
      }
      let ta = n(256, 64, (In, na, ua) => {
        for (let Ba = 0; Ba < na; Ba++) {
          let va = 0.5 + 0.5 * Math.cos((Ba / na) * 16 * k_on),
            za = (118 + va * 98) | 0;
          ((In.fillStyle = `rgb(${za},${za + 3},${za + 6})`), In.fillRect(Ba, 0, 1, ua));
        }
        ((In.fillStyle = '#0004'), In.fillRect(0, 0, 2, ua));
        for (let Ba = 0; Ba < 50; Ba++)
          ((In.fillStyle = `rgba(120,78,40,${k_Sn() * 0.1})`), In.fillRect(k_Sn() * na, 0, 2 + k_Sn() * 10, ua));
      });
      ((ta.wrapS = ta.wrapT = THREE.RepeatWrapping), ta.repeat.set((Pi + 1) / 1.1, 1));
      let ba = new THREE.MeshStandardMaterial({ map: ta, roughness: 0.72, metalness: 0.04, side: THREE.DoubleSide }),
        so = new THREE.MeshStandardMaterial({ color: '#dfe9ec', emissive: '#cfe0e6', emissiveIntensity: 0.95, side: THREE.DoubleSide }),
        Yi = [];
      for (let [In, na] of ra) {
        let ua = (In + na) / 2,
          Ba = (na - In) / 2,
          va = Math.atan2(ea, Ba),
          za = Math.hypot(ea, Ba) + 0.5;
        for (let co of [-1, 1]) {
          let Nr = new THREE.Mesh(new THREE.PlaneGeometry(Pi + 1, za).rotateX(-k_on / 2), ba);
          ((Nr.rotation.x = co * va),
            Nr.position.set(en, pn + ea + 0.22 - (Math.sin(va) * za) / 2, ua + (co * Math.cos(va) * za) / 2),
            (Nr.castShadow = !0),
            m.add(Nr));
          for (let Ts = 0; Ts < 6; Ts++)
            Yi.push(
              new THREE.PlaneGeometry(1.5, za * 0.62)
                .rotateX(-k_on / 2)
                .rotateX(co * va)
                .translate(yt + (Pi * (Ts + 0.5)) / 6, pn + ea + 0.16 - (Math.sin(va) * za) / 2, ua + (co * Math.cos(va) * za) / 2),
            );
        }
      }
      m.add(new THREE.Mesh(mergeGeometries(Yi), so));
      let No = new THREE.MeshStandardMaterial({ map: sa, roughness: 0.5, metalness: 0.4 });
      (k_KI.forEach((In, na) => {
        let ua = new THREE.Mesh(new THREE.BoxGeometry(0.12, 5.6, 6.4), No);
        (ua.position.set(Mt, 2.8, In), (ua.castShadow = !0), m.add(ua), ae.cx(0.36, 0.5, 6.6, '#3d484b', Mt, 5.75, In));
        for (let Ba of [-1, 1]) ae.cx(0.1, 0.5, 0.1, Ba < 0 ? '#c0392b' : '#2e9e52', Mt - 0.22, 1.45, In + 3.5 + Ba * 0.12);
        _.push({ m: ua, i: na, z: In, a: u().pt[na] ? 1 : 0 });
      }),
        m.add(U('Mec\xE2nica Real', 'Caminh\xF5es \xB7 Carretas \xB7 Guincho', 15, 2.5, Mt + 0.2, 6.92, -24.8, k_on / 2, { map: viva('pat0', 1024, 171, (c, W, H, e) => faixa(c, W, H, e, 'CAMINH\xD5ES \xB7 CARRETAS \xB7 GUINCHO')) })));
      for (let In of [-60, -51, -42, -33, -24]) {
        ae.cx(3.2, 0.08, 0.8, '#6b4a2c', In, 0.92, xt + 0.75);
        for (let na of [-1.45, 1.45]) ae.cx(0.08, 0.9, 0.7, '#3d484b', In + na, 0.45, xt + 0.75);
        (ae.cx(0.3, 0.22, 0.2, '#2b5b8c', In - 1, 1.07, xt + 0.7),
          ae.cx(1, 1.05, 0.55, '#b5271c', In + 2.5, 0.53, xt + 0.6),
          ae.cx(1, 0.04, 0.55, '#22272a', In + 2.5, 1.07, xt + 0.6),
          ae.cx(2.6, 1.1, 0.04, '#8d9498', In, 1.9, xt + 0.22));
      }
      for (let In of [-34, -27, -20]) {
        ae.cx(0.6, 2.3, 5, '#5b6468', yt + 0.6, 1.15, In);
        for (let na = 0; na < 3; na++)
          for (let ua = 0; ua < 4; ua++)
            ae.cx(
              0.45,
              0.38,
              0.9,
              ['#b5271c', '#2b5b8c', '#d9a520', '#8a8f6a'][(na + ua) % 4],
              yt + 0.62,
              0.45 + na * 0.72,
              In - 1.8 + ua * 1.2,
            );
      }
      for (let [In, na, ua] of [
        [-62.6, -9.6, '#2b5b8c'],
        [-63.3, -10.5, '#c23a1e'],
        [-62.4, -10.9, '#22272a'],
        [-63.4, -9.2, '#2e7d4f'],
      ])
        ae.cil(0.29, 0.29, 0.88, ua, In, 0.44, na, 0, 0, 0, 20);
      (ae.cil(0.5, 0.5, 2.2, '#2b5b8c', -63.2, 0.95, -14, 0, 0, k_on / 2, 18),
        ae.cx(0.7, 0.5, 0.6, '#3d484b', -63.2, 0.25, -14),
        ae.cx(7, 0.14, 6.9, '#b9b4a8', -60.9, 2.82, 8.75),
        ae.cx(7, 1, 0.12, je, -60.9, 0.5, 5.3),
        ae.cx(7, 0.35, 0.12, je, -60.9, 2.6, 5.3),
        ae.cx(0.12, 2.75, 6.9, je, -57.4, 1.375, 8.75));
      for (let In of [-64.2, -60.9, -57.5]) ae.cx(0.14, 2.75, 0.14, '#3d484b', In, 1.375, 5.3);
      (ae.cx(6.6, 1.44, 0.04, '#39525e', -60.9, 1.72, 5.3),
        m.add(U('Equipe', 'Quadro de servi\xE7os', 2.6, 1.3, -60.9, 1.7, 5.2, k_on)),
        ae.cil(0.12, 0.15, 6.4, '#3d484b', 12.5, 3.2, -40.6, 0, 0, 0, 10));
      for (let In of [k_on / 2, -k_on / 2])
        m.add(U('Mec\xE2nica Real', 'Guincho 24 h', 3.6, 1.5, 12.5 + (In > 0 ? 0.02 : -0.02), 6.3, -40.6, In, { map: viva('pat1', 512, 213, (c, W, H, e) => faixa(c, W, H, e, 'GUINCHO 24 H')) }));
    }
    {
      let Xe = criaMalha(),
        Je = 1.45;
      for (let vt of k_yv) {
        let ct = vt.x1 - vt.x0,
          yt = (vt.x0 + vt.x1) / 2;
        ae.cx(ct + 0.3, 0.12, 1.3, '#6c6960', yt, -Je - 0.06, vt.z);
        for (let Mt of [-1, 1]) {
          (ae.cx(ct + 0.3, Je + 0.1, 0.14, '#99958a', yt, -Je / 2 - 0.05, vt.z + Mt * 0.57),
            ae.cx(ct + 0.5, 0.07, 0.15, '#e2b52a', yt, 0.03, vt.z + Mt * 0.6));
          for (let xt = 0; xt < 3; xt++)
            if ((xt + (Mt > 0 ? 1 : 0)) % 2 == 0 || xt == 1) {
              let gn = vt.x0 + 3.6 + (xt * (ct - 5)) / 2;
              (ae.cx(0.5, 0.2, 0.1, '#3d484b', gn, -0.42, vt.z + Mt * 0.47),
                Xe.cx(0.42, 0.13, 0.05, '#fff3c4', gn, -0.42, vt.z + Mt * 0.415));
            }
        }
        (ae.cx(0.14, Je + 0.1, 1.3, '#99958a', vt.x1 + 0.07, -Je / 2 - 0.05, vt.z),
          ae.cx(0.14, Je + 0.1, 1.3, '#99958a', vt.x0 - 0.07, -Je / 2 - 0.05, vt.z),
          ae.cx(0.15, 0.07, 1.35, '#e2b52a', vt.x1 + 0.1, 0.03, vt.z));
        for (let Mt = 0; Mt < 5; Mt++) {
          let xt = (-Je * (Mt + 1)) / 6;
          (ae.cx(0.44, Je + xt, 1, '#8a877d', vt.x0 + 0.22 + Mt * 0.44, (xt - Je) / 2, vt.z),
            ae.cx(0.06, 0.02, 1, '#e2b52a', vt.x0 + 0.41 + Mt * 0.44, xt + 0.011, vt.z));
        }
      }
      let lt = Xe.fim({ emissive: '#ffe9a8', emissiveIntensity: 1.8 });
      ((lt.castShadow = !1), m.add(lt));
    }
    ae.cx(18.9, 0.3, 17.9, '#9a968c', 0, 4.82, 0.55);
    for (let Xe of [-8.3, 9.4]) ae.cx(18.9, 0.75, 0.2, '#d6d0c0', 0, 5.3, Xe);
    (ae.cx(0.2, 0.75, 17.9, '#d6d0c0', -9.35, 5.3, 0.55),
      ae.cx(0.3, 1.5, 17.9, '#14323a', 9.35, 5.2, 0.55),
      ae.cx(0.34, 0.12, 17.9, '#c23a1e', 9.36, 4.42, 0.55),
      ae.cil(0.95, 0.95, 1.25, '#2b6f9e', -5.2, 5.6, 5.2, 0, 0, 0, 18),
      ae.cx(2.2, 0.12, 2.2, '#8d877a', -5.2, 4.98, 5.2),
      m.add(U('Mec\xE2nica Real', 'Box de servi\xE7o', 8.4, 1.3, 9.52, 5.2, 0.55, k_on / 2, { map: viva('pat2', 1024, 158, (c, W, H, e) => faixa(c, W, H, e, 'BOX DE SERVI\xC7O')) })),
      m.add(U('Mec\xE2nica especializada', 'Graneleiros de ra\xE7\xE3o e porcadeiros', 12, 2.3, -9.02, 6.55, 0.5, k_on / 2)),
      m.add(U('Especialista em graneleiro de ra\xE7\xE3o', 'Tubo, rosca, coroa de giro e hidr\xE1ulica', 9, 2, -36, 5.2, 12.12, k_on)),
      m.add(U('Porcadeiros', 'Rampa, divis\xF3rias, piso e nebulizador', 7, 1.7, -64.52, 5.2, -28, k_on / 2)));
    {
      let Xe = ae.fim(L);
      (sujaMaterial(Xe.material, { tex: 'reboco', tam: 1.9, k: 0.7, kn: 0.7, forca: 0.08, sujo: 0.4, alt: 1.3 }), m.add(Xe));
    }
    k_gi.forEach((Xe, Je) => {
      let lt = new THREE.Mesh(
        new THREE.PlaneGeometry(2.6, 0.9),
        new THREE.MeshStandardMaterial({
          map: n(256, 88, (vt, ct, yt) => {
            (vt.clearRect(0, 0, ct, yt),
              (vt.fillStyle = '#e2b52a'),
              (vt.font = '900 62px Arial'),
              (vt.textAlign = 'center'),
              vt.fillText('VAGA ' + (Je + 1), ct / 2, 66));
          }),
          transparent: !0,
          roughness: 0.9,
          depthWrite: !1,
        }),
      );
      (lt.rotation.set(-k_on / 2, 0, k_on / 2), lt.position.set(Xe.x + 6.75, 0.004, Xe.z), m.add(lt));
    });
    let $e = t.sombra;
    for (let Xe = 0; Xe < 2; Xe++) {
      let Je = new THREE.Mesh(new THREE.PlaneGeometry(22, 4.2), $e);
      ((Je.rotation.x = -k_on / 2), Je.position.set(-22.6, 0.006, k_gi[Xe].z), (Je.visible = !1));
    }
  }
  let w = (L, se, ee, ke) =>
      n(512, Math.round((512 * ke) / ee), (ae, je, we) => {
        ((ae.fillStyle = '#efe6d0'),
          ae.fillRect(0, 0, je, we),
          (ae.strokeStyle = '#c23a1e'),
          (ae.lineWidth = 12),
          ae.strokeRect(14, 14, je - 28, we - 28),
          (ae.fillStyle = '#14323a'),
          (ae.textAlign = 'center'),
          (ae.font = `900 ${(we * (se ? 0.2 : 0.5)) | 0}px "Avenir Next",Arial`),
          ae.fillText(L, je / 2, we * (se ? 0.45 : 0.68), je * 0.86),
          (ae.fillStyle = '#c23a1e'),
          (ae.font = `800 ${(we * 0.18) | 0}px "Avenir Next",Arial`),
          ae.fillText(se, je / 2, we * 0.76, je * 0.86));
      }),
    U = (L, se, ee, ke, ae, je, we, De, $e = {}) => {
      let Xe = new THREE.Mesh(
        new THREE.PlaneGeometry(ee, ke),
        new THREE.MeshStandardMaterial({ map: w(L, se, ee, ke), roughness: 0.8, ...$e }),
      );
      return (Xe.position.set(ae, je, we), (Xe.rotation.y = De), Xe);
    };
  {
    let L = criaMalha();
    for (let se = 0; se < 19; se++) L.cx(0.05, 0.19, 5.2, se % 2 ? '#7d868a' : '#8a9397', -9, 0.1 + se * 0.205, -3.8);
    (L.cx(0.09, 0.1, 5.2, '#c9a227', -8.98, 0.06, -3.8),
      (h = new THREE.Group()),
      (h.visible = !1),
      h.add(L.fim({ roughness: 0.6, metalness: 0.2 }), U('P\xE1tio de carretas', 'R$ 5.000', 1.7, 0.95, -8.95, 1.85, -3.8, k_on / 2)),
      e.add(h));
  }
  {
    let L = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.72),
      new THREE.MeshStandardMaterial({
        roughness: 0.8,
        map: n(512, 388, (se, ee, ke) => {
          ((se.fillStyle = '#1f4a54'), se.fillRect(0, 0, ee, ke), (se.strokeStyle = '#efe6d055'), (se.lineWidth = 1));
          for (let ae = 0; ae < 20; ae++)
            (se.beginPath(), se.moveTo(ae * 27, 0), se.lineTo(ae * 27, ke), se.moveTo(0, ae * 27), se.lineTo(ee, ae * 27), se.stroke());
          ((se.strokeStyle = '#efe6d0'),
            (se.lineWidth = 5),
            se.strokeRect(300, 120, 170, 150),
            se.setLineDash([12, 9]),
            se.strokeRect(40, 70, 260, 250),
            se.strokeRect(70, 95, 170, 60),
            se.strokeRect(70, 200, 170, 60),
            se.setLineDash([]),
            (se.fillStyle = '#efe6d0'),
            (se.font = '800 34px Arial'),
            (se.textAlign = 'center'),
            se.fillText('PLANTA DA OFICINA', ee / 2, 46),
            (se.font = '700 20px Arial'),
            se.fillText('Oficina', 385, 202),
            se.fillText('Vaga 1', 155, 132),
            se.fillText('Vaga 2', 155, 237),
            (se.fillStyle = '#f0b429'),
            se.fillText('ampliar', 155, 300));
        }),
      }),
    );
    (L.position.set(1.25, 1.75, 8.965), (L.rotation.y = k_on), e.add(L));
  }
  function V(L) {
    if (p[L]) return;
    let se = (p[L] = new THREE.Group()),
      ee = criaMalha(),
      ke = {};
    if (L == 'ar') {
      (ee.cil(0.34, 0.34, 1.5, '#c23a1e', 8.05, 0.95, -4.5, 0, 0, 0, 26), ee.bola(0.34, '#c23a1e', 8.05, 1.7, -4.5, [1, 0.45, 1]));
      for (let ae of [-1, 1]) ee.cx(0.06, 0.3, 0.06, '#23282a', 8.05 + ae * 0.2, 0.12, -4.5);
      (ee.cil(0.05, 0.05, 0.03, '#efe6d0', 7.72, 1.4, -4.5, 0, 0, k_on / 2),
        ee.p(new THREE.TorusGeometry(0.24, 0.05, 8, 24), '#c9a227', 8.45, 2.2, -3.5, 0, k_on / 2),
        ee.p(new THREE.TorusGeometry(0.17, 0.05, 8, 24), '#c9a227', 8.45, 2.2, -3.5, 0, k_on / 2),
        ee.osso([8.4, 2, -3.5], [8.35, 1, -3.3], 0.014, '#c9a227'),
        ee.cx(0.18, 0.12, 0.06, '#2b3033', 8.3, 0.95, -3.3));
    } else if (L == 'pecas') {
      for (let ae of [-8.5, -7.25, -6]) for (let je of [8.3, 8.75]) ee.cx(0.05, 2.3, 0.05, '#4a5659', ae, 1.15, je);
      for (let ae = 0; ae < 4; ae++) {
        ee.cx(2.6, 0.035, 0.5, '#7d868a', -7.25, 0.25 + ae * 0.62, 8.52);
        for (let je = 0; je < 7; je++) {
          let we = 0.16 + ((je * 7 + ae * 5) % 5) * 0.055;
          ee.cx(
            0.27,
            we,
            0.34,
            ['#b98a52', '#c23a1e', '#23606a', '#c9a227', '#b98a52', '#efe6d0'][(je * 3 + ae) % 6],
            -8.33 + je * 0.36,
            0.27 + ae * 0.62 + we / 2,
            8.5,
          );
        }
      }
    } else if (L == 'cabine') {
      ee.cx(7.4, 3.6, 0.14, '#e7e4d8', -15.5, 1.8, 11.2);
      for (let je of [-1, 1]) ee.cx(0.14, 3.6, 5, '#e7e4d8', -15.5 + je * 3.7, 1.8, 8.7);
      (ee.cx(7.6, 0.16, 5.2, '#8a9397', -15.5, 3.66, 8.7), ee.cx(7.4, 0.5, 0.14, '#23606a', -15.5, 3.35, 6.2));
      for (let je = 0; je < 4; je++) ee.cx(1.4, 0.06, 4.4, '#fffbe8', -18 + je * 1.65, 3.52, 8.7);
      for (let je = 0; je < 5; je++) ee.cx(1.1, 1.7, 0.05, '#c9cfce', -18.1 + je * 1.3, 1.3, 11.1);
      let ae = U('Cabine de pintura', '', 2.6, 0.42, -15.5, 3.35, 6.11, k_on, ke);
      se.add(ae);
    } else
      L == 'frio' &&
        (ee.cil(0.11, 0.11, 0.5, '#2b5b8c', -10.4, 0.27, 1.6, 0, 0, 0, 18),
        ee.cil(0.11, 0.11, 0.5, '#b9c2c6', -10.7, 0.27, 1.7, 0, 0, 0, 18),
        ee.cil(0.04, 0.06, 0.1, '#c9a227', -10.4, 0.57, 1.6),
        ee.cil(0.04, 0.06, 0.1, '#c9a227', -10.7, 0.57, 1.7));
    {
      let ae = ee.fim(/pecas|ar$/.test(L) ? {} : ke);
      (sujaMaterial(ae.material, { tex: 'reboco', tam: 1.5, k: 0.7, kn: 0.5, forca: 0.09, sujo: 0.25, alt: 1 }), se.add(ae));
    }
    e.add(se);
  }
  let k = L =>
    L.traverse(se => {
      se.isMesh && (se.geometry.dispose(), se.material.dispose());
    });
  function q() {
    let L = u();
    if (!L) return;
    let se = !!L.ar.patio;
    (se && I(), m && (m.visible = se));
    for (let [ke] of OBRAS) ke != 'patio' && (L.ar[ke] && V(ke), p[ke] && (p[ke].visible = !!L.ar[ke]));
    for (let ke = 0; ke < k_M1; ke++) {
      let ae = se ? L.vg[ke] : null,
        je = b[ke];
      if ((je && (!ae || je.id != ae.id) && (Vn(je), m.remove(je.g), je.g.userData.fora(), J(je), (b[ke] = je = null)), ae && !je)) {
        let we = k_gi[ke],
          De;
        if (ae.cj) ((De = Me(ae)), De.position.set(we.x, 0, we.z));
        else {
          ((De = criaCarreta(ae.tipo, { tex: n, fr: ae.fr, liv: ae.liv })),
            De.position.set(we.x, 0, we.z),
            sujaMaterial(De.userData.base.material, { tex: 'reboco', tam: 1.3, k: 0.55, kn: 0.35, forca: 0.1, sujo: 0.5, alt: 1.5 }),
            De.userData.pint && sujaMaterial(De.userData.pint.material, { forca: 0.07, sujo: 0.45, alt: 2.2, rug: 0.08 }));
          {
            let $e = criaMalha();
            for (let Xe of [-0.36, 0.36]) $e.cil(0.17, 0.17, 0.9, '#3d484b', -6.6, 0.88, Xe, 0, 0, k_on / 2, 12);
            $e.cx(0.24, 0.2, 0.28, '#8b9397', -8.2, 0.96, 0);
            for (let Xe of [-0.2, 0.2]) $e.osso([-1, 0.99, Xe], [-12.6, 0.99, Xe], 0.02, Xe < 0 ? '#b5271c' : '#2b5b8c');
            ($e.osso([-0.6, 1.03, 0.42], [-13, 1.03, 0.42], 0.03, '#17181a'), De.add($e.fim()));
          }
        }
        (m.add(De), (je = b[ke] = { id: ae.id, g: De, t: null }));
      }
      if (je) {
        let we = !de(ae) && !ae.semCav && !ae.cj,
          De = je.g.userData;
        if (we && !je.t) {
          Vn(je);
          let $e = k_gi[ke],
            Xe = (je.t = k_x1(ae.mod, ae.cor));
          ((je.dx = ae.eng === 0 ? K : 0),
            Xe.position.set($e.x - k_vl[ae.mod] + je.dx, 0, $e.z),
            m.add(Xe),
            (De.pe.position.y = Y(ae) ? 0 : -0.185));
        } else !we && je.t && (Vn(je), J(je));
        (we || (De.pe.position.y = -0.185), (je.pe = we && Y(ae) ? 0 : -0.185), (De.mang.visible = we && (ae.eng == null || ae.eng >= 2)));
      }
      (d['s' + ke] && (d['s' + ke].visible = !!ae), ae && (ce(ae), Te(ke)));
    }
    let ee = se
      ? [...L.fila.map(ke => 'f' + ke.cli), ...L.vg.map((ke, ae) => (ke ? 'v' + ae + ke.cli + (ke.sc ? 'a' : '') : ''))].join()
      : '';
    if (ee != g) {
      g = ee;
      for (let ke of A) t.PES.sai(ke.g);
      ((A = []),
        se &&
          (L.fila.slice(0, 2).forEach((ke, ae) => {
            let je = k_gl(ke.cli, 0);
            (je.position.set(-11.3, 0, 0.6 + ae * 1.35), (je.rotation.y = k_on / 2 + 0.4), t.PES.entra(je), A.push({ g: je, k: 'w' + ae }));
          }),
          L.vg.forEach((ke, ae) => {
            if (!ke || ke.meu) return;
            let je = k_gl(ke.sc ? 'Ajudante ' + ke.cli : ke.cli, 0);
            (je.position.set(k_gi[ae].x + 5.8, 0, k_gi[ae].z + (ae ? 2.6 : 2.5)),
              (je.rotation.y = 0.2),
              t.PES.entra(je),
              A.push({ g: je, k: 'd' + ae }));
          })));
    }
    {
      let ke = se ? L.mec.map(ae => ae.id + ':' + Wn(ae.id)).join() : '';
      if (ke != M) {
        M = ke;
        for (let ae of x) t.PES.sai(ae.g);
        ((x = []),
          se &&
            L.mec.forEach((ae, je) => {
              let we = Wn(ae.id),
                De = k_gl('Mec\xE2nico ' + ae.n, 0, { macacao: '#1f5aa8' }),
                $e = 0;
              if (we == 99) (De.position.set(1.4 + (je % 2) * 1.2, 0, -2.5), (De.rotation.y = -k_on / 2));
              else if (we >= 0) {
                let Xe = k_gi[we];
                je % 2
                  ? (De.position.set(Xe.x - 4.6 - (je % 3) * 2.2, ($e = -1.45), Xe.z), (De.rotation.y = 0))
                  : (De.position.set(Xe.x - 3.2 - (je % 3) * 2.6, 0, Xe.z - 1.85), (De.rotation.y = 0));
              } else (De.position.set(-55.6 + je * 1.15, 0, 4.3), (De.rotation.y = k_on));
              (t.PES.entra(De), x.push({ g: De, id: ae.id, i: we, y0: $e }));
            }));
      }
    }
    {
      // a mostra: garagem particular, a ala dos carros e, para os pesados, as vagas livres do pavilhao
      let ke = [];
      if (se) {
        let na = t.ativo(),
          va = VAGAS_A.slice(),
          vp = k_gi.map((De, we) => (L.vg[we] ? null : De)).filter(Boolean).reverse();
        for (let c of t.S.carros) {
          if (c.fora && c.gv != null && c.gv < 4) ke.push({ c, p: [...C[c.gv], 0] });
          else if (c !== na && !c.fora) {
            let v = t.grande(c.mod) ? vp.length > 2 && vp.shift() : va.shift();
            v && ke.push({ c, p: v.x != null ? [v.x - 3, v.z, 0] : v, ala: 1 });
          }
        }
      }
      let ae = ke.map(je => je.c.id + ':' + je.p + ':' + (je.c.corNova || je.c.cor)).join();
      if (ae != j) {
        j = ae;
        for (let je of R)
          (m.remove(je.g),
            je.g.traverse(we => {
              we.isMesh && we.geometry.dispose();
            }));
        R = ke.map(({ c: je, p: De, ala }) => {
          let we = k_x1(je.mod, je.corNova || je.cor);
          (je.gr && k__1(we, n, 0, je.gr), we.updateMatrixWorld(!0));
          let $e = new THREE.Box3().setFromObject(we),
            Xe = ($e.min.x + $e.max.x) / 2,
            Je = ($e.max.x - $e.min.x) / 2;
          we.position.set(De[0] - Xe, De[2], De[1]);
          let lt = jn({ g: we, t: null });
          return (
            we.traverse(vt => {
              vt.isMesh && vt.geometry.dispose();
            }),
            { g: lt, c: je, ala, x0: De[0] - Je, x1: De[0] + Je, z: De[1] }
          );
        });
      }
    }
    se && !y && ((y = Ie()), m.add(y), y.position.set(k_gr.x, 0, k_gr.z), (y.rotation.y = k_gr.psi));
  }
  let K = 2.7,
    Y = L => L.eng == null || L.eng >= 3,
    fe = [
      { nome: 'Posto Trevo', txt: 'no trevo da BR-153', frete: 260 },
      { nome: 'Posto Santo Ant\xF4nio', txt: 'na sa\xEDda para Santo Ant\xF4nio', frete: 620 },
      { nome: 'Frigor\xEDfico Cop\xE9rdia', txt: 'na BR-153, perto da cidade', frete: 420 },
    ],
    J = L => {
      L.t &&
        (m.remove(L.t),
        L.t.traverse(se => {
          se.isMesh && se.geometry.dispose();
        }),
        (L.t = null));
    },
    de = L => !!(L && L.sc && t.S.carros.some(se => se.id == L.sc));
  function Te(L) {
    let se = u().vg[L],
      ee = b[L] && b[L].g.userData;
    if (ee) {
      for (let ke in se.st) {
        let ae = se.st[ke],
          je = se.e[ke];
        ee.canto(ke, { rodas: !ae.ro, tambor: !ae.ta, lona: je.lona, mola: je.mola });
        let we = ee.est[ke];
        we.g.position.y = k_bl + (ae.l ? 0.07 : 0);
        let De = se.st[ke[0] + (ke[1] == 'e' ? 'd' : 'e')];
        we.A.position.y = k_bl + (ae.l || De.l ? 0.035 : 0);
      }
      (ee.lona && ee.lona.material.color.set(se.g.enc < 0.5 ? '#5d6b73' : '#2f5d8a'),
        ee.luz.forEach((ke, ae) => (ke.userData.ok = se.g.luz >= 0.5 || ae % 2 == 0)));
    }
  }
  let ze = () => {
      let L = [];
      if (!f('patio')) return L;
      for (let se = 0; se < k_M1; se++)
        if (b[se] && u().vg[se]) {
          let ee = k_gi[se],
            ke = u().vg[se];
          if (ke.cj) {
            L.push([ee.x + k_xl(ke) + k_Bf[ke.mod][1] - 0.1, ee.x + 4.55, ee.z - 1.3, ee.z + 1.3]);
            continue;
          }
          L.push([
            ee.x + k_pa - 0.1,
            b[se].t ? ee.x - k_vl[u().vg[se].mod] + 3.05 + (b[se].dx || 0) : ee.x + k_mi + 0.7,
            ee.z - 1.32,
            ee.z + 1.32,
          ]);
        }
      for (let se of A) L.push([se.g.position.x - 0.2, se.g.position.x + 0.2, se.g.position.z - 0.2, se.g.position.z + 0.2]);
      (L.push(
        [-63.9, -62.5, -2.4, 0.1],
        [-64.4, -57.3, 5.2, 12],
        [-64.4, -62, -15.2, -8.6],
        [-64.4, -63.9, -37, -17],
        [-64.4, -21, -41.6, -40.3],
        [-10.95, -9.4, 2.6, 4.1],
        [-11.6, -9.4, 8, 10.6],
      ),
        f('cabine') && L.push([-19.3, -11.7, 6.1, 11.8]));
      for (let se = 1; se < 6; se++) L.push([-9.1 - se * 9.267 - 0.2, -9.1 - se * 9.267 + 0.2, -16, -15.6]);
      for (let se of x)
        !se.y0 && se.i != 99 && L.push([se.g.position.x - 0.2, se.g.position.x + 0.2, se.g.position.z - 0.2, se.g.position.z + 0.2]);
      for (let se of _) u().pt[se.i] || L.push([-9.4, -8.8, se.z - 3.3, se.z + 3.3]);
      for (let se of R) L.push([se.x0 - 0.1, se.x1 + 0.1, se.z - 1.25, se.z + 1.25]);
      return (
        y && y.visible && Math.abs(y.position.x - k_gr.x) < 0.1 && L.push([k_gr.x - 1.5, k_gr.x + 1.5, k_gr.z - 4.2, k_gr.z + 4.2]),
        f('frio') && L.push([-10.9, -10.2, 1.4, 1.9]),
        L
      );
    },
    rt = () => {
      let L = [];
      return (f('ar') && L.push([7.65, 8.6, -4.9, -4.1]), f('pecas') && L.push([-8.7, -5.9, 8.1, 9]), L);
    };
  function Ee(L) {
    if ((t.boxUb && t.boxUb() && L('ubx', 'Por baixo, pela vala', -0.4, 0.5, 0, Ze, 2.6), t.boxLan && t.boxLan()))
      for (let ee of [-1, 1]) L('lcb' + ee, 'Comando do tubo de descarga', -3.2, 1.5, ee * 1.5, be, 2.2);
    L('obra', 'Ampliar a oficina', 1.25, 1.75, 8.9, Tn, 2.2, 1.25, 7.4);
    let se = u();
    if (!se.ar.patio) {
      L('obra2', 'Abrir o p\xE1tio de carretas', -8.95, 1.6, -3.8, Tn, 1.9, -7.6, -3.8);
      return;
    }
    for (let ee of A) {
      let ke = +ee.k[1];
      ee.k[0] == 'w' && se.fila[ke]
        ? L(ee.k, `Falar com ${se.fila[ke].cli}`, ee.g.position.x, 1.5, ee.g.position.z, () => tt(ke), 1.9)
        : se.vg[ke] &&
          L(
            ee.k,
            se.vg[ke].sc ? `Falar com o ajudante de ${se.vg[ke].cli}` : `Falar com ${se.vg[ke].cli}`,
            ee.g.position.x,
            1.5,
            ee.g.position.z,
            () => Rt(ke),
            1.9,
          );
    }
    for (let ee of _) {
      let ke = () => {
          ((se.pt[ee.i] = se.pt[ee.i] ? 0 : 1), l('porta'), t.guarda(), t.casa());
        },
        ae = `${se.pt[ee.i] ? 'Fechar' : 'Abrir'} o port\xE3o ${ee.i + 1}`;
      (L('pi' + ee.i, ae, -9.42, 1.45, ee.z + 3.5, ke, 1.5, -10.3, ee.z + 3.6),
        L('po' + ee.i, ae, -8.8, 1.45, ee.z + 3.5, ke, 1.5, -7.9, ee.z + 3.6));
    }
    for (let ee of R)
      L(
        'gv' + ee.c.id,
        `${ee.c.nome}: levar para o box`,
        (ee.x0 + ee.x1) / 2,
        1.5,
        ee.z,
        () => t.trazBox(ee.c.id),
        3,
        (ee.x0 + ee.x1) / 2,
        ee.z + (ee.ala || ee.z > -38 ? 1.9 : -1.9),
      );
    if ((L('eq', 'Equipe: quadro de servi\xE7os', -60.9, 1.7, 5.1, Gn, 2.2, -60.9, 4.1), y && y.visible)) {
      let ee = bt().length,
        ke = ee ? `Guincho: ${ee} chamado${ee > 1 ? 's' : ''}` : 'Entrar no guincho';
      for (let ae of [1, -1])
        L(ae > 0 ? 'gu' : 'gu2', ke, k_gr.x + ae * 1.42, 1.75, k_gr.z + 0.8, sn, 2.7, k_gr.x + ae * 2.15, k_gr.z + 0.8).lg = 38;
    }
    for (let ee = 0; ee < k_M1; ee++) {
      let ke = se.vg[ee];
      if (!ke) continue;
      if (ke.cj) {
        let De = k_gi[ee],
          $e = k_xl(ke),
          Xe = k_Bf[ke.mod],
          Je = b[ee] && b[ee].g.userData.tr && b[ee].g.userData.tr.userData.vol,
          lt = [De.x + $e + Xe[1], De.x + 5, De.z - 1.25, De.z + 1.25],
          vt = (ct, yt, Mt, xt, gn, ln, pn) => {
            let ea = L(ct, yt, Mt, xt, gn, ln, pn, Mt + (ct[0] == 't' ? -1.3 : 0), ct[0] == 't' ? gn : gn + Math.sign(gn - De.z) * 1.15);
            ea.cx = lt;
          };
        (Je &&
          vt('m' + ee, ke.meu ? 'Entrar e dirigir' : 'Entrar e testar', De.x + $e + Je.x - 0.32, 1.5, De.z - 1.25, () => t.dirige(ee), 1.8),
          ke.meu &&
            (L('mt' + ee, 'Motor, c\xE2mbio e el\xE9trica', De.x + 4.3, 1.25, De.z, () => t.motorCj(ee), 2, De.x + 5.5, De.z).cx = lt),
          ke.meu && L('d' + ee, 'Seu caminh\xE3o: conferir e vender', De.x + 5.8, 1.5, De.z + 2.5, () => Rt(ee), 2.3),
          ke.tipo == 'cjr' && L('lc' + ee, 'Comando do tubo de descarga', De.x + $e + Xe[2] + 0.5, 1.5, De.z + 1.45, () => ye(ee), 2.6),
          L('u' + ee, 'Por baixo do caminh\xE3o, pela vala', De.x + $e - 1, 0.75, De.z, () => W(ee), 2.8));
        for (let ct of [-1, 1])
          vt('b' + ee + ct, k_no[ke.tipo].n, De.x + $e + (Xe[2] + Xe[3]) / 2, 1.55, De.z + ct * 1.3, () => Se(ee), 1.7);
        vt('t' + ee, 'Lanternas', De.x + $e + Xe[1] - 0.05, 1.15, De.z + 0.5, () => D(ee), 1.9);
        continue;
      }
      {
        let De = k_gi[ee];
        (ke.meu &&
          L(
            'd' + ee,
            ke.semCav ? 'Sua carreta: conferir e vender' : 'Seu conjunto: conferir e vender',
            De.x + 5.8,
            1.5,
            De.z + 2.5,
            () => Rt(ee),
            2.3,
          ),
          ke.tipo == 'racao' && L('lc' + ee, 'Comando do tubo de descarga', De.x + k_pa + 0.5, 1.5, De.z + 1.45, () => ye(ee), 2.6),
          L('u' + ee, 'Por baixo da carreta, pela vala', De.x - 7, 0.75, De.z, () => W(ee), 2.8),
          b[ee] && b[ee].t && ke.g.card != null && L('uc' + ee, 'Por baixo do cavalo, pela vala', De.x + 0.9, 0.7, De.z, () => z(ee), 2.4));
      }
      let ae = k_gi[ee],
        je = [ae.x + k_pa, ae.x + 5, ae.z - 1.25, ae.z + 1.25],
        we = (De, $e, Xe, Je, lt, vt, ct) => {
          let yt = L(De, $e, Xe, Je, lt, vt, ct, Xe + (De[0] == 't' ? -1.3 : 0), De[0] == 't' ? lt : lt + Math.sign(lt - ae.z) * 1.15);
          yt.cx = je;
        };
      for (let De in ke.st) {
        let $e = De[1] == 'e' ? -1 : 1;
        we('r' + ee + De, `Eixo ${+De[0] + 1}, ${k_Wu[De[1]]}`, ae.x + k_qo[De[0]], 0.7, ae.z + $e * 1.3, () => B(ee, De), 1.6);
      }
      if (ke.sc && !de(ke) && !Y(ke))
        for (let De of [-1, 1]) we('e' + ee + De, 'Engatar o cavalo', ae.x + 0.9, 1.25, ae.z + De * 1.3, () => Lt(ee), 1.7);
      {
        let De = b[ee] && b[ee].t && b[ee].t.userData;
        (De &&
          De.vol &&
          Y(ke) &&
          we('m' + ee, 'Dirigir o conjunto', ae.x - k_vl[ke.mod] + De.vol.x - 0.32, 1.5, ae.z - 1.25, () => t.dirige(ee), 1.7),
          De &&
            ke.meu &&
            Y(ke) &&
            L(
              'mt' + ee,
              'Motor, c\xE2mbio e el\xE9trica',
              ae.x - k_vl[ke.mod] + 3,
              1.25,
              ae.z,
              () => t.motorCj(ee),
              2,
              ae.x - k_vl[ke.mod] + 4.2,
              ae.z,
            ));
      }
      for (let De of [-1, 1])
        (we('h' + ee + De, 'Ar, pino-rei e p\xE9 de apoio', ae.x - 2.3, 1.15, ae.z + De * 1.3, () => _e(ee), 1.6),
          we('b' + ee + De, k_no[ke.tipo].n, ae.x - 5.4, 1.55, ae.z + De * 1.3, () => Se(ee), 1.7));
      we('t' + ee, 'Lanternas', ae.x + k_pa - 0.05, 1.15, ae.z + 0.5, () => D(ee), 1.9);
    }
  }
  let pe = (L, se, ee) => `<div class="ln"><span>${L}</span><b class="${ee == null ? '' : ee ? 'ok' : 'no'}">${se}</b></div>`,
    Ue = (L, se) => (t.S.m < se ? (s('Falta dinheiro.'), 0) : ((t.S.m -= se), (L.gasto += se), se && l('moeda'), 1));
  function He(L, se, ee, ke, ae, je, we, De = 0.6, $e = 4) {
    let Xe = L == k_y1 ? k_JI : k_gi[L];
    ((E = ae), t.vai(new k_QI(Xe.x + se, ee, Xe.z + ke), ae, je, we, De, $e));
  }
  let Ve = L => (t.PES.P.z < (L == k_y1 ? 0 : k_gi[L].z) ? -1 : 1);
  function Ne(L) {
    return (t.modo('patio'), (T = L), L == k_y1 ? t.boxUb() : u().vg[L]);
  }
  let Qe = L =>
      /sold/i.test(L)
        ? 'solda'
        : /sabão|limpar|lavar/i.test(L)
          ? 'spray'
          : /martelo|bater/i.test(L)
            ? 'martelo'
            : /medir|gabarito|régua|marcar|sulco/i.test(L)
              ? 'calibre'
              : /lanterna|olhar|procurar|seguir o fio|conferir|escutar|sentir|dobrar/i.test(L)
                ? 'lanterna'
                : /engrax/i.test(L)
                  ? 'graxa'
                  : 'catraca',
    et = { martelo: 'pancada', spray: 'spray', solda: 'spray' };
  function ue(L, se, ee, ke, ae, je) {
    let we = Qe(ee + ' ' + (/^Segure para trocar/.test(ee) ? L : ''));
    (t.ferr && t.ferr(we),
      i(
        `<h2>${L}</h2><p>${se}</p><div id="tq"><i style="width:0"></i></div><button id="sg" class="p big" style="width:100%">${ee}</button>`,
      ));
    let De = 0,
      $e = 0,
      Xe = je && f('ar') ? 1.9 : 1;
    t.hold({
      el: a('sg'),
      on: 0,
      passo(Je) {
        this.on &&
          ((De += (Je * Xe) / ke),
          (a('tq').firstChild.style.width = k_fs(De, 0, 1) * 100 + '%'),
          De * ke * 3.2 >= $e && ($e++, et[we] ? l(et[we], { g: 0.35 }) : we == 'catraca' && l('chave', { n: f('ar') && je ? 8 : 4 })),
          De >= 1 && (t.seg(null), t.prende(), ae()));
      },
      solta() {
        De = $e = 0;
        let Je = a('tq');
        Je && (Je.firstChild.style.width = 0);
      },
    });
  }
  let te = L => (L >= 0.8 ? 'Em ordem' : L >= 0.5 ? 'Bom estado' : L >= 0.3 ? 'No limite' : 'Trocar'),
    Oe = { l: ['Levantar', 'Baixar'], ro: ['Tirar rodas', 'P\xF4r rodas'], ta: ['Tirar tambor', 'P\xF4r tambor'] };
  function Ye(L, se, ee, ke) {
    let ae = u().vg[L],
      je = ae.st[se],
      we = () => {
        (Te(L), t.guarda(), ke());
      },
      De = `Eixo ${+se[0] + 1}, ${k_Wu[se[1]]}`;
    return (
      He(L, k_qo[se[0]], 0.62, (se[1] == 'e' ? -1 : 1) * 0.95, (se[1] == 'e' ? -1 : 1) * (k_on / 2 - 0.35), 0.16, 2.3),
      b[L].g.userData.vidro(se, 0),
      r(De, ae.cli, ke),
      ee == 'l'
        ? je.l
          ? je.ro
            ? Ye(L, se, 'ro', () => Ye(L, se, 'l', ke))
            : ue('Baixar o eixo', 'Tire o cavalete e solte o macaco devagar.', 'Segure para baixar', 0.9, () => {
                ((je.l = 0), l('porta'), we());
              })
          : ue(
              'Levantar o eixo',
              'Calce as rodas do outro lado e bombeie o macaco. Depois apoie no cavalete.',
              'Segure para levantar',
              1.7,
              () => {
                ((je.l = 1), l('solta'), we());
              },
            )
        : ee == 'ro'
          ? je.ro
            ? je.ta
              ? Ye(L, se, 'ta', () => Ye(L, se, 'ro', ke))
              : t.aperta2('P\xF4r as rodas', 'Aperte as porcas em cruz: 600 N\xB7m, na faixa verde.', () => {
                  ((je.ro = 0), l('torque'), we());
                })
            : je.l
              ? ue(
                  'Tirar as rodas',
                  'Dez porcas. Sai a de fora e depois a de dentro.',
                  'Segure para soltar as porcas',
                  2.6,
                  () => {
                    ((je.ro = 1), l('solta'), we());
                  },
                  1,
                )
              : Ye(L, se, 'l', () => Ye(L, se, 'ro', ke))
          : je.ta
            ? t.aperta2('P\xF4r o tambor', 'Ajuste o rolamento at\xE9 a faixa verde. Frouxo bate, apertado esquenta.', () => {
                ((je.ta = 0), l('torque'), we());
              })
            : je.ro
              ? ue(
                  'Tirar o tambor',
                  'Solte a porca do cubo e puxe o conjunto.',
                  'Segure para puxar',
                  1.6,
                  () => {
                    ((je.ta = 1), l('solta'), we());
                  },
                  1,
                )
              : Ye(L, se, 'ro', () => Ye(L, se, 'ta', ke))
    );
  }
  let H = (L, se) =>
    se == 'lev'
      ? L.l
        ? null
        : 'l'
      : se == 'rod'
        ? L.ro
          ? null
          : L.l
            ? 'ro'
            : 'l'
        : se == 'tam'
          ? L.ta
            ? null
            : L.ro
              ? 'ta'
              : L.l
                ? 'ro'
                : 'l'
          : null;
  function B(L, se) {
    let ee = Ne(L),
      ke = ee.st[se],
      ae = se[1] == 'e' ? -1 : 1;
    ((S = se),
      b[L].g.userData.vidro(se, 0),
      t.seg(null),
      He(L, k_qo[se[0]], 0.62, ae * 0.95, ae * (k_on / 2 - 0.3), 0.14, 1.9),
      r(`Eixo ${+se[0] + 1}, ${k_Wu[se[1]]}`, `${k_no[ee.tipo].n} de ${ee.cli}`, t.casa),
      i(
        `<div class="g3" style="margin-bottom:10px">${['l', 'ro', 'ta'].map(we => `<button id="s_${we}" class="${ke[we] ? 'on' : 'l'}">${Oe[we][ke[we] ? 1 : 0]}</button>`).join('')}</div><div class="g2" style="gap:6px">${Object.keys(
          ee.e[se],
        )
          .map(we => {
            let De = se + '.' + we,
              $e = ee.vi[De],
              Xe = ee.e[se][we];
            return `<button id="i_${we}" class="l" style="text-align:left;line-height:1.15;padding:5px 10px;font-size:14px"><b>${PECAS_RODA[we].n}</b><br><small class="${$e ? (Xe >= 0.5 ? 'ok' : 'no') : ''}">${$e ? te(Xe) : 'N\xE3o conferido'}</small></button>`;
          })
          .join('')}</div>`,
      ));
    let je = {};
    for (let we of ['l', 'ro', 'ta']) je['s_' + we] = () => Ye(L, se, we, () => B(L, se));
    for (let we in ee.e[se]) je['i_' + we] = () => Re(L, se, we);
    o(je);
  }
  let xe = { l: 'Levantar o eixo', ro: 'Tirar as rodas', ta: 'Tirar o tambor' };
  function Re(L, se, ee) {
    let ke = Ne(L),
      ae = PECAS_RODA[ee],
      je = ke.st[se],
      we = se + '.' + ee,
      De = ke.e[se][ee],
      $e = ke.vi[we],
      Xe = se[1] == 'e' ? -1 : 1,
      Je = b[L].g.userData,
      lt = /mola|bal|cui|cat/.test(ee);
    (Je.vidro(se, lt && !je.ro),
      lt
        ? He(
            L,
            k_qo[se[0]] + (ee == 'bal' ? (k_qo[1] - k_qo[0]) / 2 : ee == 'mola' ? 0 : 0.2),
            ee == 'mola' ? 0.76 : ee == 'bal' ? 0.9 : 0.66,
            Xe * 0.46,
            Xe * (k_on / 2 - 0.5),
            0.24,
            1.3,
            0.5,
          )
        : He(L, k_qo[se[0]], 0.56, Xe * 0.9, Xe * (k_on / 2 - 0.45), 0.12, 1.5, 0.5),
      r(ae.n, `Eixo ${+se[0] + 1}, ${k_Wu[se[1]]}`, () => B(L, se)));
    let vt = $e ? null : H(je, ae.exp),
      ct = $e ? H(je, ae.pc) : null,
      yt = ne(ae.pr),
      Mt = De >= 0.5;
    (i(
      `<h2>${ae.n}</h2><p>${ae.d}</p>${
        $e
          ? ae
              .ler(De)
              .map((xt, gn) => pe(xt[0], xt[1], gn ? null : Mt))
              .join('') + pe('Estado', te(De), Mt)
          : pe('Estado', 'N\xE3o conferido')
      }<div class="pe g2">${$e ? (Mt ? '<button id="vr" class="p w big">Ver o resto</button>' : ct ? `<button id="pa" class="p w big">Para trocar: ${xe[ct].toLowerCase()}</button>` : `<button id="fx" class="p w big">${ae.fx}${yt ? `, ${c(yt)}` : ''}</button>`) : vt ? `<button id="pa" class="p w big">${xe[vt]}</button>` : `<button id="ex" class="p w big">${ae.ex}</button>`}</div>`,
    ),
      o({
        vr: () => B(L, se),
        pa: () => Ye(L, se, vt || ct, () => Re(L, se, ee)),
        ex() {
          (ee == 'rol' && (Je.est[se].gira = 9),
            ue(ae.n, ae.d, `Segure: ${ae.ex.toLowerCase()}`, ae.dur, () => {
              ((ke.vi[we] = 1), l(De >= 0.5 ? 'torque' : ee == 'cui' ? 'spray' : 'pancada'), t.guarda(), Re(L, se, ee));
            }));
        },
        fx() {
          if (!Ue(ke, yt)) return;
          let xt = () => {
              ((ke.e[se][ee] = 1), l('encaixa'), Te(L), t.guarda(), s(`${ae.n}: servi\xE7o feito.`, 2.5), Re(L, se, ee));
            },
            gn = () => (ae.ap ? t.aperta2(ae.fx, ae.ap, xt) : xt());
          if (ee == 'cat') return gn();
          ue(ae.fx, ee == 'mola' ? 'Solte os grampos e tire o feixe velho.' : 'Tire a pe\xE7a velha.', 'Segure para tirar', 1.8, gn, 1);
        },
      }));
  }
  function ge(L, se, ee, ke, ae, je = '') {
    let we = Ne(L);
    (t.seg(null),
      ke(),
      r(se, we.tipo == 'bx' ? we.nome : `${k_no[we.tipo].n} de ${we.cli}`, t.casa),
      i(
        `<div class="g2" style="gap:6px">${ee
          .map($e => {
            let Xe = PECAS_CHASSI[$e] || PECAS_TIPO[we.tipo][$e],
              Je = we.vi['g.' + $e],
              lt = we.g[$e];
            return `<button id="i_${$e}" class="l" style="text-align:left;line-height:1.15;padding:5px 10px;font-size:14px"><b>${Xe.n}</b><br><small class="${Je ? (lt >= 0.5 ? 'ok' : 'no') : ''}">${Je ? te(lt) : 'N\xE3o conferido'}</small></button>`;
          })
          .join('')}${je}</div>`,
      ));
    let De = {};
    for (let $e of ee) De['i_' + $e] = () => We(L, $e, ae);
    return De;
  }
  let Pe = {
    ros: L => He(L, k_pa + 2, 4.3, 0, k_on, 0.02, 4, 1, 8),
    lcil: L => He(L, k_pa + 1.6, 4.1, Ve(L) * 0.6, Ve(L) * (k_on / 2 + 0.5), 0.05, 3, 1, 7),
    giro: L => He(L, k_pa + 0.55, 1.85, 0, k_on, 0.08, 2.4, 0.8, 5),
    hid: L => He(L, -9.2, 1, Ve(L) * 1.1, Ve(L) * (k_on / 2 - 0.3), 0.08, 2.4, 0.8, 5),
    comp: L => He(L, -5.5, 1.5, Ve(L) * 1.2, Ve(L) * (k_on / 2 - 0.3), 0, 3.4, 1, 7),
    rmp: L => He(L, k_pa, 2.3, 0, k_on, 0.02, 4, 1, 7),
    div: L => He(L, -6, 2.3, Ve(L) * 1.2, Ve(L) * (k_on / 2 - 0.2), 0.02, 5, 1, 8),
    neb: L => He(L, -6, 4, Ve(L) * 1.2, Ve(L) * (k_on / 2 - 0.2), -0.12, 4.4, 1, 8),
    pis: L => He(L, -6, 1.7, Ve(L) * 1.2, Ve(L) * (k_on / 2 - 0.2), 0.05, 4, 1, 8),
    tub: L => He(L, -5, 0.95, 0, k_on, -0.55, 1.7, 0.6, 3),
    res: L => He(L, -6.6, 0.95, 0, k_on, -0.55, 1.7, 0.6, 3),
    valv: L => He(L, -8.2, 0.95, 0, k_on, -0.55, 1.7, 0.6, 3),
    gra: L => He(L, -10.9, 0.9, 0, k_on, -0.55, 1.7, 0.6, 3),
    chi: L => He(L, -11.6, 0.95, 0, k_on, -0.55, 1.7, 0.6, 3),
    long: L => He(L, -9.2, 1, 0, k_on, -0.55, 1.7, 0.6, 3),
    card: L => He(L, 0.9, 0.75, 0, k_on, -0.55, 1.7, 0.6, 3),
    dif: L => He(L, 0.1, 0.75, 0, k_on, -0.55, 1.7, 0.6, 3),
    cxm: L => He(L, 1.9, 0.8, 0, k_on, -0.55, 1.7, 0.6, 3),
    esc: L => He(L, 1.4, 0.75, 0, k_on, -0.55, 1.7, 0.6, 3),
    mfl: L => He(L, 0.3, 0.75, 0, k_on, -0.55, 1.7, 0.6, 3),
    mang: L => He(L, k_mi + 0.3, 1.45, 0, Ve(L) * (k_on / 2 - 0.1), 0.18, 1.9),
    pino: L => He(L, 0, 1.18, 0, Ve(L) * (k_on / 2 + 0.2), -0.02, 1.9),
    pe: L => He(L, -2.35, 0.75, Ve(L) * 0.7, Ve(L) * (k_on / 2 - 0.3), 0.14, 1.9),
    luz: L => He(L, k_pa, 1.15, 0, k_on, 0.08, 2.4),
    frio: L => He(L, k_mi + 0.3, 3.2, 0, Ve(L) * (k_on / 2 - 0.35), -0.12, 3.4, 1, 5),
    borr: L => He(L, k_pa, 2.3, 0, k_on - 0.2, -0.05, 3.4, 1, 5),
    enc: L => He(L, -5, 2.6, 0, (Ve(L) * k_on) / 2, 0.02, 5, 1, 7),
    tmp: L => He(L, -5, 1.6, Ve(L) * 1.2, Ve(L) * (k_on / 2 - 0.3), 0.05, 3, 1, 7),
    cor: L => He(L, -5, 2.1, Ve(L) * 1.2, Ve(L) * (k_on / 2 - 0.3), 0.02, 4.4, 1, 7),
    est: L => He(L, -5, 1.45, Ve(L) * 1.2, Ve(L) * (k_on / 2 - 0.35), 0.06, 2.2, 1, 6),
    val: L => He(L, -6.9, 0.95, 0.8, k_on / 2 - 0.3, 0.06, 2, 0.7, 5),
    ved: L => He(L, -6.2, 3.2, 0, (Ve(L) * k_on) / 2, 0.05, 4.2, 1, 7),
    cil: L => He(L, 0.2, 2.2, 0, Ve(L) * (k_on / 2 - 0.2), 0, 3.4, 1, 6),
    tra: L => He(L, k_pa, 2.2, 0, k_on - 0.3, 0, 3.4, 1, 6),
  };
  function _e(L) {
    let se = u().vg[L],
      ee = Ve(L),
      ke = ge(
        L,
        'Frente da carreta',
        ['mang', 'pino', 'pe'],
        () => He(L, -0.9, 1.1, 0, ee * (k_on / 2 - 0.1), 0.12, 4, 1, 6),
        () => _e(L),
        '<button id="al" class="l" style="text-align:left;line-height:1.15;padding:5px 10px;font-size:14px"><b>Alinhar os eixos</b><br><small>Trena no pino-rei</small></button><button id="te" class="a w">Encher o ar e testar o freio</button>',
      );
    o({ ...ke, al: () => qe(L), te: () => Ce(L) });
  }
  let D = L =>
    o(
      ge(
        L,
        'Traseira',
        ['luz'],
        () => Fe(L, 'luz'),
        () => D(L),
      ),
    );
  function Se(L) {
    let se = u().vg[L],
      ee = Ve(L);
    o(
      ge(
        L,
        k_no[se.tipo].n,
        Object.keys(PECAS_TIPO[se.tipo]),
        () => He(L, se.cj ? k_xl(se) + (k_Bf[se.mod][2] + k_Bf[se.mod][3]) / 2 : -5.4, 1.9, 0, (ee * k_on) / 2, 0.02, 6, 1, 8),
        () => Se(L),
      ),
    );
  }
  let ie = () => t.PES.P.h < 1,
    ce = L => {
      for (let se of k_tA) L.g[se] == null && (L.g[se] = 0.6 + k_Sn() * 0.38);
      if (L.sc || L.semCav) {
        for (let ee of k_Df) delete L.g[ee];
        let se = ee => !k_Df.includes(ee.slice(2));
        ((L.culpa = L.culpa.filter(se)), (L.ext = L.ext.filter(se)), L.culpa.length || ((L.g.tub = 0.12), L.culpa.push('g.tub')));
      } else for (let se of k_Df) L.g[se] == null && !(L.cj && se == 'mfl') && (L.g[se] = 0.6 + k_Sn() * 0.38);
    };
  function W(L) {
    if (!ie()) {
      s('Isso \xE9 por baixo. Des\xE7a na vala pela escada atr\xE1s do ve\xEDculo.', 5);
      return;
    }
    let se = Ne(L);
    if (se.cj)
      return o(
        ge(
          L,
          'Por baixo do caminh\xE3o',
          [...k_tA, ...k_Df].filter(ee => se.g[ee] != null),
          () => He(L, k_xl(se) - 1.4, 0.9, 0, k_on, -0.5, 2.1, 0.6, 3),
          () => W(L),
        ),
      );
    o(
      ge(
        L,
        'Por baixo da carreta',
        k_tA.filter(ee => se.g[ee] != null),
        () => He(L, -7.6, 0.95, 0, k_on, -0.5, 2.1, 0.6, 3),
        () => W(L),
      ),
    );
  }
  function z(L) {
    if (!ie()) {
      s('Isso \xE9 por baixo. Des\xE7a na vala e ande at\xE9 debaixo do cavalo.', 5);
      return;
    }
    let se = Ne(L);
    o(
      ge(
        L,
        'Por baixo do cavalo',
        k_Df.filter(ee => se.g[ee] != null),
        () => He(L, 0.9, 0.75, 0, k_on, -0.5, 2.1, 0.6, 3),
        () => z(L),
      ),
    );
  }
  function ye(L) {
    let se = Ne(L),
      ee = se.lan || (se.lan = { a: 0, g: 0 });
    (He(L, (se.cj ? k_xl(se) + k_Bf[se.mod][2] : k_pa) + 3, 3.6, 0, k_on + 0.5, 0.12, 11, 4, 18),
      r('Tubo de descarga', k_no[se.tipo].n, t.casa),
      i(
        gt(
          'Levante e gire o tubo. Se ele arria sozinho, \xE9 o cilindro. Se gira aos trancos, \xE9 a coroa. Se tudo fica lento, \xE9 bomba ou mangueira.',
        ) +
          '<div class="g2"><button id="up" class="p big">Levantar</button><button id="dn" class="p big">Baixar</button><button id="ge" class="l big">Girar \xE0 esquerda</button><button id="gd" class="l big">Girar \xE0 direita</button></div><div class="pe"><button id="rc" class="a w">Recolher o tubo</button></div>',
      ));
    let ke = ae => {
      if (ee.a < 0.1) {
        s('Levante o tubo antes de girar.', 3);
        return;
      }
      ((ee.g = k_fs(ee.g + ae * 0.35, -1.75, 1.75)),
        l('torque'),
        se.g.giro < 0.5
          ? s('Gira aos trancos. Confira a coroa de giro.', 5)
          : se.g.hid < 0.5 && s('Est\xE1 lento demais. Confira a bomba e as mangueiras.', 5));
    };
    o({
      up() {
        ((ee.a = k_fs(ee.a + 0.15, 0, 0.75)),
          l('torque'),
          se.g.lcil < 0.5
            ? s('O tubo sobe e vai arriando sozinho. Confira o cilindro de eleva\xE7\xE3o.', 5)
            : se.g.hid < 0.5 && s('Est\xE1 lento demais. Confira a bomba e as mangueiras.', 5));
      },
      dn() {
        ee.a = k_fs(ee.a - 0.15, 0, 0.75);
      },
      ge: () => ke(1),
      gd: () => ke(-1),
      rc() {
        ((ee.a = 0), (ee.g = 0));
      },
    });
  }
  function be() {
    let L = t.boxLan();
    if (!L) return;
    (t.modo('lista'),
      r('Tubo de descarga', 'Caminh\xE3o graneleiro de ra\xE7\xE3o', t.casa),
      i(
        gt('No caminh\xE3o o tubo \xE9 igual ao da carreta: sobe pelo cilindro e gira na coroa.') +
          '<div class="g2"><button id="up" class="p big">Levantar</button><button id="dn" class="p big">Baixar</button><button id="ge" class="l big">Girar \xE0 esquerda</button><button id="gd" class="l big">Girar \xE0 direita</button></div><div class="pe"><button id="rc" class="a w">Recolher o tubo</button></div>',
      ));
    let se = ee => {
      if (L.a < 0.1) {
        s('Levante o tubo antes de girar.', 3);
        return;
      }
      ((L.g = k_fs(L.g + ee * 0.35, -1.75, 1.75)), l('torque'));
    };
    o({
      up() {
        ((L.a = k_fs(L.a + 0.15, 0, 0.75)), l('torque'));
      },
      dn() {
        L.a = k_fs(L.a - 0.15, 0, 0.75);
      },
      ge: () => se(1),
      gd: () => se(-1),
      rc() {
        ((L.a = 0), (L.g = 0));
      },
    });
  }
  let Fe = (L, se) => {
    if (L == k_y1) {
      let ke = t.boxUb();
      return He(L, k_fs((k_eL[se] || 0) * t.boxLen(), -3.4, 2.5), ke && ke.alto ? 0.78 : 0.42, 0, k_on, -0.5, 1.5, 0.5, 2.6);
    }
    let ee = u().vg[L];
    if (ee && ee.cj) {
      let ke = k_xl(ee),
        ae = k_Bf[ee.mod],
        je = k_SI[ee.mod],
        we = Ve(L),
        De = (je[0] + je[1]) / 2,
        $e = {
          tub: De,
          res: De - 0.9,
          valv: je[1] + 1.1,
          gra: je[1] - 0.45,
          chi: je[1] - 1.3,
          long: De + 0.6,
          card: De - 0.3,
          dif: je[1],
          cxm: je[0] - 1.9,
          esc: je[0] - 2.7,
          mfl: je[1] + 0.55,
        };
      if ($e[se] != null) return He(L, ke + $e[se], 0.8, 0, k_on, -0.55, 1.7, 0.6, 3);
      let Xe = ke + ae[2],
        Je = ke + (ae[2] + ae[3]) / 2;
      switch (se) {
        case 'ros':
          return He(L, Xe + 2, 4.3, 0, k_on, 0.02, 4, 1, 8);
        case 'lcil':
          return He(L, Xe + 1.6, 4.1, we * 0.6, we * (k_on / 2 + 0.5), 0.05, 3, 1, 7);
        case 'giro':
          return He(L, Xe + 0.55, 1.85, 0, k_on, 0.08, 2.4, 0.8, 5);
        case 'hid':
          return He(L, ke + ae[3] - 0.4, 1, we * 1.1, we * (k_on / 2 - 0.3), 0.08, 2.4, 0.8, 5);
        case 'comp':
          return He(L, Je, 1.5, we * 1.2, we * (k_on / 2 - 0.3), 0, 3.4, 1, 7);
        case 'luz':
          return He(L, ke + ae[1], 1.05, 0, k_on, 0.08, 2.4);
        case 'bpt':
        case 'rmp':
        case 'borr':
          return He(L, Xe, 2.2, 0, k_on, 0.02, 4, 1, 7);
        case 'frio':
          return He(L, ke + ae[3] + 0.3, 3.2, 0, we * (k_on / 2 - 0.35), -0.12, 3.4, 1, 5);
        default:
          return He(L, Je, 1.7, we * 1.2, we * (k_on / 2 - 0.3), 0.03, 4.6, 1, 8);
      }
    }
    Pe[se](L);
  };
  function Ze() {
    let L = t.boxUb();
    if (!L) return t.casa();
    if (!ie()) {
      s('Isso \xE9 por baixo. Des\xE7a na vala pela escada atr\xE1s do ve\xEDculo.', 5);
      return;
    }
    (Ne(k_y1),
      o(ge(k_y1, 'Por baixo, pela vala', Object.keys(L.g), () => He(k_y1, -0.3, L.alto ? 0.78 : 0.42, 0, k_on, -0.5, 2, 0.6, 3), Ze)));
  }
  function We(L, se, ee) {
    let ke = Ne(L),
      ae = PECAS_CHASSI[se] || PECAS_TIPO[ke.tipo][se],
      je = 'g.' + se,
      we = ke.g[se],
      De = ke.vi[je],
      $e = ne(ae.pr),
      Xe = we >= 0.5;
    (Fe(L, se),
      r(ae.n, k_no[ke.tipo].n, ee),
      se == 'luz' && (d.luz = De ? 1 : 0),
      i(
        `<h2>${ae.n}</h2><p>${ae.d}</p>${
          De
            ? ae
                .ler(we)
                .map((Je, lt) => pe(Je[0], Je[1], lt ? null : Xe))
                .join('') + pe('Estado', te(we), Xe)
            : pe('Estado', 'N\xE3o conferido')
        }<div class="pe g2">${De ? (Xe ? '<button id="vr" class="p w big">Ver o resto</button>' : ae.k && !f(ae.k) ? '<button id="ob" class="a w big">Precisa do kit de refrigera\xE7\xE3o</button>' : `<button id="fx" class="p w big">${ae.fx}, ${c($e)}</button>`) : `<button id="ex" class="p w big">${ae.ex}</button>`}</div>`,
      ),
      o({
        vr: ee,
        ob: Tn,
        ex: () =>
          ue(ae.n, ae.d, `Segure: ${ae.ex.toLowerCase()}`, ae.dur, () => {
            ((ke.vi[je] = 1), se == 'luz' && (d.luz = 1), l(Xe ? 'torque' : se == 'mang' ? 'spray' : 'pancada'), t.guarda(), We(L, se, ee));
          }),
        fx() {
          if (!Ue(ke, $e)) return;
          let Je = () => {
            ((ke.g[se] = 1), l('encaixa'), Te(L), t.guarda(), s(`${ae.n}: servi\xE7o feito.`, 2.5), We(L, se, ee));
          };
          ue(ae.fx, 'Tire a pe\xE7a velha e ponha a nova.', 'Segure para trocar', 2, () => (ae.ap ? t.aperta2(ae.fx, ae.ap, Je) : Je()), 1);
        },
      }));
  }
  function qe(L) {
    let se = Ne(L),
      ee = se.vi.al,
      ke = Ve(L);
    if ((He(L, -6, 0.8, ke * 0.6, ke * (k_on / 2 + 0.15), 0.16, 6, 2, 9), r('Alinhar os eixos', k_no[se.tipo].n, () => _e(L)), !ee)) {
      ue(
        'Medir os eixos',
        'Trena do pino-rei at\xE9 a ponta de cada eixo, dos dois lados. A diferen\xE7a n\xE3o pode passar de 3 mm.',
        'Segure para medir',
        1.8,
        () => {
          ((se.vi.al = 1), l('torque'), t.guarda(), qe(L));
        },
      );
      return;
    }
    i(
      `<h2>Do pino-rei ao cubo</h2><table>${se.al
        .map((je, we) => {
          let De = Math.round(-k_qo[we] * 1e3);
          return `<tr><td>Eixo ${we + 1}</td><td>${De.toLocaleString('pt-BR')} e ${(De + je).toLocaleString('pt-BR')} mm <span class="${Math.abs(je) <= 3 ? 'ok' : 'no'}">${Math.abs(je)} mm</span></td></tr>`;
        })
        .join(
          '',
        )}</table>${se.al.map((je, we) => (Math.abs(je) > 3 ? `<button id="c${we}" class="p big" style="width:100%;margin-top:10px">Corrigir o eixo ${we + 1}</button>` : '')).join('') || '<button id="vr" class="p big">Eixos no esquadro</button>'}`,
    );
    let ae = { vr: () => _e(L) };
    ([0, 1, 2].forEach(
      je =>
        (ae['c' + je] = () =>
          t.aperta2(`Eixo ${je + 1}`, 'Gire o bra\xE7o tensor at\xE9 os dois lados darem a mesma medida.', () => {
            ((se.al[je] = Math.round((k_Sn() - 0.5) * 3)), t.guarda(), s('Eixo no esquadro.', 2), qe(L));
          })),
    ),
      o(ae));
  }
  function Ce(L) {
    let se = Ne(L),
      ee = P(se);
    if (ee) {
      s(`Falta fechar o eixo ${+ee[0] + 1}, ${k_Wu[ee[1]]}.`, 4);
      return;
    }
    let ke = ae => {
      let je = se.e[ae];
      return Math.round(
        k_fs(
          Math.min(je.lona < 0.5 ? 0.45 + je.lona * 0.5 : 1, je.tamb < 0.5 ? 0.72 : 1, je.cui < 0.5 ? 0.42 : 1, je.cat < 0.5 ? 0.55 : 1) *
            (92 + (ae.charCodeAt(0) % 3) * 2 - (ae[1] == 'd' ? 2 : 0)),
          10,
          99,
        ),
      );
    };
    (r('Teste de freio', k_no[se.tipo].n, () => _e(L)),
      ue('Teste de freio', 'Encha os reservat\xF3rios e pise no freio.', 'Segure para encher o ar', 1.9, () => {
        let ae = se.g.mang < 0.5 || Object.values(se.e).some(je => je.cui < 0.5);
        (l(ae ? 'spray' : 'torque'),
          i(
            `<h2>Freio por roda</h2>${pe('Press\xE3o do ar', ae ? 'Cai sozinha' : 'Segura em 8 bar', !ae)}<table><tr><td>Eixo</td><td>Esquerdo e direito</td></tr>${[
              0, 1, 2,
            ]
              .map(je => {
                let we = ke(je + 'e'),
                  De = ke(je + 'd');
                return `<tr><td>${je + 1}</td><td><span class="${we > 75 ? 'ok' : 'no'}">${we}%</span> e <span class="${De > 75 ? 'ok' : 'no'}">${De}%</span></td></tr>`;
              })
              .join('')}</table><button id="vr" class="p big">Voltar</button>`,
          ),
          o({ vr: () => _e(L) }));
      }));
  }
  function tt(L) {
    let se = u(),
      ee = se.fila[L];
    if (!ee) return t.casa();
    (t.modo('lista'), r(ee.cli, re(ee), t.casa));
    let ke = se.vg.findIndex(je => !je),
      ae = ee.cav && t.cavaloOk();
    (i(
      `<h2>${k_no[ee.tipo].n}</h2><p>\u201C${ee.fala}\u201D</p>${ae ? '<p>\u201CO cavalo tamb\xE9m pede oficina. Ele entra na vaga l\xE1 dentro e a carreta fica aqui fora.\u201D</p>' : ''}${pe('Paga', c(ee.pay))}<div class="pe g2"><button id="nao" class="l big">Dispensar</button><button id="sim" class="p big">Pegar o servi\xE7o</button></div>`,
    ),
      o({
        nao() {
          (se.fila.splice(L, 1), me(), t.casa());
        },
        sim() {
          if (ke < 0) {
            s('As dez vagas est\xE3o ocupadas. Entregue um servi\xE7o primeiro.', 5);
            return;
          }
          ve(ee, je => {
            (se.fila.splice(se.fila.indexOf(ee), 1), (se.vg[je] = ee), (t.S.m += ee.sinal));
            let we = ae ? t.cavalo(ee) : null;
            (we && ((ee.eng = 0), (ee.dst = ee.tipo == 'fria' ? 2 : k_Sn() < 0.5 ? 0 : 1)), me(), l('buzina', { tipo: 'sc113' }), t.casa());
            let De = k_gi[je];
            (t.PES.chega(De.x + 5.1, De.z - 2.1, Math.atan2(2.1, -5.1), 1),
              (t.PES.P.pit = 0.02),
              s(
                we
                  ? `${ee.cli} desengatou. A carreta ficou na vaga ${je + 1} e o cavalo entrou na oficina. Tem servi\xE7o nos dois.`
                  : `${ee.cli} encostou ${ee.cj ? 'o caminh\xE3o' : 'a carreta'} na vaga ${je + 1} e deixou ${c(ee.sinal)} de sinal.`,
                we ? 9 : 5,
              ));
          });
        },
      }));
  }
  function ft(L) {
    let se = u(),
      ee = se.vg.findIndex(ae => !ae);
    if (ee < 0 || k_Sn() > 0.8) return -1;
    let ke = Q();
    return (
      (ke.mod = L.mod),
      (ke.cor = L.cor),
      (ke.liv = L.mod == 's113' ? 1 : 0),
      (ke.cli = L.ped.cli),
      (ke.sc = L.id),
      (ke.cav = 0),
      (ke.eng = 0),
      (ke.dst = ke.tipo == 'fria' ? 2 : k_Sn() < 0.5 ? 0 : 1),
      (se.vg[ee] = ke),
      (t.S.m += ke.sinal),
      ee
    );
  }
  function Rt(L) {
    let se = u(),
      ee = se.vg[L];
    if (ee.meu) {
      (t.modo('lista'),
        r(ee.semCav ? 'Sua carreta' : 'Seu conjunto', `${ee.semCav ? '' : ut(ee.mod) + ' com '}${k_no[ee.tipo].n.toLowerCase()}`, t.casa));
      let ae = [
          ...Object.keys(ee.g)
            .filter(we => ee.g[we] < 0.5)
            .map(we => 'g.' + we),
          ...Object.keys(ee.e).flatMap(we =>
            Object.keys(ee.e[we])
              .filter(De => ee.e[we][De] < 0.5)
              .map(De => we + '.' + De),
          ),
        ],
        je = Math.max(
          Math.round((ee.custo * 0.5) / 100) * 100,
          Math.round((ee.custo * (1.5 - ae.length * 0.2) + ee.gasto * 0.6) / 100) * 100,
        );
      (i(
        gt(
          ae.length
            ? `Ainda tem ${ae.length} defeito${ae.length > 1 ? 's' : ''}, e cada um derruba o pre\xE7o. Comece por ${F(ee, ae[0]).toLowerCase()}.`
            : 'Est\xE1 inteiro. \xC9 a hora de vender.',
        ) +
          pe('Pagou', c(ee.custo)) +
          pe('Gasto em pe\xE7as', c(ee.gasto)) +
          pe('Vale hoje', c(je), je > ee.custo + ee.gasto) +
          '<div class="pe g2"><button id="nao" class="l big">Voltar</button><button id="vd" class="a big">Vender</button></div>',
      ),
        o({
          nao: t.casa,
          vd() {
            ((t.S.m += je), (se.vg[L] = null), l('moeda'), q(), t.guarda(), t.casa(), s(`Vendido por ${c(je)}.`, 5));
          },
        }));
      return;
    }
    (t.modo('lista'), r(ee.sc ? 'Ajudante de ' + ee.cli : ee.cli, re(ee), t.casa));
    let ke = Object.keys(ee.vi).filter(ae => ae != 'al' && Z(ee, ae) < 0.5);
    (i(
      `${gt(Ht(ee))}<p>\u201C${ee.fala}\u201D</p>${pe('Combinado', c(ee.pay))}${pe('Gasto em pe\xE7as', c(ee.gasto))}${ke.map(ae => pe(F(ee, ae), 'Trocar', 0)).join('')}${ee.mec ? pe((En(ee.mec) || { n: 'Mec\xE2nico' }).n, ee.feito ? 'Terminou' : Math.round(ee.pg * 100) + '% feito', ee.feito ? 1 : null) : '<div class="pe"><button id="mc" class="p w">Passar para um mec\xE2nico</button></div>'}<div class="pe g2"><button id="nao" class="l big">Voltar ao servi\xE7o</button><button id="sim" class="a big">Entregar</button></div>`,
    ),
      o({ nao: t.casa, sim: () => St(L), mc: () => Ea(L) }));
  }
  function St(L) {
    let se = u(),
      ee = se.vg[L],
      ke = P(ee);
    if (ke) {
      s(`Falta fechar o eixo ${+ke[0] + 1}, ${k_Wu[ke[1]]}: ponha as rodas e baixe.`, 5);
      return;
    }
    if (de(ee)) {
      s('O cavalo ainda est\xE1 na oficina. Termine o servi\xE7o dele e entregue l\xE1 dentro primeiro.', 6);
      return;
    }
    engataPronto(ee);
    if (!Y(ee)) {
      s('Falta engatar o cavalo. V\xE1 at\xE9 a frente da carreta.', 6);
      return;
    }
    if (ee.culpa.filter(je => Z(ee, je) < 0.5).length) {
      (r('Entrega', '', t.casa),
        i(
          `<h2>${ee.cli} n\xE3o aceitou</h2><p>\u201CDei a volta no p\xE1tio e o problema continua.\u201D</p><button id="z2" class="x" style="width:100%;margin-top:10px">Desistir da carreta</button><button id="z1" class="p big">Continuar o servi\xE7o</button>`,
        ),
        l('erro'));
      let je = 0;
      o({
        z1: t.casa,
        z2(we) {
          if (!je) {
            ((je = 1), (we.textContent = 'Devolver o sinal e desistir?'));
            return;
          }
          ((t.S.fama = Math.max(0, t.S.fama - 1)), (t.S.m -= Math.max(0, ee.sinal - ee.gasto)), (se.vg[L] = null), t.casa());
        },
      });
      return;
    }
    if (ee.sc) {
      let je = { ...fe[ee.dst || 0], pi: ee.dst || 0, cli: ee.cli };
      (r('Entrega', k_no[ee.tipo].n, t.casa),
        i(
          `<h2>Quem leva o conjunto?</h2><p>\u201CO ${ee.cli} foi na frente de carona e espera no ${je.nome}, ${je.txt}. Se voc\xEA levar, ele paga o frete.\u201D</p>${pe('Frete da entrega', c(je.frete))}<div class="pe g2"><button id="aj" class="l big">O ajudante leva</button><button id="eu" class="p big">Eu levo</button></div>`,
        ),
        o({ aj: () => Nt(L, 0), eu: () => t.leva(L, je) }));
      return;
    }
    Nt(L, 0);
  }
  // conta da entrega de uma vaga, sem mexer em nada
  function contaVaga(ke, se) {
    let ae = ke.ext.filter(Xe => Z(ke, Xe) >= 0.5),
      je = ae.reduce(
        (Xe, Je) =>
          Xe +
          Math.round(
            ((Je[0] == 'g' ? PECAS_CHASSI[Je.slice(2)] || PECAS_TIPO[ke.tipo][Je.slice(2)] : PECAS_RODA[Je.slice(3)]).pr * 1.5 + 90) / 10,
          ) *
            10,
        0,
      ),
      we = ae.length == ke.ext.length ? 3 : ae.length ? 2 : ke.ext.length > 1 ? 1 : 2,
      De = Math.round((ke.pay * (we == 3 ? 1.1 : 1)) / 10) * 10,
      $e = ke.mec ? Math.round((De * (En(ke.mec) || { pc: 0.3 }).pc) / 5) * 5 : 0;
    return { ae, je, we, De, $e, m: De - ke.sinal + je + se - $e };
  }
  // fecha o serviço da vaga: dinheiro, fama e vaga livre
  function fechaVaga(L, se) {
    let ee = u(),
      ke = ee.vg[L],
      k = contaVaga(ke, se);
    ((t.S.m += k.m), (t.S.fama += k.we), t.S.feitos++, ee.n++, (ee.vg[L] = null), q());
    return k;
  }
  // vaga que o mecânico terminou: cavalo ainda no box segura a carreta
  let prontoVaga = ke => ke && ke.mec && ke.feito && !P(ke) && !ke.culpa.some(je => Z(ke, je) < 0.5);
  // quem fez o serviço também engata o cavalo
  let engataPronto = ke => ke.mec && ke.feito && !de(ke) && !Y(ke) && (ke.eng = 3);
  function Nt(L, se) {
    let ke = u().vg[L];
    if (!ke) return t.casa();
    t.modo('lista');
    let { ae, je, we, De, $e } = fechaVaga(L, se);
    (l(we > 1 ? 'vitoria' : 'moeda'),
      t.guarda(),
      r('Entrega', k_no[ke.tipo].n, null),
      i(
        `<h2>${'\u2605'.repeat(we)}${'\u2606'.repeat(3 - we)} ${ke.cli}</h2><p>\u201C${se ? 'Chegou inteiro. Valeu por trazer at\xE9 aqui, eu te deixo de volta na oficina. ' : ''}${we == 3 ? 'Agora eu des\xE7o a serra tranquilo.' : we == 2 ? 'Ficou bom. J\xE1 vou carregar.' : 'Resolveu. Mas passa um olho nas outras rodas da pr\xF3xima vez.'}\u201D</p>${ke.culpa.map(Xe => pe(F(ke, Xe), 'Certo', 1)).join('')}${ke.ext.map(Xe => pe(Z(ke, Xe) >= 0.5 ? F(ke, Xe) : 'Passou um desgaste', Z(ke, Xe) >= 0.5 ? 'Achado extra' : 'N\xE3o visto', Z(ke, Xe) >= 0.5)).join('')}${se ? pe('Frete da entrega', c(se), 1) : ''}${$e ? pe('M\xE3o de obra de ' + (En(ke.mec) || { n: 'mec\xE2nico' }).n, '\u2212 ' + c($e)) : ''}<div class="ln" style="font-size:18px;margin-top:6px"><span>Pagamento, j\xE1 com o sinal</span><b>${c(De + je + se - $e)}</b></div><button id="ok" class="p big" style="width:100%">Pr\xF3xima</button>`,
      ),
      o({ ok: t.casa }));
  }
  let rn = [
    [
      'Dar r\xE9 e travar o pino-rei',
      'Alinhe o cavalo com a carreta e d\xEA r\xE9 devagar, at\xE9 a quinta roda abra\xE7ar o pino-rei e a trava fechar.',
      'Segure: dar r\xE9',
      1.8,
      'pancada',
    ],
    [
      'Ligar as mangueiras e o cabo',
      'M\xE3o de amigo vermelha e azul nos engates de ar, e o cabo das lanternas na tomada.',
      'Segure: ligar',
      1.1,
      'encaixa',
    ],
    ['Recolher o p\xE9 de apoio', 'Gire a manivela at\xE9 as sapatas sa\xEDrem do ch\xE3o.', 'Segure: girar a manivela', 1.5, 'torque'],
  ];
  function Lt(L) {
    let se = Ne(L),
      ee = Ve(L),
      ke = se.eng || 0;
    (t.seg(null),
      He(L, ke ? 0.3 : 1.6, 1.3, 0, ee * (k_on / 2 - 0.3), 0.14, ke ? 4.2 : 6.5, 1, 9),
      r('Engatar o cavalo', `${k_no[se.tipo].n} de ${se.cli}`, t.casa));
    let ae = rn[ke];
    (i(
      rn.map((je, we) => pe(je[0], we < ke ? 'Feito' : we == ke ? 'Agora' : 'Depois', we < ke ? 1 : null)).join('') +
        (ae
          ? `<div class="pe"><button id="ex" class="p w big">${ae[0]}</button></div>`
          : '<p>Conjunto engatado. Fale com o ajudante para entregar.</p><div class="pe"><button id="vr" class="p w big">Pronto</button></div>'),
    ),
      o({
        vr: t.casa,
        ex: () =>
          ue(ae[0], ae[1], ae[2], ae[3], () => {
            ((se.eng = ke + 1), l(ae[4]), q(), t.guarda(), Lt(L));
          }),
      }));
  }
  let Bn = [
      'Baixinho',
      'Chico Solda',
      'Nen\xEA',
      'Miro',
      'Tatu',
      'Bigode',
      'Maneco',
      'P\xE9 de Chumbo',
      'Fa\xEDsca',
      'Juca Torno',
      'Man\xE9 Rebite',
      'Ti\xE3o Macaco',
    ],
    En = L => u().mec.find(se => se.id == L),
    Wn = L => (u().boxMec == L ? 99 : u().vg.findIndex(se => se && se.mec == L && !se.feito)),
    ot = L => '\u2605'.repeat(L) + '\u2606'.repeat(3 - L),
    gt = L => `<p class="nel"><b>Mestre Nelson:</b> ${L}</p>`,
    qt = (L, se) =>
      se.startsWith('al')
        ? { ex: 'Medir com a r\xE9gua de alinhamento', fx: 'Soltar os grampos e alinhar o eixo' }
        : se[0] == 'g'
          ? PECAS_CHASSI[se.slice(2)] || PECAS_TIPO[L.tipo][se.slice(2)]
          : PECAS_RODA[se.slice(3)],
    Ht = L => {
      if (L.mec && !L.feito) return `${(En(L.mec) || { n: 'O mec\xE2nico' }).n} est\xE1 nessa carreta. Pegue outra vaga enquanto isso.`;
      if (L.sc && L.eng != null && L.eng < 3 && !de(L) && !(L.mec && L.feito))
        return 'O cavalo j\xE1 saiu do box. V\xE1 at\xE9 a frente da carreta e engate: pino-rei, mangueiras e p\xE9 de apoio, nessa ordem.';
      let se = L.culpa.filter(ae => Z(L, ae) < 0.5);
      if (!se.length) return 'O que o cliente reclamou est\xE1 resolvido. Entregue, ou confira o resto: achado extra vale estrela.';
      let ee = se[0],
        ke = qt(L, ee) || {};
      return `Comece por ${F(L, ee).toLowerCase()}. ${ke.ex ? ke.ex + '. ' : ''}${ke.fx ? 'Se estiver ruim: ' + ke.fx.toLowerCase() + '.' : ''}${se.length > 1 ? ` Depois tem mais ${se.length - 1}.` : ''} Por baixo, des\xE7a na vala pela escada atr\xE1s da carreta.`;
    };
  function dt() {
    let L = u(),
      se = t.boxInfo();
    if (!se) return;
    (t.modo('lista'), r('Passar o servi\xE7o', `Box: ve\xEDculo de ${se.cli}`, t.casa));
    let ee = L.mec.filter(ae => Wn(ae.id) < 0),
      ke = {};
    (i(
      gt('Pode passar com o motor aberto ou com pe\xE7a tirada. Ele monta tudo, troca o que precisa e voc\xEA s\xF3 entrega.') +
        (ee.length
          ? ee
              .map(
                ae => (
                  (ke['m' + ae.id] = () => {
                    ((L.boxMec = ae.id), t.boxPassa(ae), q(), t.casa());
                  }),
                  `<div class="it"><div><b>${ae.n} ${ot(ae.niv)}</b><small>Fica com ${Math.round(ae.pc * 100)}% do servi\xE7o \xB7 uns ${Math.ceil(t.boxDur(ae) / 60)} min</small></div><button id="m${ae.id}" class="p">Passar</button></div>`
                ),
              )
              .join('')
          : '<p>Todos os mec\xE2nicos est\xE3o ocupados.</p>'),
    ),
      o(ke));
  }
  let yn = (L, se) => Math.round((75 + L.culpa.length * 40) * (1.3 - se.niv * 0.18)),
    oa = (L, se) => {
      se.startsWith('al') ? (L.al[se[2]] = 0) : se[0] == 'g' ? (L.g[se.slice(2)] = 1) : (L.e[se.slice(0, 2)][se.slice(3)] = 1);
    };
  function Dn(L, se) {
    let ee = u(),
      ke = ee.vg[L],
      ae = En(se);
    ((ke.mec = se),
      (ke.pg = 0),
      (ke.dur = yn(ke, ae)),
      (ke.feito = 0),
      l('torque'),
      t.guarda(),
      t.casa(),
      s(`${ae.n} pegou o servi\xE7o da vaga ${L + 1}. Deve levar uns ${Math.ceil(ke.dur / 60)} min.`, 6));
  }
  function Ua(L) {
    let se = u(),
      ee = se.vg[L],
      ke = En(ee.mec) || { n: 'O mec\xE2nico', niv: 1 };
    for (let ae in ee.st) ee.st[ae].l = ee.st[ae].ro = ee.st[ae].ta = 0;
    for (let ae of ee.culpa) oa(ee, ae);
    for (let ae of ee.ext) k_Sn() < 0.2 + ke.niv * 0.24 && oa(ee, ae);
    ((ee.gasto += Math.round((ee.pay * 0.12) / 5) * 5),
      (ee.feito = 1),
      (ee.pg = 1),
      Vn(b[L]),
      l('vitoria'),
      s(`${ke.n} terminou o servi\xE7o da vaga ${L + 1}. Toque em Prontos para despachar.`, 7),
      q(),
      t.guarda());
  }
  function Ea(L) {
    let se = u(),
      ee = se.vg[L];
    (t.modo('lista'), r('Passar o servi\xE7o', `Vaga ${L + 1}: ${k_no[ee.tipo].n.toLowerCase()} de ${ee.cli}`, () => Rt(L)));
    let ke = se.mec.filter(je => Wn(je.id) < 0),
      ae = {};
    (i(
      gt('Pode passar com roda fora ou eixo aberto. Ele fecha tudo e termina.') +
        (ke.length
          ? ke
              .map(
                je => (
                  (ae['m' + je.id] = () => Dn(L, je.id)),
                  `<div class="it"><div><b>${je.n} ${ot(je.niv)}</b><small>Fica com ${Math.round(je.pc * 100)}% do servi\xE7o \xB7 uns ${Math.ceil(yn(ee, je) / 60)} min</small></div><button id="m${je.id}" class="p">Passar</button></div>`
                ),
              )
              .join('')
          : '<p>Todos os mec\xE2nicos est\xE3o ocupados. Contrate mais gente no quadro de servi\xE7os, no escrit\xF3rio do pavilh\xE3o.</p>'),
    ),
      o(ae));
  }
  function Gn() {
    let L = u();
    if ((t.modo('lista'), r('Equipe', 'Mec\xE2nicos do pavilh\xE3o', t.casa), L.cand.length < 3)) {
      let ee = [...L.mec, ...L.cand].map(ke => ke.n);
      for (; L.cand.length < 3;) {
        let ke = k_ci(Bn.filter(je => !ee.includes(je)));
        if (!ke) break;
        ee.push(ke);
        let ae = 1 + ((k_Sn() * 3) | 0);
        L.cand.push({ id: L.mu++, n: ke, niv: ae, pc: 0.24 + ae * 0.05, taxa: 500 + ae * 450 });
      }
    }
    let se = {};
    (i(
      gt(
        'Passe as carretas simples para a equipe e fique com as dif\xEDceis. Quem tem mais estrela \xE9 mais r\xE1pido e acha mais defeito escondido.',
      ) +
        '<h2>Na casa</h2>' +
        L.mec
          .map(ee => {
            let ke = Wn(ee.id),
              ae = ke == 99 && (t.boxInfo() || { cli: 'cliente', pg: 0 }),
              je = ae ? { cli: ae.cli, pg: ae.pg } : ke >= 0 && L.vg[ke];
            return (
              ke < 0 &&
                (se['d' + ee.id] = () => {
                  if (L.mec.length < 2) {
                    s('Fique com pelo menos um mec\xE2nico.', 4);
                    return;
                  }
                  ((L.mec = L.mec.filter(we => we.id != ee.id)), q(), t.guarda(), Gn());
                }),
              `<div class="it"><div><b>${ee.n} ${ot(ee.niv)}</b><small>${ae ? `Box: ${Math.round(je.pg * 100)}% do ve\xEDculo de ${je.cli}` : je ? `Vaga ${ke + 1}: ${Math.round(je.pg * 100)}% da carreta de ${je.cli}` : 'Livre'} \xB7 fica com ${Math.round(ee.pc * 100)}%</small></div>${je ? '' : `<button id="d${ee.id}" class="l">Dispensar</button>`}</div>`
            );
          })
          .join('') +
        '<h2>Querem emprego</h2>' +
        (L.mec.length >= 8
          ? '<p>O pavilh\xE3o est\xE1 com a equipe cheia.</p>'
          : L.cand
              .map(
                ee => (
                  (se['c' + ee.id] = () => {
                    if (t.S.m < ee.taxa) {
                      s('Falta dinheiro para contratar.', 4);
                      return;
                    }
                    ((t.S.m -= ee.taxa),
                      (L.cand = L.cand.filter(ke => ke.id != ee.id)),
                      L.mec.push({ id: ee.id, n: ee.n, niv: ee.niv, pc: ee.pc }),
                      l('moeda'),
                      q(),
                      t.guarda(),
                      Gn());
                  }),
                  `<div class="it"><div><b>${ee.n} ${ot(ee.niv)}</b><small>Fica com ${Math.round(ee.pc * 100)}% de cada servi\xE7o</small></div><button id="c${ee.id}" class="p">Contratar ${c(ee.taxa)}</button></div>`
                ),
              )
              .join('')),
    ),
      o(se));
  }
  function Ie() {
    let L = k_x1('jacare', '#b0261b'),
      se = L.userData,
      ee = criaMalha(),
      ke = '#b0261b',
      ae = '#c9cdc9',
      je = se.height;
    ee.cx(3.9, 0.34, 2.34, ke, -1.55, 1.22, 0);
    for (let Xe of [-1, 1])
      (ee.cx(3.9, 0.5, 0.1, ke, -1.55, 1.6, Xe * 1.12),
        ee.cx(1.1, 0.62, 0.5, ae, -0.2, 0.82, Xe * 0.98),
        ee.cx(0.9, 0.5, 0.4, ae, -2.6, 0.78, Xe * 1),
        ee.osso([-0.2, 1.4, Xe * 0.75], [-3.7, 3.25, Xe * 0.22], 0.085, ke),
        ee.osso([-3, 1.4, Xe * 0.8], [-3.7, 3.25, Xe * 0.22], 0.06, ke));
    (ee.cx(0.3, 0.3, 0.6, ke, -3.7, 3.25, 0),
      ee.cil(0.32, 0.32, 1.1, '#3d484b', -0.55, 1.72, 0, k_on / 2, 0, 0, 14),
      ee.osso([-3.72, 3.2, 0], [-3.72, 1.25, 0], 0.022, '#22272a'),
      ee.cx(0.12, 0.3, 0.12, '#8b9397', -3.72, 1.12, 0),
      ee.cx(0.16, 0.14, 2.1, '#22272a', -3.85, 0.72, 0));
    for (let Xe = 0; Xe < 7; Xe++) ee.cx(0.05, 0.3, 0.3, Xe % 2 ? '#efe6d0' : '#c0392b', -3.52, 1.22, -0.9 + Xe * 0.3);
    (ee.cil(0.5, 0.5, 0.3, '#17181a', 0.12, 2.05, 0, 0, 0, 0.35, 16),
      ee.cil(0.06, 0.06, 2.5, ae, 0.3, 2, -1.12, 0, 0, 0, 8),
      ee.cx(1.3, 0.1, 0.3, '#3d484b', 0.95, je + 0.02, 0));
    let we = ee.fim({ roughness: 0.5, metalness: 0.15 });
    L.add(we);
    let De = criaMalha();
    for (let Xe of [-0.5, 0.5]) De.cil(0.13, 0.13, 0.16, '#ffb300', 0.95, je + 0.15, Xe, 0, 0, 0, 10);
    let $e = De.fim({ emissive: '#ff9a00', emissiveIntensity: 1.6 });
    (($e.castShadow = !1), L.add($e), (se.giro = $e));
    for (let Xe of [-1, 1]) {
      let Je = U('Guincho', '', 1.9, 0.36, -1.55, 1.6, Xe * 1.18, Xe > 0 ? 0 : k_on, {});
      ((Je.material.map = n(256, 48, (lt, vt, ct) => {
        ((lt.fillStyle = '#b0261b'),
          lt.fillRect(0, 0, vt, ct),
          (lt.fillStyle = '#fff'),
          (lt.font = '900 34px Arial'),
          (lt.textAlign = 'center'),
          lt.fillText('GUINCHO 24 H', vt / 2, 37));
      })),
        L.add(Je));
    }
    return L;
  }
  let at = {
      mod: 'jacare',
      cor: '#b0261b',
      e: {},
      cli: 'Guincho',
      get comb() {
        let L = u();
        return L.gcomb ?? (L.gcomb = 0.8);
      },
      set comb(L) {
        u().gcomb = L;
      },
    },
    bt = () => {
      let L = u();
      (Array.isArray(L.chs) || (L.chs = []),
        L.mu || (L.mu = 20),
        L.cham && L.cham.id == null && (L.cham.id = L.mu++),
        L.cham && !L.chs.some(se => se.id == L.cham.id) && L.chs.push(L.cham),
        (L.chs = L.chs.filter(se => se && CAR_INFO[se.mod] && se.x != null)),
        L.cham && L.cham.x == null && (L.cham = null));
      for (let se of L.chs) {
        if ((se.id == null && (se.id = L.mu++), typeof se.km != 'number')) {
          se.km = 1;
        }
        (se.taxa || (se.taxa = Math.round((180 + se.km * 120) / 10) * 10),
          (se.cli = se.cli || 'Cliente'),
          (se.lug = se.lug || 'na estrada'),
          (se.cor = se.cor || '#2b6f9e'));
      }
      return (L.cham && !L.chs.includes(L.cham) && (L.cham = L.chs.find(se => se.id == L.cham.id) || null), L.chs);
    },
    ut = L => CAR_INFO[L].nome.split(' (')[0];
  function At() {
    let L = u(),
      se = t.lugares(),
      ee = bt();
    if (!se.length) return null;
    let ke = k_ci(se.filter(Xe => !ee.some(Je => Je.x == Xe.x))) || k_ci(se),
      ae = k_ci(['s113', 'fnm210', 'm1113', 'f4000', 'jacare']),
      je = [...L.vg, ...L.fila, ...ee].filter(Boolean),
      we = k_ci(MOTORISTAS.filter(Xe => !je.some(Je => Je.cli == Xe))) || k_ci(MOTORISTAS),
      De = ke.km,
      $e = {
        id: L.mu++,
        cli: we,
        mod: ae,
        cor: k_ci(CAR_INFO[ae].cores).c,
        lug: ke.n,
        x: ke.x,
        z: ke.z,
        a: ke.a,
        km: De,
        taxa: Math.round((180 + De * 120) / 10) * 10,
      };
    return (ee.push($e), $e);
  }
  let Zt = () => {
      let L = u();
      for (Array.isArray(L.anc) || (L.anc = []); L.anc.filter(se => se.cj).length < 3;) {
        let se = L.anc.some(ke => ke.mod == 'p93t') ? k_ci(k_nA) : 'p93t',
          ee = se == 'p93t' ? k_ci(['cjr', 'cjp']) : se == 'fnm' ? 'cjs' : k_Sn() < 0.75 ? 'cjr' : 'cjb';
        L.anc.push({
          id: L.mu++,
          t: ee,
          mod: se,
          cj: 1,
          nf: 2 + ((k_Sn() * 3) | 0),
          pr: Math.round((15500 * (0.7 + k_Sn() * 0.5) * (ee == 'cjr' ? 1.4 : 1)) / 100) * 100,
        });
      }
      for (; L.anc.length < 8;) {
        let se = k_ci(['porc', 'porc', 'racao', 'gran', 'fria', 'tanq', 'side', 'basc']),
          ee = k_Sn() < 0.35,
          ke = 2 + ((k_Sn() * 3) | 0);
        L.anc.push({
          id: L.mu++,
          t: se,
          mod: ee ? null : k_ci(['fnm210', 'm1113', 's113', 'jacare']),
          nf: ke,
          pr: Math.round(((ee ? 8500 : 19500) * (0.7 + k_Sn() * 0.5) * (se == 'racao' ? 1.5 : se == 'porc' ? 1.25 : 1)) / 100) * 100,
        });
      }
      return L.anc;
    },
    Xt = () =>
      '<h2 style="margin-top:14px">Carretas e conjuntos</h2>' +
      Zt()
        .map(
          L =>
            `<button class="it" id="k${L.id}"><div><b>${L.cj ? X(L.mod) + ' ' + k_no[L.t].n.toLowerCase() : L.mod ? ut(L.mod) + ' com ' + k_no[L.t].n.toLowerCase() : k_no[L.t].n + ', carreta solta'}</b><small>${L.cj ? 'Conjunto: carroceria em cima do chassi' : L.mod ? 'Cavalo e carreta engatados' : 'S\xF3 a carreta, sem cavalo'}</small><small>${L.nf} defeitos para arrumar</small></div><span>${c(L.pr)}</span></button>`,
        )
        .join(''),
    kt = () => {
      let L = u(),
        se = {};
      for (let ee of Zt())
        se['k' + ee.id] = () => {
          if (t.S.m < ee.pr) {
            s(`Faltam ${c(ee.pr - t.S.m)}.`, 4);
            return;
          }
          if (L.vg.every(je => je)) {
            s('O pavilh\xE3o est\xE1 cheio. Entregue ou venda uma carreta antes.', 5);
            return;
          }
          let ke = ee.cj ? Ae(ee.mod, ee.t) : Q(ee.t);
          if (ee.cj) {
            ((ke.culpa = []), (ke.ext = []));
            for (let je in ke.g) ke.g[je] < 0.5 && (ke.g[je] = 0.7);
          }
          ((ke.meu = 1),
            (ke.cli = 'Voc\xEA'),
            (ke.sc = null),
            (ke.cav = 0),
            (ke.semCav = ee.mod ? 0 : 1),
            ee.mod && ((ke.mod = ee.mod), (ke.liv = ee.mod == 's113' ? 1 : 0)),
            (ke.pay = 0),
            (ke.sinal = 0),
            (ke.custo = ee.pr),
            (ke.gasto = 0),
            ce(ke));
          let ae = Object.keys(ke.g).filter(je => ke.g[je] >= 0.5);
          for (let je = ke.culpa.length; je < ee.nf && ae.length; je++) {
            let we = ae.splice((k_Sn() * ae.length) | 0, 1)[0];
            ((ke.g[we] = 0.08 + k_Sn() * 0.2), ke.culpa.push('g.' + we));
          }
          ve(ke, je => {
            ((t.S.m -= ee.pr),
              (L.vg[je] = ke),
              (L.anc = L.anc.filter(we => we.id != ee.id)),
              l('moeda'),
              q(),
              t.guarda(),
              t.casa(),
              s(`Comprado. Est\xE1 na vaga ${je + 1} do pavilh\xE3o.`, 7));
          });
        };
      return se;
    };
  function _t() {
    let L = u();
    if (bt().length >= 3 || Date.now() - (L.chT || 0) < 12e4 || k_Sn() > 0.6) return;
    L.chT = Date.now();
    let se = At();
    se && !(t.alug && t.alug()) && s(`Telefone: ${se.cli} ficou com o ${ut(se.mod)} quebrado ${se.lug}. O guincho est\xE1 no p\xE1tio de manobra.`, 10);
  }
  function sn() {
    let L = u();
    bt().length || At();
    let se = bt();
    (t.modo('lista'), r('Guincho', 'Scania 111', t.casa));
    let ee = {
      so: () => {
        ((L.cham = null), t.guincho());
      },
    };
    (i(
      gt(
        `Atenda, siga a linha amarela e pare perto do caminh\xE3o. ${k_Fa ? 'Toque em Engatar' : 'T engata'}. Traga para a oficina e solte ${k_Fa ? 'pelo bot\xE3o' : 'com T'}: a\xED o servi\xE7o come\xE7a.`,
      ) +
        '<h2>Chamados</h2>' +
        se
          .map(
            ke => (
              (ee['a' + ke.id] = () => {
                ((L.cham = ke), t.guincho());
              }),
              `<div class="it"><div><b>${ke.cli} \xB7 ${ut(ke.mod)}</b><small>Quebrado ${ke.lug} \xB7 ${ke.km.toFixed(1).replace('.', ',')} km \xB7 paga ${c(ke.taxa)}</small></div><button id="a${ke.id}" class="p">Atender</button></div>`
            ),
          )
          .join('') +
        '<div class="pe"><button id="so" class="l w">S\xF3 rodar com o guincho</button></div>',
    ),
      o(ee));
  }
  function Tn() {
    let L = u();
    (t.modo('lista'),
      r('Ampliar a oficina', '', t.casa),
      i(
        OBRAS.map(
          ([ke, ae, je, we, De]) =>
            `<button class="it" id="o_${ke}" ${L.ar[ke] ? 'disabled style="opacity:.75"' : ''}><div><b>${ae}</b><small>${we}</small></div><span>${L.ar[ke] ? 'Pronto' : De && !L.ar[De] ? 'Precisa do p\xE1tio' : c(je)}</span></button>`,
        ).join(''),
      ));
    let se = '',
      ee = {};
    for (let [ke, ae, je, , we] of OBRAS)
      ee['o_' + ke] = De => {
        if (!L.ar[ke]) {
          if (we && !L.ar[we]) {
            s('Abra primeiro o p\xE1tio de carretas.');
            return;
          }
          if (t.S.m < je) {
            s(`Faltam ${c(je - t.S.m)}.`);
            return;
          }
          if (se != ke) {
            se = ke;
            for (let $e of OBRAS) a('o_' + $e[0]).classList.toggle('on', $e[0] == ke);
            ((De.lastElementChild.innerHTML = `Comprar?<small>${c(je)}</small>`), t.espera());
            return;
          }
          ((t.S.m -= je),
            (L.ar[ke] = 1),
            l('vitoria'),
            me(),
            t.guarda(),
            t.casa(),
            s(ke == 'patio' ? 'O port\xE3o dos fundos abriu. Tem motorista esperando no p\xE1tio.' : `${ae}: pronto.`, 6),
            ke == 'patio' && (t.PES.P.yaw = Math.atan2(-3.8 - t.PES.P.z, -9 - t.PES.P.x)));
        }
      };
    o(ee);
  }
  let Vn = L => {
      L && L.px && (m.remove(L.px), L.px.traverse(se => se.isMesh && (se.userData.nivel || [se.geometry]).forEach(q => q.dispose())), (L.px = null));
    },
    xn = new THREE.MeshStandardMaterial({ vertexColors: !0, roughness: 0.6, metalness: 0.15 });
  let caixas = new WeakMap(),
    cxT = new THREE.Box3();
  function caixaDe(L) {
    let k = [L.g.position.x, L.g.position.z, L.g.rotation.y, L.t ? L.t.uuid + L.t.position.x + '/' + L.t.position.z : ''].join(),
      q = caixas.get(L);
    if (q && q.k == k) return q.c;
    let c = new THREE.Box3();
    for (let o of [L.g, L.t])
      if (o) {
        o.updateWorldMatrix(!0, !0);
        o.traverse(x => {
          if (!x.isMesh || !x.geometry.attributes.position) return;
          x.geometry.boundingBox || x.geometry.computeBoundingBox();
          let b = cxT.copy(x.geometry.boundingBox).applyMatrix4(x.matrixWorld);
          Number.isFinite(b.min.x) && b.max.x - b.min.x < 40 && c.union(b);
        });
      }
    return (caixas.set(L, { k: k, c: c }), c);
  }
  function jn(L) {
    let se = new Map(),
      ee = new THREE.Group();
    for (let ke of [L.g, L.t])
      if (ke) {
        let ae = ke.visible;
        ((ke.visible = !0),
          ke.updateMatrixWorld(!0),
          ke.traverse(je => {
            if (
              !je.isMesh ||
              je.isInstancedMesh ||
              Array.isArray(je.material) ||
              !je.geometry.attributes.position ||
              !je.geometry.attributes.normal
            )
              return;
            for (let lt = je; lt && lt !== ke; lt = lt.parent) if (!lt.visible) return;
            if (je.name == 'forro') return;
            {
              let lt = je.geometry;
              if ((lt.boundingSphere || lt.computeBoundingSphere(), lt.boundingSphere.radius * je.matrixWorld.getMaxScaleOnAxis() < 0.12))
                return;
            }
            let we = je.geometry;
            we = we.index ? we.toNonIndexed() : we.clone();
            let De = we.attributes.position.count;
            for (let lt of Object.keys(we.attributes)) /^(position|normal|uv|color)$/.test(lt) || we.deleteAttribute(lt);
            we.morphAttributes = {};
            for (let [lt, vt, ct] of [
              ['uv', 2, 0],
              ['color', 3, 1],
            ]) {
              let yt = we.attributes[lt];
              if (!yt || yt.itemSize != vt || !(yt.array instanceof Float32Array) || yt.isInterleavedBufferAttribute) {
                let Mt = new Float32Array(De * vt);
                if (yt && yt.itemSize >= vt)
                  for (let xt = 0; xt < De; xt++) for (let gn = 0; gn < vt; gn++) Mt[xt * vt + gn] = yt.getComponent(xt, gn);
                else Mt.fill(ct);
                we.setAttribute(lt, new THREE.BufferAttribute(Mt, vt));
              }
            }
            if ((we.applyMatrix4(je.matrixWorld), je.matrixWorld.determinant() < 0))
              for (let lt in we.attributes) {
                let vt = we.attributes[lt].array,
                  ct = we.attributes[lt].itemSize;
                for (let yt = 0; yt < De; yt += 3)
                  for (let Mt = 0; Mt < ct; Mt++) {
                    let xt = (yt + 1) * ct + Mt,
                      gn = (yt + 2) * ct + Mt,
                      ln = vt[xt];
                    ((vt[xt] = vt[gn]), (vt[gn] = ln));
                  }
              }
            let $e = je.material,
              Xe = !$e.map && !$e.transparent && $e.color;
            if (Xe) {
              let lt = we.attributes.color.array,
                vt = $e.vertexColors;
              for (let ct = 0; ct < De; ct++)
                ((lt[ct * 3] = (vt ? lt[ct * 3] : 1) * $e.color.r),
                  (lt[ct * 3 + 1] = (vt ? lt[ct * 3 + 1] : 1) * $e.color.g),
                  (lt[ct * 3 + 2] = (vt ? lt[ct * 3 + 2] : 1) * $e.color.b));
            }
            let Je = Xe ? 'liso' : $e.uuid;
            (se.has(Je) || se.set(Je, { m: Xe ? xn : $e, l: [] }), se.get(Je).l.push(we));
          }),
          (ke.visible = ae));
      }
    for (let ke of se.values()) {
      let ae = null;
      try {
        ae = mergeGeometries(ke.l);
      } catch {}
      for (let we of ke.l) we.dispose();
      if (!ae) continue;
      let je = new THREE.Mesh(ae, ke.m);
      if (!ke.m.map) {
        // de 8 a 15 m, ate 28 m e depois: nunca a malha inteira, que pesava 9 MB por caminhao
        let q = [raleia(ae, 0.01, 1), raleia(ae, 0.03, 1), raleia(ae, 0.07, 1)];
        (ae.dispose(), (je.geometry = q[0]), (je.userData.nivel = q));
      }
      ((je.castShadow = !1), (je.receiveShadow = !0), ee.add(je));
    }
    return (m.add(ee), ee);
  }
  function Oa(L, se, ee, ke = se) {
    if (ee != 'patio') ((d.luz = 0), E != null && b[T] && S && b[T].g.userData.vidro(S, 0), (E = null));
    else if (E != null) {
      let je = t.O,
        we = je.Y - E;
      (we > 1.05 && (je.Y = E + 1.05), we < -1.05 && (je.Y = E - 1.05));
    }
    {
      let je = se.position.x,
        we = se.position.z,
        De = je > -9.05 && je < 9.3 && we > -8 && we < 9.2,
        aL = ee != 'rua' && je > -9.05 && je < 9.3 && we >= 9.2, // na ala dos carros o pavilhao nao aparece
        $e = t.rcar(),
        Xe = 0;
      for (let Je = 0; Je < k_M1; Je++) {
        let lt = b[Je];
        if (!lt) continue;
        if (lt.oc) {
          (Vn(lt), (lt.g.visible = lt.oc == 2), lt.t && (lt.t.visible = !1));
          continue;
        }
        if ((lt.t && lt.t === $e) || ($e && lt.g.userData.tr === $e)) {
          (Vn(lt), (lt.g.visible = !0), lt.t && (lt.t.visible = !0));
          continue;
        }
        let vt = !(ee == 'rua' && je > k_gi[Je].x - 16 && je < k_gi[Je].x + 5.6 && Math.abs(we - k_gi[Je].z) < 1.8 && se.position.y < 4.6);
        if (aL) vt = !1;
        if (De) {
          let Mt = je + 9.05,
            xt = (k_E1[0] - we) / Mt,
            gn = (k_E1[1] - we) / Mt,
            ln = 1e9,
            pn = -1e9;
          for (let ea of [k_gi[Je].x + k_pa, k_gi[Je].x + 5])
            for (let Pi of [k_gi[Je].z - 1.4, k_gi[Je].z + 1.4]) {
              let en = (Pi - we) / (je - ea);
              ((ln = Math.min(ln, en)), (pn = Math.max(pn, en)));
            }
          vt = pn >= xt && ln <= gn;
        }
        // distancia ate a lataria mais proxima (caixa do conjunto inteiro), nao ate o meio dele
        let cx = caixaDe(lt),
          ct = Math.hypot(Math.max(cx.min.x - je, 0, je - cx.max.x), Math.max(cx.min.z - we, 0, we - cx.max.z)),
          yt = !vt || ct > (k_Fa ? 170 : 270) ? 0 : (ee == 'patio' && Je == T) || ct < 8 ? 2 : 1;
        (yt == 1 && !lt.px && (Xe ? (yt = 2) : ((lt.px = jn(lt)), (Xe = 1))),
          ee == 'patio' && Je == T && Vn(lt),
          (lt.g.visible = yt == 2),
          lt.t && (lt.t.visible = yt == 2),
          lt.px && (lt.px.visible = yt == 1));
        if (yt == 1 && lt.px) for (const q of lt.px.children) q.userData.nivel && (q.geometry = q.userData.nivel[ct > 28 ? 2 : ct > 15 ? 1 : 0]);
      }
      y && y !== $e && (y.visible = Math.hypot(je - k_gr.x, we - k_gr.z) < (k_Fa ? 190 : 300));
      for (let Je of R) Je.g.visible = Math.hypot(je - Je.x0, we - Je.z) < (k_Fa ? 190 : 300);
    }
    t.boxTick && t.boxTick(L);
    {
      let je = u();
      if (je && je.mec) {
        v += L;
        for (let we = 0; we < k_M1; we++) {
          let De = je.vg[we];
          De && De.mec && !De.feito && ((De.pg = (De.pg || 0) + L / (De.dur || 120)), De.pg >= 1 && Ua(we));
        }
        for (let we of x)
          we.i >= 0 &&
            ((we.g.position.y = we.y0 + Math.abs(Math.sin(v * 2.2 + we.id)) * 0.035),
            (we.g.rotation.x = 0.12 + Math.sin(v * 2.2 + we.id) * 0.06));
        for (let we of _) {
          let De = je.pt[we.i] ? 1 : 0;
          if (we.a != De) {
            we.a += Math.sign(De - we.a) * Math.min(Math.abs(De - we.a), L * 0.55);
            let $e = 1 - we.a * 0.93;
            ((we.m.scale.y = $e), (we.m.position.y = 5.6 - 2.8 * $e));
          } else we.m.scale.y == 1 && De && ((we.m.scale.y = 0.07), (we.m.position.y = 5.6 - 2.8 * 0.07));
        }
        y && y.userData.giro && (y.userData.giro.visible = !!(je.chs && je.chs.length) && Math.sin(v * 9) > 0);
      }
    }
    for (let je = 0; je < k_M1; je++)
      if (b[je]) {
        let we = b[je],
          De = u().vg[je],
          $e = we.g.userData;
        if ($e.lg && De) {
          let Xe = De.lan || (De.lan = { a: 0, g: 0 }),
            Je = L * 0.32 * (De.g.hid < 0.5 ? 0.3 : 1);
          (De.g.lcil < 0.5 && Xe.a > 0 && (Xe.a = Math.max(0, Xe.a - L * 0.045)),
            ($e.lg.p.rotation.z += k_fs(Xe.a - $e.lg.p.rotation.z, -Je, Je)));
          let lt = Xe.a < 0.05 ? 0 : Xe.g + (De.g.giro < 0.5 ? Math.sin(v * 9) * 0.03 : 0);
          $e.lg.y.rotation.y += k_fs(lt - $e.lg.y.rotation.y, -Je, Je);
        }
        if (De && we.t && we.dx != null) {
          let Xe = De.eng === 0 ? K : 0;
          if (we.dx != Xe) {
            let Je = Xe - we.dx,
              lt = Math.min(Math.abs(Je), L * 0.85);
            ((we.dx += Math.sign(Je) * lt),
              Math.abs(Xe - we.dx) < 0.001 && ((we.dx = Xe), l('porta')),
              (we.t.position.x = k_gi[je].x - k_vl[De.mod] + we.dx));
          }
        }
        if (we.pe != null && $e.pe.position.y != we.pe) {
          let Xe = we.pe - $e.pe.position.y;
          $e.pe.position.y = Math.abs(Xe) < 0.002 ? we.pe : $e.pe.position.y + Xe * Math.min(1, L * 2.5);
        }
        $e.passo(L);
        for (let Xe of $e.luz) {
          let Je = d.luz && T == je && Xe.userData.ok ? 1.6 : 0.05;
          Xe.material.emissiveIntensity += (Je - Xe.material.emissiveIntensity) * Math.min(1, L * 8);
        }
      }
    let ae = ee != 'capa' && (se.position.x < -9.1 || se.position.x > 9.25) ? 1 : 0;
    ((e.environment = ae ? t.ambFora : t.amb),
      (e.environmentIntensity += ((ae ? 1.15 : 0.8) - e.environmentIntensity) * Math.min(1, L * 3)),
      t.SOL.passo(L, ke, ae > 0, ee == 'rua' || ee == 'patio'));
  }
  return {
    ceu() {},
    corpo: oe,
    tit: re,
    nomeC: L => (L.cj ? X(L.mod) : ut(L.mod)),
    tipoC: L => k_no[L.tipo].n,
    lugarCj: L => {
      let se = u().vg[L],
        ee = k_gi[L];
      return { x: se.cj ? ee.x + k_xl(se) : ee.x - k_vl[se.mod], z: ee.z };
    },
    oculta(L, se) {
      let ee = b[L];
      if (ee) {
        if (se) {
          ee.oc = se;
          return;
        }
        ((ee.oc = 0), (ee.id = -1), q());
      }
    },
    desce(L) {
      let se = b[L],
        ee = se.g.userData.tr;
      return (Vn(se), se.g.remove(ee), m.add(ee), ee);
    },
    rebaixa(L) {
      let se = b[L],
        ee = u().vg[L],
        ke = k_gi[L];
      if (se) {
        if ((Vn(se), se.g.position.set(ke.x, 0, ke.z), se.g.rotation.set(0, 0, 0), ee.cj)) {
          let ae = se.g.userData.tr;
          (ae.position.set(k_xl(ee), 0, 0), ae.rotation.set(0, 0, 0), se.g.add(ae));
        }
        se.t && (se.t.position.set(ke.x - k_vl[ee.mod], 0, ke.z), se.t.rotation.set(0, 0, 0));
      }
    },
    QR: k_vl,
    solto: P,
    junto: ft,
    preso: de,
    recebe: Nt,
    // o que os mecânicos já terminaram (ok) e o que ainda está com eles
    comMec() {
      let L = u();
      return !L
        ? []
        : L.vg.flatMap((ke, i) => {
            if (!ke || !ke.mec || ke.meu) return [];
            let ok = prontoVaga(ke),
              k = ok && contaVaga(ke, 0);
            return [{ i, nome: ke.cj ? X(ke.mod) + ' ' + k_no[ke.tipo].n.toLowerCase() : k_no[ke.tipo].n, cli: ke.cli, mec: (En(ke.mec) || { n: 'mecânico' }).n, pg: ke.pg || 0, ok, preso: ok && de(ke) ? ke.sc : 0, m: ok ? k.m : 0, st: ok ? k.we : 0 }];
          });
    },
    nProntos() {
      let L = u();
      return L ? L.vg.reduce((n, ke) => n + (prontoVaga(ke) && !ke.meu && !de(ke) ? 1 : 0), 0) : 0;
    },
    despacha(i) {
      let ke = u().vg[i];
      if (!prontoVaga(ke) || de(ke)) return null;
      engataPronto(ke);
      return fechaVaga(i, 0);
    },
    engate: Lt,
    equipe: Gn,
    escalaBox: dt,
    classHtml: Xt,
    classEv: kt,
    valas: k_yv,
    GP: k_gr,
    passa: (L, se) => _.some(ee => u().pt[ee.i] && Math.abs(L - ee.z) < 3.15 - se),
    guincho: {
      get t() {
        return y;
      },
      dados: at,
      volta() {
        y && (y.position.set(k_gr.x, 0, k_gr.z), y.rotation.set(0, k_gr.psi, 0));
      },
    },
    fimCham(L) {
      let se = u(),
        ee = se.cham;
      return (L && ee && ((se.chs = bt().filter(ke => ke.id != ee.id)), (se.cham = null), (se.chT = Date.now())), ee);
    },
    geraCj: Ae,
    vagaPara: ve,
    cliHtml: G,
    cliEv: $,
    dispensa() {
      let L = u();
      L && (L.fila = []);
    },
    limite: L => {
      if (T == k_y1) {
        ((L.x = k_fs(L.x, -4, 2.8)), (L.z = k_fs(L.z, -0.34, 0.34)));
        return;
      }
      let se = k_gi[T];
      for (let ee = 0; ee < k_M1; ee++)
        if (ee != T && b[ee] && k_gi[ee].x == se.x) {
          let ke = k_gi[ee].z;
          ke < se.z ? (L.z = Math.max(L.z, ke + 1.75)) : (L.z = Math.min(L.z, ke - 1.75));
        }
      ((L.z = k_fs(L.z, -41.1, 11.6)), (L.x = k_fs(L.x, -64.2, -9.6)));
    },
    atualiza: q,
    pontos: Ee,
    caixas: ze,
    caixasD: rt,
    quadro: Oa,
    // monta de antemao a copia distante de um caminhao; devolve se ainda falta
    caixa: i => b[i] && caixaDe(b[i]),
    niveis: () => b.map(L => L && [L.g.visible ? 1 : 0, L.px && L.px.visible ? 1 : 0].join('')),
    prepara() {
      let L = b.find(se => se && !se.oc && !se.px);
      return L ? ((L.px = jn(L)), (L.px.visible = !1), !0) : !1;
    },
    enche: me,
    obras: Tn,
    desc: O,
    tem: f,
    gera: Q,
    conversa: tt,
    dono: Rt,
    canto: B,
    item: Re,
    passo: Ye,
    frente: _e,
    bau: Se,
    tras: D,
    alinha: qe,
    teste: Ce,
    entrega: St,
    val: Z,
    vs: b,
    VG: k_gi,
    get mt() {
      return f('patio');
    },
  };
}
let k_f6 = THREE.Vector3;
let k_Oi = Math.PI;
let k_Z0 = (t, e, n) => (t < e ? e : t > n ? n : t);
let k_nE = 2 * k_Oi;
let k_aE = (t, e) => {
  let n = t - e;
  for (; n > k_Oi;) n -= k_nE;
  for (; n < -k_Oi;) n += k_nE;
  return n;
};
let k_Tv = 13.2;
let k_aA = -8.7;
let k_jv = 8.55;
let k_iA = -7.55;
let k_d6 = 8.6;
let k_Rv = 0.27;
let k_iE = 1.63;

export { k__l, criaPatio, k_iE, k_Oi, k_Z0, k_aA, k_jv, k_iA, k_d6, k_Tv, k_Rv, k_f6, k_aE };
