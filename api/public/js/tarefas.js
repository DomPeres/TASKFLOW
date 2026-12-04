
// ==============================
// ELEMENTOS DA PÁGINA
// ==============================

const projetoNome = document.getElementById("projeto-nome");
const projetoDescricao = document.getElementById("projeto-descricao");

const resumoTarefas = document.getElementById("resumo-tarefas");
const resumoProgresso = document.getElementById("resumo-progresso");
const barraProgresso = document.getElementById("barra-progresso");

const listaTarefas = document.getElementById("lista-tarefas");
const tarefasMensagem = document.getElementById("tarefas-mensagem");

const modalTarefa = document.getElementById("modal-tarefa");
const formNovaTarefa = document.getElementById("form-nova-tarefa");
const abrirModalTarefa = document.getElementById("abrir-modal-tarefa");
const fecharModalTarefa = document.getElementById("fechar-modal-tarefa");

const tarefaTitulo = document.getElementById("tarefa-titulo");
const tarefaDescricao = document.getElementById("tarefa-descricao");
const tarefaPrioridade = document.getElementById("tarefa-prioridade");
const tarefaDataInicio = document.getElementById("tarefa-data-inicio");
const tarefaDataPrazo = document.getElementById("tarefa-data-prazo");
const novaTarefaMensagem = document.getElementById("nova-tarefa-mensagem");

// ==============================
// CONFIGURAÇÕES
// ==============================

const parametrosURL = new URLSearchParams(window.location.search);
const projetoId = parametrosURL.get("projeto");

let projetoAtual = null;
let tarefasAtuais = [];

// ==============================
// FUNÇÕES AUXILIARES
// ==============================

function exibirMensagem(elemento, mensagem, tipo = "") {
    elemento.textContent = mensagem;
    elemento.className = "mensagem";

    if (tipo) {
        elemento.classList.add(tipo);
    }
}

function obterDados(resposta) {
    if (!resposta.ok || resposta.dados === undefined || resposta.dados === null) {
        throw new Error(resposta.mensagem || "Não foi possível realizar a operação.");
    }

    return resposta.dados;
}

async function requisicaoAPI(url, opcoes = {}) {
    const resposta = await fetch(url, {
        credentials: "same-origin",
        ...opcoes,
        headers: {
            ...(opcoes.body ? { "Content-Type": "application/json" } : {}),
            ...opcoes.headers
        }
    });

    if (resposta.status === 401) {
        window.location.href = "index.html";
        throw new Error("Sua sessão expirou. Faça login novamente.");
    }

    const dados = await resposta.json();

    return obterDados({
        ok: resposta.ok && dados.sucesso !== false,
        mensagem: dados.mensagem,
        dados: dados.dados
    });
}

function formatarData(data) {
    if (!data) {
        return "Não definida";
    }

    const somenteData = String(data).split("T")[0];
    const partes = somenteData.split("-");

    if (partes.length !== 3) {
        return "Data inválida";
    }

    const [ano, mes, dia] = partes;
    const dataLocal = new Date(
        Number(ano),
        Number(mes) - 1,
        Number(dia)
    );

    return dataLocal.toLocaleDateString("pt-BR");
}

function obterTextoStatus(status) {
    const textos = {
        pendente: "Pendente",
        em_andamento: "Em andamento",
        concluido: "Concluída"
    };

    return textos[status] || status;
}

function obterTextoPrioridade(prioridade) {
    const textos = {
        baixa: "Prioridade baixa",
        media: "Prioridade média",
        alta: "Prioridade alta"
    };

    return textos[prioridade] || prioridade;
}

// ==============================
// CARREGAR PROJETO
// ==============================

async function carregarProjeto() {
    const dados = await requisicaoAPI(
        `../projects-detail/index.php?id=${encodeURIComponent(projetoId)}`
    );

    projetoAtual = dados;

    projetoNome.textContent = projetoAtual.nome || "Projeto sem nome";
    projetoDescricao.textContent =
        projetoAtual.descricao || "Nenhuma descrição cadastrada.";

    document.title = `TaskFlow | ${projetoAtual.nome || "Tarefas"}`;
}

// ==============================
// CARREGAR TAREFAS
// ==============================

async function carregarTarefas() {
    exibirMensagem(tarefasMensagem, "Carregando tarefas...");

    const dados = await requisicaoAPI(
        `../tasks/index.php?project_id=${encodeURIComponent(projetoId)}`
    );

    tarefasAtuais = Array.isArray(dados) ? dados : [];

    atualizarResumo();
    renderizarTarefas();
}

// ==============================
// ATUALIZAR RESUMO
// ==============================

function atualizarResumo() {
    const total = tarefasAtuais.length;

    const concluidas = tarefasAtuais.filter(
        tarefa => tarefa.status === "concluido"
    ).length;

    const percentual = total > 0
        ? Math.round((concluidas / total) * 100)
        : 0;

    resumoTarefas.textContent =
        `${total} ${total === 1 ? "tarefa" : "tarefas"} (${concluidas} concluídas)`;

    resumoProgresso.textContent = `${percentual}% concluído`;

    barraProgresso.style.width = `${percentual}%`;
}

