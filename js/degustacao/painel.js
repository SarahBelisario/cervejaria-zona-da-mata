const botoes = document.querySelectorAll("[data-painel-abrir]");

if (botoes.length) {
    const paineis = [...botoes]
        .map((botao) => document.getElementById(botao.getAttribute("aria-controls")))
        .filter(Boolean);

    function fechar(painel, focar = false) {
        painel.classList.remove("painel--aberto");
        const botao = document.querySelector(`[aria-controls="${painel.id}"]`);
        botao?.setAttribute("aria-expanded", "false");

        if (focar) botao?.focus();
    }

    function fecharTodos(focar = false) {
        paineis.forEach((painel) => fechar(painel, focar));
        document.body.classList.remove("painel-aberto");
    }

    botoes.forEach((botao) => {
        const painel = document.getElementById(botao.getAttribute("aria-controls"));

        if (!painel) return;

        botao.addEventListener("click", () => {
            const aberto = painel.classList.contains("painel--aberto");

            fecharTodos();

            if (aberto) return;

            painel.classList.add("painel--aberto");
            botao.setAttribute("aria-expanded", "true");
            document.body.classList.add("painel-aberto");
            painel.querySelector("[data-painel-fechar]")?.focus();
        });

        painel.querySelector("[data-painel-fechar]")?.addEventListener("click", () => {
            fechar(painel, true);
            document.body.classList.remove("painel-aberto");
        });
    });

    document.addEventListener("keydown", (evento) => {
        if (evento.key !== "Escape") return;

        const painelAberto = paineis.find((painel) => painel.classList.contains("painel--aberto"));
        if (painelAberto) fechar(painelAberto, true);
        if (!paineis.some((painel) => painel.classList.contains("painel--aberto"))) {
            document.body.classList.remove("painel-aberto");
        }
    });

    document.addEventListener("degustacao:etapa", () => fecharTodos());
}
