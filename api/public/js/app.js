
// Elementos da tela de login
const areaLogin = document.getElementById("area-login");
const areaProjetos = document.getElementById("area-projetos");
const formLogin = document.getElementById("form-login");
const loginEmail = document.getElementById("login-email");
const loginSenha = document.getElementById("login-senha");
const mensagemLogin = document.getElementById("login-mensagem");

// Elementos dos projetos
const mensagemProjetos = document.getElementById("projetos-mensagem");
const listaProjetos = document.getElementById("projetos-lista");
const totalProjetos = document.getElementById("total-projetos");

// Elementos do modal
const botaoAbrirModal = document.getElementById("abrir-modal-projeto");
const modalProjeto = document.getElementById("modal-projeto");
const formularioNovoProjeto = document.getElementById("form-novo-projeto");
const campoNomeProjeto = document.getElementById("novo-projeto-nome");
const campoDescricaoProjeto = document.getElementById("novo-projeto-descricao");
const mensagemNovoProjeto = document.getElementById("novo-projeto-mensagem");
const botaoFecharModal = document.getElementById("fechar-modal-projeto");

// Elementos do menu
const navVisaoGeral = document.getElementById("nav-visao-geral");
const navProjetos = document.getElementById("nav-projetos");
const secaoProjetos = document.getElementById("secao-projetos");
const cabecalhoPagina = document.querySelector(".page-heading");


// LOGIN
formLogin.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    mensagemLogin.textContent = "Entrando...";
    mensagemLogin.className = "mensagem";

    const email = loginEmail.value.trim();
    const senha = loginSenha.value;

    try {
        const resposta = await fetch("../auth/login.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                senha: senha
            })
        });

        const resultado = await resposta.json();

        if (!resposta.ok || !resultado.sucesso) {
            mensagemLogin.textContent = textoDosErros(resultado.mensagem);
            mensagemLogin.className = "mensagem erro";
            return;
        }

        areaLogin.hidden = true;
        areaProjetos.hidden = false;

        await carregarProjetos();

    } catch (erro) {
        console.error("Erro ao realizar login:", erro);
        mensagemLogin.textContent = "Não foi possível conectar ao servidor.";
        mensagemLogin.className = "mensagem erro";
    }
});


// CARREGAR PROJETOS
async function carregarProjetos() {
    mensagemProjetos.textContent = "Carregando projetos...";
    mensagemProjetos.className = "mensagem";
    listaProjetos.replaceChildren();

    try {
        const resposta = await fetch("../projects/index.php");
        const resultado = await resposta.json();

        if (!resposta.ok || !resultado.sucesso) {
            mensagemProjetos.textContent = textoDosErros(resultado.mensagem);
            mensagemProjetos.className = "mensagem erro";
            return;
        }

        const projetos = resultado.dados;

        totalProjetos.textContent = Array.isArray(projetos)
            ? projetos.length
            : 0;

        if (!Array.isArray(projetos) || projetos.length === 0) {
            mensagemProjetos.textContent = "Nenhum projeto encontrado.";
            mensagemProjetos.className = "mensagem";
            return;
        }

        projetos.forEach((projeto) => {
            const progresso = calcularProgresso(
                projeto.total_tarefas,
                projeto.tarefas_concluidas
            );

            const status = obterStatusExibicao(
                projeto.status,
                progresso
            );

            const item = criarElemento("li", "project-row");
            const linkProjeto = criarElemento("a", "project-link");

            linkProjeto.href = `tarefas.html?projeto=${encodeURIComponent(projeto.id)}`;

            const nome = criarElemento(
                "h3",
                "project-name",
                projeto.nome
            );

            const descricao = criarElemento(
                "p",
                "project-description",
                projeto.descricao || "Sem descrição."
            );

            const statusElemento = criarElemento(
                "span",
                `project-status status-${status}`,
                STATUS_TEXTO[status] || status
            );

            const resumoTarefas = criarElemento(
                "p",
                "project-progress-text",
                `${progresso.concluidas} de ${progresso.total} tarefas concluídas`
            );

            const percentual = criarElemento(
                "span",
                "project-percentage",
                `${progresso.percentual}%`
            );

            const barraFundo = criarElemento("div", "progress-bar");
            const barraPreenchida = criarElemento("div", "progress-fill");

            barraPreenchida.style.width = `${progresso.percentual}%`;
            barraFundo.appendChild(barraPreenchida);

            const progressoContainer = criarElemento(
                "div",
                "project-progress"
            );

            progressoContainer.appendChild(resumoTarefas);
            progressoContainer.appendChild(percentual);
            progressoContainer.appendChild(barraFundo);

            linkProjeto.appendChild(nome);
            linkProjeto.appendChild(descricao);
            linkProjeto.appendChild(statusElemento);
            linkProjeto.appendChild(progressoContainer);

            item.appendChild(linkProjeto);
            listaProjetos.appendChild(item);
        });

        mensagemProjetos.textContent = "Projetos carregados com sucesso.";
        mensagemProjetos.className = "mensagem sucesso";

    } catch (erro) {
        console.error("Erro ao carregar projetos:", erro);
        mensagemProjetos.textContent = "Não foi possível carregar os projetos.";
        mensagemProjetos.className = "mensagem erro";
    }
}


// ABRIR MODAL
botaoAbrirModal.addEventListener("click", () => {
    mensagemNovoProjeto.textContent = "";
    mensagemNovoProjeto.className = "mensagem";
    modalProjeto.showModal();
});


// FECHAR MODAL
botaoFecharModal.addEventListener("click", () => {
    modalProjeto.close();
});


// CADASTRAR NOVO PROJETO
formularioNovoProjeto.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const nome = campoNomeProjeto.value.trim();
    const descricao = campoDescricaoProjeto.value.trim();

    if (!nome) {
        mensagemNovoProjeto.textContent = "Informe o nome do projeto.";
        mensagemNovoProjeto.className = "mensagem erro";
        return;
    }

    mensagemNovoProjeto.textContent = "Cadastrando projeto...";
    mensagemNovoProjeto.className = "mensagem";

    try {
        const resposta = await fetch("../projects/index.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                nome: nome,
                descricao: descricao
            })
        });

        const resultado = await resposta.json();

        if (!resposta.ok || !resultado.sucesso) {
            mensagemNovoProjeto.textContent = textoDosErros(resultado.mensagem);
            mensagemNovoProjeto.className = "mensagem erro";
            return;
        }

        formularioNovoProjeto.reset();
        modalProjeto.close();

        await carregarProjetos();

    } catch (erro) {
        console.error("Erro ao cadastrar projeto:", erro);
        mensagemNovoProjeto.textContent = "Não foi possível cadastrar o projeto.";
        mensagemNovoProjeto.className = "mensagem erro";
    }
});


// NAVEGAÇÃO DO MENU
function atualizarMenu(itemAtivo) {
    navVisaoGeral.classList.remove("active");
    navProjetos.classList.remove("active");
    itemAtivo.classList.add("active");
}

navVisaoGeral.addEventListener("click", (evento) => {
    evento.preventDefault();

    atualizarMenu(navVisaoGeral);

    cabecalhoPagina.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});

navProjetos.addEventListener("click", (evento) => {
    evento.preventDefault();

    atualizarMenu(navProjetos);

    secaoProjetos.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});
