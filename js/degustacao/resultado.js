const perfis = {
    pilsen: {
        imagem: "assets/img/pilsen-do-wilmar-com-logo.jpg",
        perfil: "Leve e refrescante",
        orientacao: "Explore a leveza do malte e o final refrescante.",
    },
    ipa: {
        imagem: "assets/img/ipa-edgard-com-logo.jpg",
        perfil: "Aromática e intensa",
        orientacao: "Explore as notas cítricas e o amargor marcante.",
    },
    humberto: {
        imagem: "assets/img/humberto-malte-com-logo.jpg",
        perfil: "Encorpada e cremosa",
        orientacao: "Perceba as notas de café, chocolate e malte torrado.",
    },
};

const registros = new Map();

export function criarResultado(cerveja, indice) {
    const modelo = document.querySelector("#modelo-resultado");
    const item = modelo.content.firstElementChild.cloneNode(true);
    const perfil = perfis[cerveja.chave];
    if (!registros.has(cerveja.chave)) {
        registros.set(cerveja.chave, { nota: 0, anotacoes: "" });
    }
    const registro = registros.get(cerveja.chave);
    const titulo = item.querySelector(".resultado__nome");
    titulo.id = "resultado-" + cerveja.chave;
    titulo.textContent = cerveja.nome;
    item.querySelector("article").setAttribute("aria-labelledby", titulo.id);
    item.querySelector(".resultado__numero").textContent = String(indice + 1);
    const imagem = item.querySelector(".resultado__imagem");
    imagem.src = perfil.imagem;
    imagem.alt = "Garrafa e copo de " + cerveja.nome;
    item.querySelector(".resultado__perfil").textContent = perfil.perfil;
    item.querySelector(".resultado__orientacao").textContent =
        indice === 0 ? "Comece por este rótulo. " + perfil.orientacao : perfil.orientacao;

    const estrelas = item.querySelector(".avaliacao__estrelas");
    item.querySelector("legend").textContent = "Sua avaliação de " + cerveja.nome;
    function pintarEstrelas(nota) {
        estrelas.querySelectorAll(".avaliacao__opcao").forEach((opcao, posicao) => {
            opcao.classList.toggle("avaliacao__opcao--preenchida", posicao < nota);
        });
    }
    for (let nota = 1; nota <= 5; nota += 1) {
        const opcao = document.createElement("label");
        opcao.className = "avaliacao__opcao";
        const campo = document.createElement("input");
        campo.type = "radio";
        campo.name = "avaliacao-" + cerveja.chave;
        campo.value = String(nota);
        campo.checked = registro.nota === nota;
        campo.setAttribute("aria-label", nota + (nota === 1 ? " estrela" : " estrelas"));
        const icone = document.createElement("span");
        icone.className = "icone avaliacao__icone";
        icone.setAttribute("aria-hidden", "true");
        campo.addEventListener("change", () => {
            registro.nota = nota;
            pintarEstrelas(nota);
        });
        opcao.append(campo, icone);
        estrelas.append(opcao);
    }
    pintarEstrelas(registro.nota);
    const anotacoes = item.querySelector("textarea");
    anotacoes.id = "anotacoes-" + cerveja.chave;
    anotacoes.value = registro.anotacoes;
    item.querySelector(".resultado__anotacoes-label").htmlFor = anotacoes.id;
    anotacoes.addEventListener("input", () => {
        registro.anotacoes = anotacoes.value;
    });
    return item;
}
