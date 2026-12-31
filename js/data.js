/* Catálogo da demonstração.
   Specs: publicadas pela própria loja no Instagram.
   PREÇOS: valores de exemplo. Troque aqui e o site inteiro atualiza. */
const LOJA = {
  zap: "5518996476111", fone: "(18) 99647-6111",
  endereco: "Rua Cristiano Olsen, 2662", cidade: "Araçatuba, SP",
  insta: "https://www.instagram.com/shalom_motorss/",
  mapa: "https://www.google.com/maps/search/?api=1&query=Rua+Cristiano+Olsen+2662+Ara%C3%A7atuba+SP",
  parcelas: 21, acrescimoCartao: 1.16
};
const MODELOS = [
  { id: "x13", nome: "X13", tipo: "Scooter", linha: "Scooter elétrica", preco: 9990, lado: -1,
    frase: "Pneu largo, banco confortável e jeito de custom.",
    texto: "A queridinha da loja e uma das mais vendidas. Tem ré para manobrar, som Bluetooth e um compartimento pronto para receber a segunda bateria.",
    cores: [ { nome: "Vermelha", hex: "#b3121d", img: "x13-vermelha" }, { nome: "Azul bandeira", hex: "#1b2f8f", img: "x13-azul" }, { nome: "Branca", hex: "#f2f2ef", img: "x13-branca" }, { nome: "Preta", hex: "#17171b", img: "x13-preta" } ],
    potencia: 1000, autonomia: 50, carga: 200, recarga: "4 a 6 h", bateria: "Lítio",
    extras: ["Marcha à ré", "Som Bluetooth", "Painel digital em LED", "Espaço para segunda bateria", "Farol em LED"] },
  { id: "conquest", nome: "Van Conquest", tipo: "Scooter", linha: "Scooter elétrica", preco: 9490, lado: -1,
    frase: "Completa: baú, NFC e piloto automático.",
    texto: "Scooter fechada, com baú para guardar as compras, setas, carregador de celular e partida por aproximação. É a que mais lembra uma moto comum.",
    cores: [ { nome: "Preta", hex: "#1b1c21", img: "conquest" } ],
    potencia: 1000, autonomia: 50, bateria: null,
    extras: ["Baú traseiro", "Partida por NFC", "Piloto automático", "Marcha à ré", "Som Bluetooth", "Carregador de celular", "Setas", "Painel em LED"] },
  { id: "ecoplus", nome: "Eco Plus", tipo: "Scooter", linha: "Scooter elétrica", preco: 8990, lado: 1,
    frase: "Banco caramelo, baú e luz de sobra.",
    texto: "Leve de pilotar e cheia de recurso para o dia a dia: baú, ré, setas, Bluetooth e carregador para o celular não morrer no caminho.",
    cores: [ { nome: "Branca e azul", hex: "#d9ebf0", img: "ecoplus" } ],
    potencia: 1000, autonomia: 50, bateria: null,
    extras: ["Baú", "Marcha à ré", "Som Bluetooth", "Carregador de celular", "Setas", "Painel em LED"] },
  { id: "v9max", nome: "V9 Max", tipo: "Bike", linha: "Bicicleta elétrica", preco: 7490, lado: -1,
    frase: "Bike de pneu gordo com 60 km de autonomia.",
    texto: "Visual de café racer, pedal de verdade e a maior autonomia entre as de 1000 W da loja. Vem com alarme antifurto.",
    cores: [ { nome: "Preta", hex: "#19191c", img: "v9max" } ],
    potencia: 1000, autonomia: 60, carga: 150, recarga: "4 a 6 h", bateria: "Lítio",
    extras: ["Alarme antifurto", "Farol em LED", "Freios a disco", "Suspensão", "Pedal"] },
  { id: "m1994", nome: "1994", tipo: "Bike", linha: "Moto elétrica com pedal", preco: 5990, lado: 1,
    frase: "Cestão na frente e bateria que sai da moto.",
    texto: "Feita para mercado, escola e trabalho. A bateria é removível: você sobe com ela e carrega na tomada de casa.",
    cores: [ { nome: "Branca", hex: "#efece8", img: "m1994" } ],
    potencia: 800, autonomia: 63, autonomiaTxt: "55 a 63 km", carga: 150, recarga: "4 a 5 h", bateria: "Lítio removível, 20 Ah",
    extras: ["Bateria removível", "Cesto dianteiro", "Farol em LED", "Encosto para o garupa"] },
  { id: "trixx", nome: "Trixx Raptor", tipo: "Bike", linha: "Moto elétrica com pedal", preco: 5490, lado: -1,
    frase: "A porta de entrada para largar a gasolina.",
    texto: "Econômica, com cesta inclusa, painel digital e suspensão dianteira hidráulica. Sai com duas chaves e alarme.",
    cores: [ { nome: "Preta", hex: "#1a1a1d", img: "trixx" } ],
    potencia: 600, autonomia: 50, carga: 150, recarga: "5 a 8 h", bateria: null,
    extras: ["Cesta dianteira", "Alarme e 2 chaves", "Painel digital", "Pedal auxiliar", "Suspensão hidráulica", "Aro 14"] },
  { id: "patinete", nome: "Patinete 530 W", tipo: "Patinete", linha: "Patinete elétrico", preco: 3290, lado: -1,
    frase: "Para o trajeto curto, sem ocupar vaga.",
    texto: "Compacto para ir ao trabalho, à faculdade ou dar uma volta no fim da tarde. Consulte a loja sobre o modelo disponível.",
    cores: [ { nome: "Preto", hex: "#17181c", img: "patinete" } ],
    potencia: 530, autonomia: null, bateria: null, extras: ["Freio a disco", "Pneus com câmara de amortecimento"] }
];
MODELOS[6].extras = ["Freio a disco traseiro", "Descanso lateral"];
