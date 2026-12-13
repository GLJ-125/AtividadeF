let registroTarefaKanban = {};

let sequenciaVisualTarefas = JSON.parse(
    localStorage.getItem("tarefasKanban")
) || [];

let graficoTarefas = null;

const formTarefa = document.getElementById("formTarefa");
const modalTarefa = document.getElementById("modalTarefa");

const colunas = {
    fazer: document.getElementById("coluna-fazer"),
    fazendo: document.getElementById("coluna-fazendo"),
    feito: document.getElementById("coluna-feito")
};

function abrirFormulario() {
    formTarefa.reset();

    document.getElementById("idTarefa").value = "";
    document.getElementById("tituloFormulario").textContent = "Nova tarefa";

    modalTarefa.classList.add("ativo");
}

function fecharFormulario() {
    modalTarefa.classList.remove("ativo");
}

document.querySelectorAll(".adicionar").forEach(botao => {
    botao.addEventListener("click", abrirFormulario);
});

document.getElementById("fecharModal").addEventListener("click", fecharFormulario);

document.getElementById("cancelar").addEventListener("click", fecharFormulario);

formTarefa.addEventListener("submit", function(event) {
    event.preventDefault();

    const id = document.getElementById("idTarefa").value;

    registroTarefaKanban = {
        id: id || (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString() + Math.random()),
        titulo: document.getElementById("titulo").value.trim(),
        descricao: document.getElementById("descricao").value.trim(),
        prioridade: document.getElementById("prioridade").value,
        prazo: document.getElementById("prazo").value,
        situacao: "fazer"
    };

    if (id) {
        const indice = sequenciaVisualTarefas.findIndex(
            tarefa => tarefa.id === id
        );

        if (indice !== -1) {
            registroTarefaKanban.situacao =
                sequenciaVisualTarefas[indice].situacao;

            sequenciaVisualTarefas[indice] = registroTarefaKanban;
        }
    } else {
        sequenciaVisualTarefas.push(registroTarefaKanban);
    }

    salvarTarefas();
    fecharFormulario();
    formTarefa.reset();
    sincronizarEstadoQuadro();
});

function salvarTarefas() {
    localStorage.setItem(
        "tarefasKanban",
        JSON.stringify(sequenciaVisualTarefas)
    );
}

function criarCartao(tarefa) {
    const cartao = document.createElement("div");
    cartao.className = "cartao";

    const titulo = document.createElement("h3");
    titulo.textContent = tarefa.titulo;

    const descricao = document.createElement("p");
    descricao.textContent = tarefa.descricao;

    const prioridade = document.createElement("span");
    prioridade.className = "prioridade " + tarefa.prioridade;
    prioridade.textContent =
        tarefa.prioridade.charAt(0).toUpperCase() +
        tarefa.prioridade.slice(1);

    const prazo = document.createElement("span");
    prazo.className = "prazo";

    const [ano, mes, dia] = tarefa.prazo.split("-");
    prazo.textContent = "Prazo: " + `${dia}/${mes}/${ano}`;

    const acoes = document.createElement("div");
    acoes.className = "acoes-cartao";

    const editar = document.createElement("button");
    editar.textContent = "Editar";
    editar.addEventListener("click", () => editarTarefa(tarefa.id));

    const excluir = document.createElement("button");
    excluir.textContent = "Excluir";
    excluir.addEventListener("click", () => excluirTarefa(tarefa.id));

    acoes.appendChild(editar);
    acoes.appendChild(excluir);

    if (tarefa.situacao !== "fazer") {
        const voltar = document.createElement("button");
        voltar.textContent = "← Voltar";

        voltar.addEventListener("click", () => {
            movimentarTarefa(tarefa.id, -1);
        });

        acoes.appendChild(voltar);
    }

    if (tarefa.situacao !== "feito") {
        const avancar = document.createElement("button");
        avancar.textContent = "Avançar →";

        avancar.addEventListener("click", () => {
            movimentarTarefa(tarefa.id, 1);
        });

        acoes.appendChild(avancar);
    }

    cartao.appendChild(titulo);
    cartao.appendChild(descricao);
    cartao.appendChild(prioridade);
    cartao.appendChild(prazo);
    cartao.appendChild(acoes);

    return cartao;
}

