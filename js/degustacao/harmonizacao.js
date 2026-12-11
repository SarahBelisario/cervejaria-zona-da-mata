import { CERVEJAS } from "../dados/cervejas.js";

const harmonizacao = document.querySelector(".harmonizacao");

if (harmonizacao) {
    const combinacoes = {
        frituras: {
            nome: "Frituras",
            cerveja: CERVEJAS.pilsen.nome,
            descricao: "Leve e refrescante, limpa o paladar entre uma fritura e outra.",
        },
        carnes: {
            nome: "Carnes",
            cerveja: CERVEJAS.ipa.nome,
            descricao: "O amargor e as notas cítricas acompanham o tempero das carnes.",
        },
        frios: {
            nome: "Frios",
            cerveja: CERVEJAS.pilsen.nome,
            descricao: "Suave, acompanha os frios sem cobrir o sabor do queijo e das azeitonas.",
        },
        sobremesas: {
            nome: "Sobremesas",
            cerveja: CERVEJAS.humberto.nome,
            descricao: "As notas de café e malte torrado encontram o chocolate.",
        },
    };

    const categorias = harmonizacao.querySelectorAll(".harmonizacao__categoria");
    const sugestao = harmonizacao.querySelector(".harmonizacao__sugestao");
    const titulo = harmonizacao.querySelector(".harmonizacao__sugestao-titulo");
    const descricao = harmonizacao.querySelector(".harmonizacao__sugestao-descricao");

    function avisarPainel(escolha) {
        document.dispatchEvent(new CustomEvent("harmonizacao:alterada", { detail: escolha }));
    }

    function mostrarSugestao(botao) {
        const combinacao = combinacoes[botao.dataset.categoria];

        if (!combinacao) {
            return;
        }

        categorias.forEach((item) => {
            item.setAttribute("aria-pressed", String(item === botao));
        });

        sugestao.dataset.categoria = botao.dataset.categoria;
        titulo.textContent = `${combinacao.nome} + ${combinacao.cerveja}`;
        descricao.textContent = combinacao.descricao;
        sugestao.hidden = false;

        avisarPainel({ categoria: botao.dataset.categoria, nome: combinacao.nome, cerveja: combinacao.cerveja });
    }

    function limparSugestao() {
        categorias.forEach((item) => {
            item.setAttribute("aria-pressed", "false");
        });

        sugestao.hidden = true;
        avisarPainel(null);
    }

    categorias.forEach((botao) => {
        botao.addEventListener("click", () => {
            if (botao.getAttribute("aria-pressed") === "true") {
                limparSugestao();
            } else {
                mostrarSugestao(botao);
            }
        });
    });
}
