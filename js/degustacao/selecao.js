import { obterCerveja } from "../dados/cervejas.js";
import { elemento, imagem } from "../utils/dom.js";

const selecao = document.querySelector(".selecao");
const resumo = document.querySelector(".resumo");

if (selecao && resumo) {
    const escolhidas = new Set();

    const botoes = selecao.querySelectorAll(".rotulo__botao");
    const contador = resumo.querySelector(".resumo__contador");
    const lista = resumo.querySelector(".resumo__lista");
    const vazio = resumo.querySelector(".resumo__vazio--cerveja");
    const sequencia = resumo.querySelector(".resumo__sequencia");
    const sequenciaVazia = resumo.querySelector(".resumo__sequencia-vazia");
    const dica = resumo.querySelector(".resumo__dica");
    const harmonizacao = resumo.querySelector(".resumo__harmonizacao");
    const harmonizacaoNome = resumo.querySelector(".resumo__harmonizacao-nome");
    const vazioPrato = resumo.querySelector(".resumo__vazio--prato");
    const avancar = resumo.querySelector(".resumo__botao");

    function criarBotaoRemover(cerveja) {
        const remover = elemento("button", "resumo__remover", "×");
        remover.type = "button";
        remover.dataset.cerveja = cerveja.chave;
        remover.setAttribute("aria-label", `Remover ${cerveja.nome}`);
        return remover;
    }

    function criarItem(chave) {
        const cerveja = obterCerveja(chave);
        const item = elemento("li", "resumo__item");

        item.append(
            imagem(cerveja.imagens.garrafa),
            elemento("span", "resumo__item-nome", cerveja.nome),
            criarBotaoRemover(cerveja),
        );
        return item;
    }

    function criarPasso(chave, posicao) {
        const passo = elemento("li");

        passo.append(
            elemento("span", "resumo__marcador", String(posicao)),
            elemento("span", "", obterCerveja(chave).nome),
        );
        return passo;
    }

    function atualizarPainel() {
        const total = escolhidas.size;

        contador.textContent =
            total === 0
                ? "Nenhum rótulo escolhido"
                : `${total} ${total === 1 ? "rótulo escolhido" : "rótulos escolhidos"}`;

        lista.replaceChildren(...[...escolhidas].map(criarItem));
        vazio.hidden = total > 0;

        const ordenadas = [...escolhidas].sort((a, b) => obterCerveja(a).ordem - obterCerveja(b).ordem);
        sequencia.replaceChildren(...ordenadas.map((chave, indice) => criarPasso(chave, indice + 1)));
        sequencia.hidden = total < 2;
        sequenciaVazia.hidden = total >= 2;
        dica.hidden = total < 2;

        avancar.disabled = total === 0;
        document.dispatchEvent(new CustomEvent("selecao:alterada", {
            detail: ordenadas.map(obterCerveja),
        }));

        botoes.forEach((botao) => {
            const selecionada = escolhidas.has(botao.dataset.cerveja);

            botao.setAttribute("aria-pressed", String(selecionada));
            botao.querySelector(".rotulo__botao-icone").textContent = selecionada ? "✓" : "+";
            botao.querySelector(".rotulo__botao-texto").textContent = selecionada ? "Selecionada" : "Adicionar";
        });
    }

    botoes.forEach((botao) => {
        botao.addEventListener("click", () => {
            const chave = botao.dataset.cerveja;

            if (escolhidas.has(chave)) {
                escolhidas.delete(chave);
            } else {
                escolhidas.add(chave);
            }

            atualizarPainel();
        });
    });

    lista.addEventListener("click", (evento) => {
        const remover = evento.target.closest(".resumo__remover");

        if (remover) {
            escolhidas.delete(remover.dataset.cerveja);
            atualizarPainel();
        }
    });

    document.addEventListener("harmonizacao:alterada", (evento) => {
        const escolha = evento.detail;

        if (escolha) {
            harmonizacao.dataset.categoria = escolha.categoria;
            harmonizacaoNome.textContent = escolha.nome;
        }

        harmonizacao.hidden = !escolha;
        vazioPrato.hidden = Boolean(escolha);
    });

    atualizarPainel();
}