function sincronizarEstadoQuadro() {
    sequenciaVisualTarefas = [...sequenciaVisualTarefas];

    colunas.fazer.innerHTML = "";
    colunas.fazendo.innerHTML = "";
    colunas.feito.innerHTML = "";

    sequenciaVisualTarefas.forEach(tarefa => {
        const cartao = criarCartao(tarefa);

        colunas[tarefa.situacao].appendChild(cartao);
    });

    const totalFazer = sequenciaVisualTarefas.filter(
        tarefa => tarefa.situacao === "fazer"
    ).length;

    const totalFazendo = sequenciaVisualTarefas.filter(
        tarefa => tarefa.situacao === "fazendo"
    ).length;

    const totalFeito = sequenciaVisualTarefas.filter(
        tarefa => tarefa.situacao === "feito"
    ).length;

    document.getElementById("contadorFazer").textContent = totalFazer;
    document.getElementById("contadorFazendo").textContent = totalFazendo;
    document.getElementById("contadorFeito").textContent = totalFeito;

    document.getElementById("totalTarefas").textContent =
        sequenciaVisualTarefas.length;

    document.getElementById("totalAndamento").textContent = totalFazendo;
    document.getElementById("totalConcluidas").textContent = totalFeito;

    atualizarGrafico(totalFazer, totalFazendo, totalFeito);
}

function editarTarefa(id) {
    const tarefa = sequenciaVisualTarefas.find(
        tarefa => tarefa.id === id
    );

    if (!tarefa) return;

    document.getElementById("idTarefa").value = tarefa.id;
    document.getElementById("titulo").value = tarefa.titulo;
    document.getElementById("descricao").value = tarefa.descricao;
    document.getElementById("prioridade").value = tarefa.prioridade;
    document.getElementById("prazo").value = tarefa.prazo;

    document.getElementById("tituloFormulario").textContent = "Editar tarefa";

    modalTarefa.classList.add("ativo");
}

function excluirTarefa(id) {
    

    const confirmacao = confirm(
        "Deseja realmente excluir esta tarefa?"
    );

    if (confirmacao) {
        sequenciaVisualTarefas = sequenciaVisualTarefas.filter(
            tarefa => tarefa.id !== id
        );

        salvarTarefas();
        sincronizarEstadoQuadro();
    }
}

function movimentarTarefa(id, direcao) {
    const tarefa = sequenciaVisualTarefas.find(
        tarefa => tarefa.id === id
    );

    if (!tarefa) return;

    const situacoes = ["fazer", "fazendo", "feito"];

    const posicaoAtual = situacoes.indexOf(tarefa.situacao);

    const novaPosicao = posicaoAtual + direcao;

    if (novaPosicao >= 0 && novaPosicao < situacoes.length) {
        tarefa.situacao = situacoes[novaPosicao];

        salvarTarefas();
        sincronizarEstadoQuadro();
    }
}

function atualizarGrafico(fazer, fazendo, feito) {
    const contexto = document.getElementById("graficoTarefas");

    if (!graficoTarefas) {
        graficoTarefas = new Chart(contexto, {
            type: "doughnut",

            data: {
                labels: ["A fazer", "Fazendo", "Feito"],

                datasets: [{
                    data: [fazer, fazendo, feito],
                    backgroundColor: [
                        "#e53945",
                        "#9bdc22",
                        "#08a5df"
                    ],
                    borderWidth: 0
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        position: "bottom"
                    }
                }
            }
        });
    } else {
        graficoTarefas.data.datasets[0].data = [
            fazer,
            fazendo,
            feito
        ];

        graficoTarefas.update();
    }
}

sincronizarEstadoQuadro();