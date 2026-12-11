export const CERVEJAS = Object.freeze({
    pilsen: {
        chave: "pilsen",
        nome: "Pilsen do Wilmar",
        ordem: 1,
        perfil: "Leve e refrescante",
        orientacao: "Explore a leveza do malte e o final refrescante.",
        imagens: {
            garrafa: "assets/img/garrafa-cerveja-wilmar.png",
            garrafaSemFundo: "assets/img/cerveja-garrafa-wilmar-sem-fundo.png",
            rotulo: "assets/img/pilsen-do-wilmar-com-logo.jpg",
        },
    },
    ipa: {
        chave: "ipa",
        nome: "IPA Edgard",
        ordem: 2,
        perfil: "Aromática e intensa",
        orientacao: "Explore as notas cítricas e o amargor marcante.",
        imagens: {
            garrafa: "assets/img/garrafa-cerveja-edgar.png",
            garrafaSemFundo: "assets/img/cerveja-garrafa-edgar-sem-fundo.png",
            rotulo: "assets/img/ipa-edgard-com-logo.jpg",
        },
    },
    humberto: {
        chave: "humberto",
        nome: "Humberto Malte",
        ordem: 3,
        perfil: "Encorpada e cremosa",
        orientacao: "Perceba as notas de café, chocolate e malte torrado.",
        imagens: {
            garrafa: "assets/img/garrafa-cerveja-humberto.png",
            garrafaSemFundo: "assets/img/cerveja-garrafa-humberto-sem-fundo.png",
            rotulo: "assets/img/humberto-malte-com-logo.jpg",
        },
    },
});

export function obterCerveja(chave) {
    return CERVEJAS[chave] ?? null;
}
