# Rodo Panorama

Jogo de oficina mecânica em 3D para celular, direto no navegador: conserte, pinte, prepare e dirija clássicos brasileiros, caminhões e carretas.

- `index.html`, `jogo.js`, `rar.js`, imagens e fontes: o jogo pronto.
- `fonte/`: o código. É aqui que se mexe; o `jogo.js` da raiz é gerado.

Mapa novo de Concórdia (`regiao.json`, `regiao.bin`): ruas, construções e rios © colaboradores do OpenStreetMap (ODbL), construções também do Google Open Buildings, comércios da Overture Maps, relevo dos Terrain Tiles.

Fontes Barlow e Barlow Condensed (licença em `OFL.txt`). Os créditos dos sons ficam em Ajustes, dentro do jogo.

## Como mexer no jogo

Precisa do [Node.js](https://nodejs.org) (versão 20 ou mais nova) e do [GitHub Desktop](https://desktop.github.com) (ou git).

1. Baixe o repositório pelo GitHub Desktop (Clone).
2. Abra um terminal na pasta `fonte` e rode `npm install` (só na primeira vez).
3. Mude o que quiser em `fonte/src` e rode `npm run testar`. O jogo abre em `http://localhost:8000`. Depois de cada mudança, pare com Ctrl+C e rode de novo.
4. Gostou? Rode `npm run montar` (sobe o número da versão) e envie pelo GitHub Desktop (Commit e Push). Em um ou dois minutos está no ar.

Antes de começar, sempre puxe o que há de novo (Fetch / Pull), para ninguém apagar o trabalho do outro.

| Arquivo em `fonte/src` | O que tem |
| --- | --- |
| `main.js` | Oficina, telas e o jogo em geral |
| `empresa.js` | Nome e logo da transportadora do jogador, nas portas e placas |
| `cab93.js` | Cabine por dentro do Scania P 93, copiada de foto |
| `ala.js` | Ala dos carros na oficina e a rua da frente |
| `cars.js`, `gms.js`, `fiats.js` | Carros |
| `pesados1.js`, `scanias.js`, `fnms.js`, `conjunto.js` | Caminhões e carretas |
| `motor.js` | Motores e todos os sons |
| `rua.js`, `linhas.js` | Estrada, empresas, trânsito e linhas do interior |
| `regiao.js` | Mapa novo: Concórdia de verdade, BR-153 e região |
| `roca.js` | Granjas, comunidades, lavouras e mato na beira das linhas de chão |
| `coperdia.js` | Copérdia: loja, silo e rações no mapa novo |
| `planta.js` | Planta da Sadia e a rótula no mapa novo |
| `vida.js` | Vida na Estrada: fretes, dinheiro e dívida |
| `noite.js` | Dia e noite, faróis, buzina e luz alta |
| `sala.js`, `rede.js`, `nuvem.js` | Online |
| `circuito.js`, `pista.js` | Circuito e arrancada |
