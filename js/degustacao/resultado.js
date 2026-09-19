const PERFIS = Object.freeze({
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
});

const CHAVE_ARMAZENAMENTO = "zona-da-mata:avaliacoes:v1";

function registroValido(registro) {
    return (
        registro &&
        Number.isInteger(registro.nota) &&
        registro.nota >= 0 &&
        registro.nota <= 5 &&
        typeof registro.anotacoes === "string"
    );
}

function carregarRegistros() {
    const registros = new Map();

    try {
        const salvos = JSON.parse(localStorage.getItem(CHAVE_ARMAZENAMENTO) || "{}");

        for (const chave of Object.keys(PERFIS)) {
            if (registroValido(salvos?.[chave])) {
                registros.set(chave, salvos[chave]);
            }
        }
    } catch {
        // O armazenamento pode estar indisponível; os valores padrão serão usados.
    }

    return registros;
}

const registros = carregarRegistros();

export function salvarRegistros() {
    localStorage.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(Object.fromEntries(registros)));
}

export function obterRegistro(chave) {
    const perfil = PERFIS[chave];

    if (!perfil) return null;

    return {
        ...perfil,
        ...(registros.get(chave) || { nota: 0, anotacoes: "" }),
    };
}

export function criarResultado(cerveja, indice) {
    const perfil = PERFIS[cerveja.chave];
    const modelo = document.querySelector("#modelo-resultado");

    if (!perfil || !modelo) return null;

    if (!registros.has(cerveja.chave)) {
        registros.set(cerveja.chave, { nota: 0, anotacoes: "" });
    }

    const registro = registros.get(cerveja.chave);
    const item = modelo.content.firstElementChild.cloneNode(true);
    const artigo = item.querySelector("article");
    const titulo = item.querySelector(".resultado__nome");
    const estrelas = item.querySelector(".avaliacao__estrelas");
    const anotacoes = item.querySelector(".resultado__anotacoes");

    titulo.id = `resultado-${cerveja.chave}`;
    titulo.textContent = cerveja.nome;
    artigo.setAttribute("aria-labelledby", titulo.id);

    item.querySelector(".resultado__numero").textContent = String(indice + 1);

    const imagem = item.querySelector(".resultado__imagem");
    imagem.src = perfil.imagem;
    imagem.alt = `Garrafa e copo de ${cerveja.nome}`;

    item.querySelector(".resultado__perfil").textContent = perfil.perfil;
    item.querySelector(".resultado__orientacao").textContent =
        indice === 0 ? `Comece por este rótulo. ${perfil.orientacao}` : perfil.orientacao;
    item.querySelector(".avaliacao__legenda").textContent = `Sua avaliação de ${cerveja.nome}`;

    function atualizarEstrelas(nota) {
        estrelas.querySelectorAll(".avaliacao__opcao").forEach((opcao, posicao) => {
            opcao.classList.toggle("avaliacao__opcao--preenchida", posicao < nota);
        });
    }

    const opcoes = document.createDocumentFragment();

    for (let nota = 1; nota <= 5; nota += 1) {
        const opcao = document.createElement("label");
        const campo = document.createElement("input");
        const icone = document.createElement("span");

        opcao.className = "avaliacao__opcao";
        campo.type = "radio";
        campo.name = `avaliacao-${cerveja.chave}`;
        campo.value = String(nota);
        campo.checked = registro.nota === nota;
        campo.setAttribute("aria-label", `${nota} ${nota === 1 ? "estrela" : "estrelas"}`);
        icone.className = "icone avaliacao__icone";
        icone.setAttribute("aria-hidden", "true");

        campo.addEventListener("change", () => {
            registro.nota = nota;
            atualizarEstrelas(nota);
        });

        opcao.append(campo, icone);
        opcoes.append(opcao);
    }

    estrelas.append(opcoes);
    atualizarEstrelas(registro.nota);

    anotacoes.id = `anotacoes-${cerveja.chave}`;
    anotacoes.value = registro.anotacoes;
    item.querySelector(".resultado__anotacoes-label").htmlFor = anotacoes.id;
    anotacoes.addEventListener("input", () => {
        registro.anotacoes = anotacoes.value;
    });

    return item;
}
