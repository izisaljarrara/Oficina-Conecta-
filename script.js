
// OFICINA CONECTA
// Armazenamento local para a versão de demonstração.

const CHAVE_SERVICOS = "oficinaConectaServicos";

const servicosIniciais = [
    {
        codigo: "OFC-2026-001",
        cliente: "Cliente de demonstração",
        veiculo: "Honda Civic",
        placa: "ABC-1234",
        status: "Em reparo",
        historico: [
            {
                etapa: "Veículo recebido",
                data: "01/12/2026",
                observacao: "Veículo recebido pela oficina."
            },
            {
                etapa: "Em diagnóstico",
                data: "02/12/2026",
                observacao: "Avaliação técnica realizada."
            },
            {
                etapa: "Em reparo",
                data: "03/12/2026",
                observacao: "Serviço de manutenção em andamento."
            }
        ]
    }
];

function carregarServicos() {
    const dados = localStorage.getItem(CHAVE_SERVICOS);

    if (dados) {
        try {
            return JSON.parse(dados);
        } catch {
            return [...servicosIniciais];
        }
    }

    localStorage.setItem(
        CHAVE_SERVICOS,
        JSON.stringify(servicosIniciais)
    );

    return [...servicosIniciais];
}

function salvarServicos(servicos) {
    localStorage.setItem(
        CHAVE_SERVICOS,
        JSON.stringify(servicos)
    );
}

function dataAtual() {
    return new Date().toLocaleDateString("pt-BR");
}

// Evita interpretar dados digitados como código HTML.
function escaparHTML(valor) {
    return String(valor).replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[caractere]);
}

// CONSULTA DO CLIENTE

const formularioConsulta = document.getElementById("formConsulta");

if (formularioConsulta) {
    formularioConsulta.addEventListener("submit", function(evento) {
        evento.preventDefault();

        const codigo = document
            .getElementById("codigo")
            .value.trim().toUpperCase();

        const servicos = carregarServicos();

        const servico = servicos.find(
            item => item.codigo.toUpperCase() === codigo
        );

        const resultado = document.getElementById("resultado");

        if (!servico) {
            resultado.innerHTML = `
                <div class="mensagem-erro" role="alert">
                    <strong>Serviço não encontrado.</strong>
                    <p>Confira o código informado e tente novamente.</p>
                </div>
            `;
            return;
        }

        const historicoHTML = servico.historico.map(item => `
            <div class="historico-item">
                <div>
                    <strong>${escaparHTML(item.etapa)}</strong>
                    <span>${escaparHTML(item.data)}</span>
                </div>
                <p>${escaparHTML(item.observacao)}</p>
            </div>
        `).join("");

        resultado.innerHTML = `
            <div class="resultado-servico">
                <h3>Informações do veículo</h3>

                <p><strong>Cliente:</strong> ${escaparHTML(servico.cliente)}</p>
                <p><strong>Veículo:</strong> ${escaparHTML(servico.veiculo)}</p>
                <p><strong>Placa:</strong> ${escaparHTML(servico.placa)}</p>

                <div class="status-servico">
                    <span>Status atual</span>
                    <strong>${escaparHTML(servico.status)}</strong>
                </div>

                <h3>Histórico do serviço</h3>
                <div class="historico">
                    ${historicoHTML}
                </div>
            </div>
        `;
    });
}

// CADASTRO E ATUALIZAÇÃO ADMINISTRATIVA

const formularioCadastro = document.getElementById("formCadastro");

if (formularioCadastro) {
    formularioCadastro.addEventListener("submit", function(evento) {
        evento.preventDefault();

        const codigo = document.getElementById("codigoServico")
            .value.trim().toUpperCase();

        const servicos = carregarServicos();

        const jaExiste = servicos.some(
            item => item.codigo.toUpperCase() === codigo
        );

        const mensagem = document.getElementById("mensagemAdmin");

        if (jaExiste) {
            mensagem.innerHTML = `
                <div class="mensagem-erro" role="alert">
                    Este código já está cadastrado. Utilize outro.
                </div>
            `;
            return;
        }

        const status = document.getElementById("statusServico").value;
        const observacao = document.getElementById("observacao")
            .value.trim();

        const novoServico = {
            codigo,
            cliente: document.getElementById("cliente").value.trim(),
            veiculo: document.getElementById("veiculo").value.trim(),
            placa: document.getElementById("placa").value.trim().toUpperCase(),
            status,
            historico: [{
                etapa: status,
                data: dataAtual(),
                observacao
            }]
        };

        servicos.push(novoServico);
        salvarServicos(servicos);

        mensagem.innerHTML = `
            <p class="mensagem-sucesso" role="status">
                Serviço cadastrado com sucesso!
            </p>
        `;

        formularioCadastro.reset();
        atualizarListaServicos();
    });
}

const formularioAtualizacao =
    document.getElementById("formAtualizacao");

if (formularioAtualizacao) {
    formularioAtualizacao.addEventListener("submit", function(evento) {
        evento.preventDefault();

        const codigo = document.getElementById("codigoAtualizacao")
            .value.trim().toUpperCase();

        const status = document.getElementById("novoStatus").value;

        const observacao = document.getElementById("novaObservacao")
            .value.trim();

        const servicos = carregarServicos();

        const servico = servicos.find(
            item => item.codigo.toUpperCase() === codigo
        );

        const mensagem = document.getElementById("mensagemAtualizacao");

        if (!servico) {
            mensagem.innerHTML = `
                <div class="mensagem-erro" role="alert">
                    Não encontramos esse código de serviço.
                </div>
            `;
            return;
        }

        servico.status = status;

        servico.historico.push({
            etapa: status,
            data: dataAtual(),
            observacao
        });

        salvarServicos(servicos);

        mensagem.innerHTML = `
            <p class="mensagem-sucesso" role="status">
                Atualização salva com sucesso!
            </p>
        `;

        formularioAtualizacao.reset();
        atualizarListaServicos();
    });
}

// LISTAGEM DOS SERVIÇOS

function atualizarListaServicos() {
    const lista = document.getElementById("listaServicos");

    if (!lista) return;

    const servicos = carregarServicos();

    if (servicos.length === 0) {
        lista.textContent = "Nenhum serviço cadastrado.";
        return;
    }

    lista.innerHTML = servicos.map(servico => `
        <div class="item-servico">
            <strong>${escaparHTML(servico.codigo)}</strong>
            <p>${escaparHTML(servico.veiculo)} — ${escaparHTML(servico.placa)}</p>
            <span>${escaparHTML(servico.status)}</span>
        </div>
    `).join("");
}

atualizarListaServicos();

// LOGIN ADMINISTRATIVO - VERSÃO DEMONSTRATIVA

const formLogin = document.getElementById("formLogin");

if (formLogin) {
    formLogin.addEventListener("submit", function(event) {
        event.preventDefault();

        const usuario = document.getElementById("usuario").value;
        const senha = document.getElementById("senha").value;
        const mensagem = document.getElementById("mensagemLogin");

        if (usuario === "admin" && senha === "123456") {
            mensagem.textContent = "Login realizado com sucesso!";
            mensagem.style.color = "green";

            setTimeout(function() {
                window.location.href = "admin.html";
            }, 1000);

        } else {
            mensagem.textContent = "Usuário ou senha incorretos.";
            mensagem.style.color = "red";
        }
    });
}

