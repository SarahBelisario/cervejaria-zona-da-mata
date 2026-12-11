import { criarResultado } from "./resultado.js";
import { atualizarFicha, iniciarFicha } from "./ficha.js";
import { ETAPA_PALADAR, ETAPA_SELECAO, ETAPA_RESULTADO } from "./constantes.js";

const TITULOS_DAS_ETAPAS = {
    [ETAPA_PALADAR]: "#titulo-paladar",
    [ETAPA_SELECAO]: "#titulo-selecao",
    [ETAPA_RESULTADO]: "#titulo-resultado",
};

const TEXTOS_DE_VOLTAR = {
    [ETAPA_SELECAO]: "Voltar ao paladar",
    [ETAPA_RESULTADO]: "Voltar à seleção",
};

const degustacao = document.querySelector(".degustacao");

if (degustacao) {
    const nomesRespostas = ["intensidade", "amargor", "aromas"];
    const formulario = degustacao.querySelector(".paladar__formulario");
    const continuar = formulario.querySelector(".paladar__avancar");
    const paineis = degustacao.querySelectorAll("[data-etapa]");
    const indicadores = degustacao.querySelectorAll(".etapas__item");
    const navegacao = degustacao.querySelector(".navegacao");
    const voltar = navegacao.querySelector("button");
    const textoVoltar = navegacao.querySelector(".navegacao__texto");
    const listaResultado = degustacao.querySelector(".resultado__lista");
    let etapa = ETAPA_PALADAR;
    let paladarConcluido = false;
    let escolhidas = [];
    let prato = null;

    function respostasCompletas() {
        return nomesRespostas.every((nome) => formulario.querySelector(`input[name="${nome}"]:checked`));
    }

    function etapaDisponivel(numero) {
        if (numero > ETAPA_PALADAR && !paladarConcluido) return false;
        if (numero === ETAPA_RESULTADO && escolhidas.length === 0) return false;
        return true;
    }

    function estadoDoIndicador(posicao, atual) {
        if (posicao < atual) return "concluida";
        if (posicao === atual) return "atual";
        return "pendente";
    }

    function atualizarIndicadores(numero) {
        indicadores.forEach((item, indice) => {
            const posicao = indice + 1;
            item.dataset.estado = estadoDoIndicador(posicao, numero);
            item.querySelector(".etapas__marcador").textContent = posicao < numero ? "✓" : String(posicao);
            if (posicao === numero) item.setAttribute("aria-current", "step");
            else item.removeAttribute("aria-current");
        });
    }

    function focarTitulo(numero) {
        degustacao.querySelector(TITULOS_DAS_ETAPAS[numero]).focus({ preventScroll: true });
        degustacao.querySelector(".etapas").scrollIntoView({ block: "start" });
    }

    function mostrarEtapa(numero, focar = true) {
        if (!etapaDisponivel(numero)) return;
        etapa = numero;
        document.dispatchEvent(new CustomEvent("degustacao:etapa", { detail: numero }));
        paineis.forEach((painel) => {
            painel.hidden = Number(painel.dataset.etapa) !== numero;
        });
        atualizarIndicadores(numero);
        navegacao.hidden = numero === ETAPA_PALADAR;
        textoVoltar.textContent = TEXTOS_DE_VOLTAR[numero] ?? "";
        if (focar) focarTitulo(numero);
    }

    function recomendar() {
        const respostas = new FormData(formulario);
        const pontos = { pilsen: 0, ipa: 0, humberto: 0 };
        for (const valor of respostas.values()) pontos[valor] += 1;
        const preferencia = respostas.get("aromas");
        const indicada = Object.keys(pontos).sort(
            (a, b) => pontos[b] - pontos[a] || Number(b === preferencia) - Number(a === preferencia),
        )[0];
        degustacao.querySelectorAll(".rotulo").forEach((rotulo) => {
            const selo = rotulo.querySelector(".rotulo__recomendacao");
            selo.hidden = rotulo.querySelector("[data-cerveja]").dataset.cerveja !== indicada;
        });
    }

    function montarResultado() {
        listaResultado.replaceChildren(...escolhidas.map(criarResultado));
        atualizarFicha(escolhidas, prato);
    }

    formulario.addEventListener("change", () => {
        continuar.disabled = !respostasCompletas();
        paladarConcluido = false;
    });
    formulario.addEventListener("submit", (evento) => {
        evento.preventDefault();
        if (!respostasCompletas()) return;
        paladarConcluido = true;
        recomendar();
        mostrarEtapa(ETAPA_SELECAO);
    });
    document.addEventListener("selecao:alterada", (evento) => {
        escolhidas = evento.detail;
    });
    document.addEventListener("harmonizacao:alterada", (evento) => {
        prato = evento.detail;
    });
    degustacao.querySelector(".resumo__botao").addEventListener("click", () => {
        if (etapa !== ETAPA_SELECAO || !paladarConcluido || escolhidas.length === 0) return;
        montarResultado();
        mostrarEtapa(ETAPA_RESULTADO);
    });
    voltar.addEventListener("click", () => {
        if (etapa > ETAPA_PALADAR) mostrarEtapa(etapa - 1);
    });
    iniciarFicha(() => ({ cervejas: escolhidas, prato }));
    continuar.disabled = !respostasCompletas();
    mostrarEtapa(ETAPA_PALADAR, false);
}
