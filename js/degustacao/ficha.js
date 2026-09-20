import { obterRegistro, salvarRegistros } from "./resultado.js";

const ficha = document.querySelector(".ficha");
let selecao = [];
let harmonizacao = null;

export function atualizarFicha(cervejas, prato) {
    selecao = cervejas;
    harmonizacao = prato;
    ficha.querySelector(".ficha__contador").textContent =
        cervejas.length + (cervejas.length === 1 ? " rótulo selecionado" : " rótulos selecionados");
    ficha.querySelector(".ficha__prato").textContent = prato?.nome || "Nenhuma escolhida";
    ficha.querySelector(".ficha__sugestao").textContent = prato ? "Sugestão: " + prato.cerveja + "." : "";
    ficha.querySelector(".ficha__harmonizacao img").hidden = !prato;
    ficha.querySelector(".ficha__status").textContent = "";
}

function elemento(tag, classe, texto) {
    const no = document.createElement(tag);
    if (classe) no.className = classe;
    if (texto) no.textContent = texto;
    return no;
}

function imagem(caminho, classe, descricao = "") {
    const img = elemento("img", classe);
    img.src = caminho;
    img.alt = descricao;
    return img;
}

function criarImpressao() {
    const garrafas = {
        pilsen: "cerveja-garrafa-wilmar-sem-fundo.png",
        ipa: "cerveja-garrafa-edgar-sem-fundo.png",
        humberto: "cerveja-garrafa-humberto-sem-fundo.png",
    };
    const pagina = elemento("section", "impressao");
    pagina.setAttribute("aria-label", "Ficha de degustação para impressão");
    const cabecalho = elemento("div", "impressao__cabecalho");
    cabecalho.append(
        imagem("assets/titulo-zona-da-mata-escura.png", "impressao__marca", "Cervejaria Zona da Mata"),
        elemento("h1", "", "Minha degustação"),
        elemento("p", "", "Uma seleção de sabores para você explorar."),
    );
    pagina.append(cabecalho);
    const lista = elemento("ol", "impressao__lista");
    selecao.forEach((cerveja, indice) => {
        const registro = obterRegistro(cerveja.chave);
        const item = elemento("li", "impressao__cerveja");
        const conteudo = elemento("div", "impressao__conteudo");
        conteudo.append(
            elemento("h2", "", (indice + 1) + ". " + cerveja.nome),
            elemento("p", "", registro.perfil),
            elemento("p", "impressao__orientacao", registro.orientacao),
        );
        const estrelas = elemento("div", "impressao__estrelas");
        estrelas.setAttribute("aria-label", registro.nota ? "Avaliação: " + registro.nota + " de 5" : "Sem avaliação");
        for (let nota = 1; nota <= 5; nota += 1) {
            const estrela = elemento("span", "icone impressao__estrela");
            estrela.classList.toggle("impressao__estrela--preenchida", nota <= registro.nota);
            estrela.setAttribute("aria-hidden", "true");
            estrelas.append(estrela);
        }
        conteudo.append(estrelas, elemento("p", "impressao__rotulo", "Suas anotações"));
        conteudo.append(elemento("p", "impressao__anotacoes", registro.anotacoes || "Ainda sem anotações."));
        item.append(imagem("assets/img/" + garrafas[cerveja.chave], "impressao__garrafa"), conteudo);
        lista.append(item);
    });
    pagina.append(lista);
    const prato = elemento("div", "impressao__harmonizacao");
    const texto = elemento("div");
    texto.append(
        elemento("h2", "", "Harmonização escolhida"),
        elemento("p", "", harmonizacao?.nome || "Nenhuma escolhida"),
    );
    if (harmonizacao) texto.append(elemento("p", "", "Sugestão: " + harmonizacao.cerveja + "."));
    prato.append(imagem("assets/icons/talher-verde-icon.png", "impressao__talher"), texto);
    pagina.append(prato);
    const rodape = elemento("div", "impressao__rodape");
    rodape.append(
        elemento("p", "", "Cataguases — MG"),
        elemento("p", "", "Beba com sabor. Beba com responsabilidade. +18"),
    );
    pagina.append(rodape);
    return pagina;
}

async function abrirJanelaImpressao(pagina) {
    const janela = window.open("", "_blank");

    if (!janela) throw new Error("A janela de impressão foi bloqueada.");

    const folhaDeEstilo = new URL("styles/index.css", document.baseURI).href;
    janela.document.write(`
        <!doctype html>
        <html lang="pt-BR">
          <head>
            <meta charset="UTF-8" />
            <title>Minha degustação | Zona da Mata</title>
            <link rel="stylesheet" href="${folhaDeEstilo}" />
          </head>
          <body></body>
        </html>
    `);
    janela.document.close();
    janela.document.body.append(pagina);

    const folha = janela.document.querySelector('link[rel="stylesheet"]');
    if (!folha.sheet) {
        await new Promise((resolver, rejeitar) => {
            folha.addEventListener("load", resolver, { once: true });
            folha.addEventListener("error", rejeitar, { once: true });
        });
    }

    return janela;
}

if (ficha) {
    const status = ficha.querySelector(".ficha__status");
    const botaoPdf = ficha.querySelector(".ficha__pdf");
    ficha.querySelector(".ficha__salvar").addEventListener("click", () => {
        try {
            salvarRegistros();
            status.textContent = "Avaliações e anotações salvas neste navegador.";
        } catch {
            status.textContent = "Não foi possível salvar neste navegador. Você ainda pode gerar o PDF.";
        }
    });
    botaoPdf.addEventListener("click", async () => {
        if (!selecao.length) return;
        botaoPdf.disabled = true;
        let pagina;
        let janela;
        try {
            pagina = criarImpressao();
            janela = await abrirJanelaImpressao(pagina);
            await Promise.all([...janela.document.images].map((img) => img.decode()));
            await janela.document.fonts.ready;
            status.textContent = 'Na janela de impressão, escolha "Salvar como PDF".';
            janela.focus();
            janela.print();
        } catch {
            pagina?.remove();
            janela?.close();
            status.textContent = "Não foi possível preparar a ficha. Tente novamente.";
        } finally {
            botaoPdf.disabled = false;
        }
    });
}
