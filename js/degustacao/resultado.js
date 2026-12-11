import { CERVEJAS } from "../dados/cervejas.js";
import { elemento } from "../utils/dom.js";
import { NOTA_MAXIMA } from "./constantes.js";

const CHAVE_ARMAZENAMENTO = "zona-da-mata:avaliacoes:v1";

function registroValido(registro) {
    return (
        registro &&
        Number.isInteger(registro.nota) &&
        registro.nota >= 0 &&
        registro.nota <= NOTA_MAXIMA &&
        typeof registro.anotacoes === "string"
    );
}

function carregarRegistros() {
    const registros = new Map();

    try {
        const salvos = JSON.parse(localStorage.getItem(CHAVE_ARMAZENAMENTO) || "{}");

        for (const chave of Object.keys(CERVEJAS)) {
            if (registroValido(salvos?.[chave])) {
                registros.set(chave, salvos[chave]);
            }
        }
    } catch {
        // Dados corrompidos ou localStorage indisponível (ex.: modo privado):
        // seguimos sem avaliações salvas em vez de quebrar a página.
    }

    return registros;
}

const registros = carregarRegistros();

export function salvarRegistros() {
    localStorage.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(Object.fromEntries(registros)));
}

function criarRegistroVazio() {
    return { nota: 0, anotacoes: "" };
}

export function obterRegistro(chave) {
    return registros.get(chave) || criarRegistroVazio();
}

function obterOuCriarRegistro(chave) {
    if (!registros.has(chave)) {
        registros.set(chave, criarRegistroVazio());
    }

    return registros.get(chave);
}

function preencherCabecalho(item, cerveja, indice) {
    const titulo = item.querySelector(".resultado__nome");

    titulo.id = `resultado-${cerveja.chave}`;
    titulo.textContent = cerveja.nome;
    item.querySelector("article").setAttribute("aria-labelledby", titulo.id);
    item.querySelector(".resultado__numero").textContent = String(indice + 1);
}

function preencherDescricao(item, cerveja, indice) {
    const imagem = item.querySelector(".resultado__imagem");

    imagem.src = cerveja.imagens.rotulo;
    imagem.alt = `Garrafa e copo de ${cerveja.nome}`;
    item.querySelector(".resultado__perfil").textContent = cerveja.perfil;
    item.querySelector(".resultado__orientacao").textContent =
        indice === 0 ? `Comece por este rótulo. ${cerveja.orientacao}` : cerveja.orientacao;
}

function criarOpcaoEstrela(cerveja, nota, registro, aoEscolher) {
    const opcao = elemento("label", "avaliacao__opcao");
    const campo = elemento("input");
    const icone = elemento("span", "icone avaliacao__icone");

    campo.type = "radio";
    campo.name = `avaliacao-${cerveja.chave}`;
    campo.value = String(nota);
    campo.checked = registro.nota === nota;
    campo.setAttribute("aria-label", `${nota} ${nota === 1 ? "estrela" : "estrelas"}`);
    icone.setAttribute("aria-hidden", "true");

    campo.addEventListener("change", () => aoEscolher(nota));

    opcao.append(campo, icone);
    return opcao;
}

function preencherAvaliacao(item, cerveja, registro) {
    const estrelas = item.querySelector(".avaliacao__estrelas");

    function atualizarEstrelas(nota) {
        estrelas.querySelectorAll(".avaliacao__opcao").forEach((opcao, posicao) => {
            opcao.classList.toggle("avaliacao__opcao--preenchida", posicao < nota);
        });
    }

    function escolherNota(nota) {
        registro.nota = nota;
        atualizarEstrelas(nota);
    }

    item.querySelector(".avaliacao__legenda").textContent = `Sua avaliação de ${cerveja.nome}`;

    for (let nota = 1; nota <= NOTA_MAXIMA; nota += 1) {
        estrelas.append(criarOpcaoEstrela(cerveja, nota, registro, escolherNota));
    }

    atualizarEstrelas(registro.nota);
}

function preencherAnotacoes(item, cerveja, registro) {
    const anotacoes = item.querySelector(".resultado__anotacoes");

    anotacoes.id = `anotacoes-${cerveja.chave}`;
    anotacoes.value = registro.anotacoes;
    item.querySelector(".resultado__anotacoes-label").htmlFor = anotacoes.id;
    anotacoes.addEventListener("input", () => {
        registro.anotacoes = anotacoes.value;
    });
}

export function criarResultado(cerveja, indice) {
    const modelo = document.querySelector("#modelo-resultado");

    if (!modelo) return null;

    const registro = obterOuCriarRegistro(cerveja.chave);
    const item = modelo.content.firstElementChild.cloneNode(true);

    preencherCabecalho(item, cerveja, indice);
    preencherDescricao(item, cerveja, indice);
    preencherAvaliacao(item, cerveja, registro);
    preencherAnotacoes(item, cerveja, registro);

    return item;
}
