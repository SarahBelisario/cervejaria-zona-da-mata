const degustacao = document.querySelector(".degustacao");

if (degustacao) {
    const formulario = degustacao.querySelector(".paladar__formulario");
    const continuar = formulario.querySelector(".paladar__avancar");
    const paineis = degustacao.querySelectorAll("[data-etapa]");
    const indicadores = degustacao.querySelectorAll(".etapas__item");
    const navegacao = degustacao.querySelector(".navegacao");
    const voltar = navegacao.querySelector("button");
    const textoVoltar = navegacao.querySelector(".navegacao__texto");
    const listaResultado = degustacao.querySelector(".resultado__lista");
    const pratoResultado = degustacao.querySelector(".resultado__harmonizacao");
    let etapa = 1;
    let paladarConcluido = false;
    let escolhidas = [];
    let prato = null;

    function respostasCompletas() {
        return ["intensidade", "amargor", "aromas"].every(
            (nome) => formulario.querySelector('input[name="' + nome + '"]:checked'),
        );
    }

    function mostrarEtapa(numero, focar = true) {
        if (numero > 1 && !paladarConcluido) return;
        if (numero === 3 && escolhidas.length === 0) return;
        etapa = numero;
        paineis.forEach((painel) => {
            painel.hidden = Number(painel.dataset.etapa) !== numero;
        });
        indicadores.forEach((item, indice) => {
            const posicao = indice + 1;
            item.dataset.estado = posicao < numero ? "concluida" : posicao === numero ? "atual" : "pendente";
            item.querySelector(".etapas__marcador").textContent = posicao < numero ? "✓" : String(posicao);
            if (posicao === numero) item.setAttribute("aria-current", "step");
            else item.removeAttribute("aria-current");
        });
        navegacao.hidden = numero === 1;
        textoVoltar.textContent = numero === 3 ? "Voltar à seleção" : "Voltar ao paladar";
        if (focar) {
            const titulo = degustacao.querySelector(
                numero === 1 ? "#titulo-paladar" : numero === 2 ? "#titulo-selecao" : "#titulo-resultado",
            );
            titulo.focus({ preventScroll: true });
            degustacao.querySelector(".etapas").scrollIntoView({ block: "start" });
        }
    }

    function recomendar() {
        const respostas = new FormData(formulario);
        const pontos = { pilsen: 0, ipa: 0, humberto: 0 };
        for (const valor of respostas.values()) pontos[valor] += 1;
        // Em empate, a preferência de aromas decide a recomendação.
        const preferencia = respostas.get("aromas");
        const indicada = Object.keys(pontos).sort(
            (a, b) => pontos[b] - pontos[a] || Number(b === preferencia) - Number(a === preferencia),
        )[0];
        degustacao.querySelectorAll(".rotulo").forEach((rotulo) => {
            let selo = rotulo.querySelector(".rotulo__recomendacao");
            if (!selo) {
                selo = document.createElement("span");
                selo.className = "rotulo__recomendacao";
                const estrela = document.createElement("span");
                estrela.className = "icone rotulo__recomendacao-icone";
                estrela.setAttribute("aria-hidden", "true");
                selo.append(estrela, "Combina com seu paladar");
                rotulo.prepend(selo);
            }
            selo.hidden = rotulo.querySelector("[data-cerveja]").dataset.cerveja !== indicada;
        });
    }

    function montarResultado() {
        listaResultado.replaceChildren(...escolhidas.map((cerveja) => {
            const item = document.createElement("li");
            const imagem = document.createElement("img");
            imagem.src = cerveja.imagem;
            imagem.alt = "";
            const titulo = document.createElement("h3");
            titulo.textContent = cerveja.nome;
            item.append(imagem, titulo);
            return item;
        }));
        pratoResultado.textContent = prato
            ? "Harmonização escolhida: " + prato.nome + "."
            : "Você não selecionou uma harmonização.";
    }

    formulario.addEventListener("change", () => {
        continuar.disabled = !respostasCompletas();
        paladarConcluido = false;
    });
    formulario.addEventListener("submit", (evento) => {
        evento.preventDefault();
        if (!respostasCompletas() || !formulario.reportValidity()) return;
        paladarConcluido = true;
        recomendar();
        mostrarEtapa(2);
    });
    document.addEventListener("selecao:alterada", (evento) => {
        escolhidas = evento.detail;
    });
    document.addEventListener("harmonizacao:alterada", (evento) => {
        prato = evento.detail;
    });
    degustacao.querySelector(".resumo__botao").addEventListener("click", () => {
        if (etapa !== 2 || !paladarConcluido || escolhidas.length === 0) return;
        montarResultado();
        mostrarEtapa(3);
    });
    voltar.addEventListener("click", () => {
        if (etapa > 1) mostrarEtapa(etapa - 1);
    });
    continuar.disabled = !respostasCompletas();
    mostrarEtapa(1, false);
}
