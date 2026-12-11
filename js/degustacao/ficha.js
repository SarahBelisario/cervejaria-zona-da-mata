import { obterRegistro, salvarRegistros } from "./resultado.js";
import { elemento, imagem } from "../utils/dom.js";
import { NOTA_MAXIMA } from "./constantes.js";

const ficha = document.querySelector(".ficha");

export function atualizarFicha(cervejas, prato) {
    const rotulos = cervejas.length === 1 ? "rótulo selecionado" : "rótulos selecionados";
    ficha.querySelector(".ficha__contador").textContent = `${cervejas.length} ${rotulos}`;
    ficha.querySelector(".ficha__prato").textContent = prato?.nome || "Nenhuma escolhida";
    ficha.querySelector(".ficha__sugestao").textContent = prato ? `Sugestão: ${prato.cerveja}.` : "";
    ficha.querySelector(".ficha__harmonizacao img").hidden = !prato;
    ficha.querySelector(".ficha__status").textContent = "";
}

function criarCabecalho() {
    const cabecalho = elemento("div", "impressao__cabecalho");
    cabecalho.append(
        imagem("assets/titulo-zona-da-mata-escura.png", "impressao__marca", "Cervejaria Zona da Mata"),
        elemento("h1", "", "Minha degustação"),
        elemento("p", "", "Uma seleção de sabores para você explorar."),
    );
    return cabecalho;
}

function criarEstrelas(nota) {
    const estrelas = elemento("div", "impressao__estrelas");
    estrelas.setAttribute("aria-label", nota ? `Avaliação: ${nota} de ${NOTA_MAXIMA}` : "Sem avaliação");

    for (let posicao = 1; posicao <= NOTA_MAXIMA; posicao += 1) {
        const estrela = elemento("span", "icone impressao__estrela");
        estrela.classList.toggle("impressao__estrela--preenchida", posicao <= nota);
        estrela.setAttribute("aria-hidden", "true");
        estrelas.append(estrela);
    }

    return estrelas;
}

function criarItemCerveja(cerveja, indice) {
    const registro = obterRegistro(cerveja.chave);
    const conteudo = elemento("div", "impressao__conteudo");
    conteudo.append(
        elemento("h2", "", `${indice + 1}. ${cerveja.nome}`),
        elemento("p", "", cerveja.perfil),
        elemento("p", "impressao__orientacao", cerveja.orientacao),
        criarEstrelas(registro.nota),
        elemento("p", "impressao__rotulo", "Suas anotações"),
        elemento("p", "impressao__anotacoes", registro.anotacoes || "Ainda sem anotações."),
    );

    const item = elemento("li", "impressao__cerveja");
    item.append(imagem(cerveja.imagens.garrafaSemFundo, "impressao__garrafa"), conteudo);
    return item;
}

function criarListaCervejas(cervejas) {
    const lista = elemento("ol", "impressao__lista");
    lista.append(...cervejas.map(criarItemCerveja));
    return lista;
}

function criarHarmonizacao(prato) {
    const texto = elemento("div");
    texto.append(
        elemento("h2", "", "Harmonização escolhida"),
        elemento("p", "", prato?.nome || "Nenhuma escolhida"),
    );
    if (prato) texto.append(elemento("p", "", `Sugestão: ${prato.cerveja}.`));

    const harmonizacao = elemento("div", "impressao__harmonizacao");
    harmonizacao.append(imagem("assets/icons/talher-verde-icon.png", "impressao__talher"), texto);
    return harmonizacao;
}

function criarRodape() {
    const rodape = elemento("div", "impressao__rodape");
    rodape.append(
        elemento("p", "", "Cataguases — MG"),
        elemento("p", "", "Beba com sabor. Beba com responsabilidade. +18"),
    );
    return rodape;
}

function criarImpressao(cervejas, prato) {
    const pagina = elemento("section", "impressao");
    pagina.setAttribute("aria-label", "Ficha de degustação para impressão");
    pagina.append(
        criarCabecalho(),
        criarListaCervejas(cervejas),
        criarHarmonizacao(prato),
        criarRodape(),
    );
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

async function imprimirFicha(cervejas, prato, status) {
    let pagina;
    let janela;
    try {
        pagina = criarImpressao(cervejas, prato);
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
    }
}

export function iniciarFicha(obterDegustacao) {
    if (!ficha) return;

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
        const { cervejas, prato } = obterDegustacao();
        if (!cervejas.length) return;

        botaoPdf.disabled = true;
        await imprimirFicha(cervejas, prato, status);
        botaoPdf.disabled = false;
    });
}