// ==============================
// RENDERIZAR TAREFAS
// ==============================

function renderizarTarefas() {
    listaTarefas.replaceChildren();

    if (tarefasAtuais.length === 0) {
        exibirMensagem(
            tarefasMensagem,
            "Este projeto ainda não possui tarefas."
        );
        return;
    }

    exibirMensagem(tarefasMensagem, "");

    tarefasAtuais.forEach(tarefa => {
        const card = document.createElement("article");
        card.className = "task-card";

        if (tarefa.status === "concluido") {
            card.classList.add("completed");
        }

        const informacoes = document.createElement("div");
        informacoes.className = "task-info";

        const titulo = document.createElement("h3");
        titulo.textContent = tarefa.titulo;

        const descricao = document.createElement("p");
        descricao.textContent =
            tarefa.descricao || "Sem descrição.";

        const detalhes = document.createElement("div");
        detalhes.className = "task-details";

        const status = document.createElement("span");
        status.className = "task-badge task-status";
        status.textContent = obterTextoStatus(tarefa.status);

        const prioridade = document.createElement("span");
        prioridade.className = "task-badge task-priority";
        prioridade.textContent = obterTextoPrioridade(tarefa.prioridade);

        const prazo = document.createElement("span");
        prazo.className = "task-badge";
        prazo.textContent = `Prazo: ${formatarData(tarefa.data_prazo)}`;

        detalhes.append(status, prioridade, prazo);

        informacoes.append(titulo, descricao, detalhes);

        const acoes = document.createElement("div");
        acoes.className = "task-actions";

        const botaoStatus = document.createElement("button");
        botaoStatus.type = "button";

        botaoStatus.textContent = tarefa.status === "concluido"
            ? "Reabrir tarefa"
            : "Concluir tarefa";

        botaoStatus.addEventListener("click", () => {
            alterarStatus(tarefa);
        });

        acoes.appendChild(botaoStatus);

        card.append(informacoes, acoes);

        listaTarefas.appendChild(card);
    });
}

// ==============================
// CONCLUIR OU REABRIR TAREFA
// ==============================

async function alterarStatus(tarefa) {
    const novoStatus = tarefa.status === "concluido"
        ? "pendente"
        : "concluido";

    try {
        await requisicaoAPI(
            `../tasks-detail/index.php?id=${encodeURIComponent(tarefa.id)}`,
            {
                method: "PATCH",
                body: JSON.stringify({
                    status: novoStatus
                })
            }
        );

        await carregarTarefas();

    } catch (erro) {
        exibirMensagem(
            tarefasMensagem,
            erro.message,
            "erro"
        );
    }
}

// ==============================
// ABRIR E FECHAR MODAL
// ==============================

abrirModalTarefa.addEventListener("click", () => {
    formNovaTarefa.reset();
    exibirMensagem(novaTarefaMensagem, "");
    modalTarefa.showModal();
});

fecharModalTarefa.addEventListener("click", () => {
    modalTarefa.close();
});

// ==============================
// CRIAR NOVA TAREFA
// ==============================

formNovaTarefa.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const titulo = tarefaTitulo.value.trim();
    const descricao = tarefaDescricao.value.trim();
    const prioridade = tarefaPrioridade.value;

    const dataInicio = tarefaDataInicio.value || null;
    const dataPrazo = tarefaDataPrazo.value || null;

    if (!titulo) {
        exibirMensagem(
            novaTarefaMensagem,
            "Informe o título da tarefa.",
            "erro"
        );
        return;
    }

    if (dataInicio && dataPrazo && dataPrazo < dataInicio) {
        exibirMensagem(
            novaTarefaMensagem,
            "A data de prazo não pode ser anterior à data de início.",
            "erro"
        );
        return;
    }

    try {
        exibirMensagem(novaTarefaMensagem, "Criando tarefa...");

        await requisicaoAPI("../tasks/index.php", {
            method: "POST",
            body: JSON.stringify({
                project_id: Number(projetoId),
                titulo: titulo,
                descricao: descricao,
                prioridade: prioridade,
                data_inicio: dataInicio,
                data_prazo: dataPrazo
            })
        });

        modalTarefa.close();
        formNovaTarefa.reset();

        await carregarTarefas();

    } catch (erro) {
        exibirMensagem(
            novaTarefaMensagem,
            erro.message,
            "erro"
        );
    }
});

// ==============================
// INICIALIZAÇÃO DA PÁGINA
// ==============================

async function iniciarPagina() {
    if (!projetoId || !/^\d+$/.test(projetoId) || Number(projetoId) <= 0) {
        exibirMensagem(
            tarefasMensagem,
            "Projeto inválido. Volte à página de projetos e selecione um projeto.",
            "erro"
        );

        projetoNome.textContent = "Projeto não identificado";
        projetoDescricao.textContent = "Não foi possível identificar o projeto.";

        abrirModalTarefa.disabled = true;
        return;
    }

    try {
        await carregarProjeto();
        await carregarTarefas();

    } catch (erro) {
        exibirMensagem(
            tarefasMensagem,
            erro.message,
            "erro"
        );

        projetoNome.textContent = "Não foi possível carregar o projeto";
    }
}

iniciarPagina();
