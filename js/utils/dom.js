export function elemento(tag, classe, texto) {
    const no = document.createElement(tag);
    if (classe) no.className = classe;
    if (texto) no.textContent = texto;
    return no;
}

export function imagem(caminho, classe, descricao = "") {
    const img = elemento("img", classe);
    img.src = caminho;
    img.alt = descricao;
    return img;
}
