
function criarElemento(tag, classe, texto) {
    const elemento = document.createElement(tag);

    if (classe) {
        elemento.className = classe;
    }

    if (texto !== undefined && texto !== null) {
        elemento.textContent = texto;
    }

    return elemento;
}

const STATUS_TEXTO = {
    ativo: "Em andamento",
    arquivado: "Arquivado",
    concluido: "Concluído"
};

function calcularProgresso(total, concluidas) {
    total = Number(total) || 0;
    concluidas = Number(concluidas) || 0;

    const percentual = total > 0
        ? Math.round((concluidas / total) * 100)
        : 0;

    return {
        total,
        concluidas,
        percentual,
        finalizado: total > 0 && concluidas === total
    };
}

function obterStatusExibicao(statusBruto, progresso) {
    if (progresso.finalizado) {
        return "concluido";
    }

    return statusBruto;
}

function textoDosErros(erros) {
    if (Array.isArray(erros)) {
        return erros.join(", ");
    }

    return String(erros || "Ocorreu um erro.");
}
