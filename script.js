let tamanhoFonte = 18;
let reconhecimentoAtivo = null;
let vozSelecionada = null;
let permissaoMicVerificada = false;

// =========================================================
// SELEÇÃO DA VOZ MAIS HUMANA E NATURAL DO NAVEGADOR
// =========================================================

function carregarMelhorVoz() {
    if (!("speechSynthesis" in window)) return;
    
    const vozes = speechSynthesis.getVoices();
    const vozesPT = vozes.filter(v => v.lang.includes("pt-BR") || v.lang.includes("pt_BR"));

    if (vozesPT.length > 0) {
        vozSelecionada =
            vozesPT.find(v => v.name.includes("Natural")) ||
            vozesPT.find(v => v.name.includes("Francisca")) ||
            vozesPT.find(v => v.name.includes("Antonio")) ||
            vozesPT.find(v => v.name.includes("Google")) ||
            vozesPT.find(v => v.name.includes("Luciana")) ||
            vozesPT[0];
    }
}

if ("speechSynthesis" in window) {
    carregarMelhorVoz();
    speechSynthesis.onvoiceschanged = carregarMelhorVoz;
}

// =========================================================
// MICROFONE ÚNICO COMPARTILHADO (COMANDOS, IA E QUIZ)
// =========================================================

async function escutarMicrofoneUnico(idioma, aoIniciar, aoReceberTexto, aoFalhar) {
    const Reconhecimento = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!Reconhecimento) {
        atualizarStatus("Reconhecimento de voz indisponível neste navegador.");
        if (aoFalhar) aoFalhar();
        return;
    }

    pararLeitura();

    if (reconhecimentoAtivo) {
        try { reconhecimentoAtivo.abort(); } catch (e) {}
        reconhecimentoAtivo = null;
    }

    // Verifica uma única vez se o navegador já concedeu permissão
    if (!permissaoMicVerificada && navigator.permissions && navigator.permissions.query) {
        try {
            const statusPerm = await navigator.permissions.query({ name: "microphone" });
            if (statusPerm.state === "granted") {
                permissaoMicVerificada = true;
            }
        } catch (e) {}
    }

    const rec = new Reconhecimento();
    rec.lang = idioma || "pt-BR";
    rec.continuous = false;
    rec.interimResults = false;
    reconhecimentoAtivo = rec;

    rec.onstart = () => {
        permissaoMicVerificada = true;
        if (aoIniciar) aoIniciar();
    };

    rec.onresult = (event) => {
        const transcricao = event.results[0][0].transcript;
        if (aoReceberTexto) aoReceberTexto(transcricao);
    };

    rec.onerror = (event) => {
        if (event.error === "aborted") return;
        if (aoFalhar) aoFalhar(event.error);
    };

    rec.onend = () => {
        if (reconhecimentoAtivo === rec) {
            reconhecimentoAtivo = null;
        }
    };

    rec.start();
}

// =========================================================
// CONTROLE DE ACESSO BLOQUEANTE (LOGIN E CADASTRO)
// =========================================================

function verificarAcessoInicial() {
    const telaAcesso = document.getElementById("telaAcesso");
    const sessaoAtiva = localStorage.getItem("estudafacil_sessao") || sessionStorage.getItem("estudafacil_sessao");

    if (sessaoAtiva) {
        const usuario = JSON.parse(sessaoAtiva);
        liberarSite(usuario, false);
    } else if (telaAcesso) {
        document.body.classList.add("bloqueado");
        telaAcesso.classList.remove("liberado");
    } else {
        window.location.href = "index.html";
    }
}

function alternarModoAcesso(modo) {
    const formLogin = document.getElementById("formLogin");
    const formCadastro = document.getElementById("formCadastro");
    const tabEntrar = document.getElementById("tabEntrar");
    const tabCadastrar = document.getElementById("tabCadastrar");
    const titulo = document.getElementById("tituloAcesso");
    const subtitulo = document.getElementById("subtituloAcesso");
    const feedback = document.getElementById("feedbackAcesso");

    if (feedback) feedback.hidden = true;

    if (modo === "cadastro") {
        formLogin.classList.remove("visivel");
        formCadastro.classList.add("visivel");
        tabEntrar.classList.remove("ativa");
        tabCadastrar.classList.add("ativa");
        tabEntrar.setAttribute("aria-selected", "false");
        tabCadastrar.setAttribute("aria-selected", "true");
        titulo.textContent = "Criar nova conta";
        subtitulo.textContent = "Cadastre-se gratuitamente para começar a estudar.";
    } else {
        formCadastro.classList.remove("visivel");
        formLogin.classList.add("visivel");
        tabCadastrar.classList.remove("ativa");
        tabEntrar.classList.add("ativa");
        tabCadastrar.setAttribute("aria-selected", "false");
        tabEntrar.setAttribute("aria-selected", "true");
        titulo.textContent = "Bem-vindo de volta!";
        subtitulo.textContent = "Entre na sua conta para acessar as aulas e a EducaIA.";
    }
}

function mostrarFeedbackAcesso(mensagem, isErro = false) {
    const feedback = document.getElementById("feedbackAcesso");
    if (!feedback) return;
    feedback.textContent = mensagem;
    feedback.classList.toggle("erro", isErro);
    feedback.hidden = false;
}

function processarCadastro(event) {
    event.preventDefault();

    const nome = document.getElementById("cadNome").value.trim();
    const email = document.getElementById("cadEmail").value.trim().toLowerCase();
    const senha = document.getElementById("cadSenha").value;
    const nivel = document.getElementById("cadNivel") ? document.getElementById("cadNivel").value : "Não informado";

    const contasSalvas = JSON.parse(localStorage.getItem("estudafacil_contas") || "[]");

    if (contasSalvas.some(c => c.email === email)) {
        mostrarFeedbackAcesso("Este e-mail já está cadastrado. Faça login!", true);
        return;
    }

    const novoUsuario = { nome, email, senha, nivel };
    contasSalvas.push(novoUsuario);
    localStorage.setItem("estudafacil_contas", JSON.stringify(contasSalvas));

    localStorage.setItem("estudafacil_sessao", JSON.stringify(novoUsuario));
    localStorage.setItem("estudafacil_usuario", JSON.stringify(novoUsuario));

    mostrarFeedbackAcesso("Conta criada com sucesso! Entrando...", false);
    setTimeout(() => liberarSite(novoUsuario, true), 550);
}

function processarLogin(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const senha = document.getElementById("loginSenha").value;
    const lembrar = document.getElementById("lembrarMim").checked;

    const contasSalvas = JSON.parse(localStorage.getItem("estudafacil_contas") || "[]");
    const usuarioEncontrado = contasSalvas.find(c => c.email === email && c.senha === senha);

    if (!usuarioEncontrado) {
        mostrarFeedbackAcesso("E-mail ou senha incorretos. Verifique ou crie uma conta.", true);
        return;
    }

    const dadosSessao = JSON.stringify(usuarioEncontrado);
    if (lembrar) {
        localStorage.setItem("estudafacil_sessao", dadosSessao);
    } else {
        sessionStorage.setItem("estudafacil_sessao", dadosSessao);
    }
    localStorage.setItem("estudafacil_usuario", dadosSessao);

    liberarSite(usuarioEncontrado, true);
}

function recuperarSenha(event) {
    event.preventDefault();
    const email = document.getElementById("loginEmail").value.trim();
    if (!email) {
        mostrarFeedbackAcesso("Digite seu e-mail acima primeiro para recuperar a senha.", true);
        document.getElementById("loginEmail").focus();
        return;
    }
    mostrarFeedbackAcesso(`Enviamos um link de redefinição de senha para ${email}!`, false);
}

function liberarSite(usuario, anunciarVoz) {
    const telaAcesso = document.getElementById("telaAcesso");
    if (telaAcesso) {
        telaAcesso.classList.add("liberado");
    }
    document.body.classList.remove("bloqueado");

    const saudacao = document.getElementById("saudacaoUsuario");
    const btnSair = document.getElementById("btnSairConta");
    const selectIA = document.getElementById("anoAluno");

    if (saudacao) {
        saudacao.textContent = `👋 Olá, ${usuario.nome}`;
        saudacao.hidden = false;
    }
    if (btnSair) btnSair.hidden = false;
    if (selectIA && usuario.nivel) selectIA.value = usuario.nivel;

    atualizarStatus(`💙 Bons estudos, ${usuario.nome}!`);

    if (anunciarVoz) {
        falar(`Acesso liberado! Bem-vindo, ${usuario.nome}.`);
    }
}

function sairDaConta() {
    pararLeitura();
    localStorage.removeItem("estudafacil_sessao");
    sessionStorage.removeItem("estudafacil_sessao");
    localStorage.removeItem("estudafacil_usuario");

    const telaAcesso = document.getElementById("telaAcesso");
    if (telaAcesso) {
        telaAcesso.classList.remove("liberado");
        document.body.classList.add("bloqueado");
        alternarModoAcesso("login");
    } else {
        window.location.href = "index.html";
    }
}

document.addEventListener("DOMContentLoaded", verificarAcessoInicial);

// =========================================================
// FUNÇÕES DE ACESSIBILIDADE E COMANDOS DE VOZ
// =========================================================

function atualizarStatus(texto) {
    const elStatus = document.getElementById("status");
    if (elStatus) {
        elStatus.textContent = texto;
    }
}

function falar(texto) {
    if (!("speechSynthesis" in window)) {
        atualizarStatus("Leitura em voz alta indisponível.");
        return;
    }

    speechSynthesis.cancel();

    const mensagem = new SpeechSynthesisUtterance(texto);
    mensagem.lang = "pt-BR";
    
    if (!vozSelecionada) carregarMelhorVoz();
    if (vozSelecionada) {
        mensagem.voice = vozSelecionada;
    }

    mensagem.rate = 1.02;
    mensagem.pitch = 1.05;

    speechSynthesis.speak(mensagem);
}

function lerPagina() {
    const secaoQuiz = document.getElementById("secaoExclusivaQuiz");
    if (secaoQuiz && !secaoQuiz.hidden && typeof lerPerguntaQuiz === "function") {
        lerPerguntaQuiz();
        return;
    }

    const conteudo = document.getElementById("conteudo");
    if (conteudo && !conteudo.hidden) {
        falar(conteudo.innerText);
    } else if (typeof lerMateria === "function") {
        lerMateria();
    }
}

function pausarLeitura() {
    if ("speechSynthesis" in window) speechSynthesis.pause();
}

function retomarLeitura() {
    if ("speechSynthesis" in window) speechSynthesis.resume();
}

function pararLeitura() {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
}

function aumentarFonte() {
    tamanhoFonte = Math.min(32, tamanhoFonte + 2);
    document.body.style.fontSize = tamanhoFonte + "px";
}

function diminuirFonte() {
    tamanhoFonte = Math.max(14, tamanhoFonte - 2);
    document.body.style.fontSize = tamanhoFonte + "px";
}

function alternarContraste() {
    document.body.classList.toggle("contraste");
}

function alternarEspacamento() {
    document.body.classList.toggle("espacamento");
}

function irPara(id) {
    const secao = document.getElementById(id);
    if (secao) {
        secao.scrollIntoView({ behavior: "smooth" });
    }
}

function abrirMateria(materia) {
    const url = "materia.html?materia=" + encodeURIComponent(materia);
    window.location.href = url;
}

function mostrarAjuda() {
    falar(
        "Você pode dizer: abrir matemática, abrir português, " +
        "abrir ciências, abrir história, abrir geografia, " +
        "abrir inglês, abrir quiz, sair da conta ou conversar com a IA."
    );
}

function normalizar(texto) {
    return texto.toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

function executarComando(comando) {
    const texto = normalizar(comando);

    const materias = [
        "Matemática", "Português", "Ciências", "História",
        "Geografia", "Inglês", "Arte", "Educação Física"
    ];

    const materia = materias.find(m =>
        texto.includes(normalizar(m))
    );

    if (materia) {
        falar("Abrindo " + materia);
        setTimeout(() => abrirMateria(materia), 800);
        return;
    }

    if (texto.includes("ajuda")) {
        mostrarAjuda();
    } else if (texto.includes("sair")) {
        sairDaConta();
    } else if (texto.includes("aumentar")) {
        aumentarFonte();
    } else if (texto.includes("diminuir")) {
        diminuirFonte();
    } else if (texto.includes("contraste")) {
        alternarContraste();
    } else if (texto.includes("espacamento")) {
        alternarEspacamento();
    } else if (texto.includes("pausar")) {
        pausarLeitura();
    } else if (texto.includes("continuar")) {
        retomarLeitura();
    } else if (texto.includes("parar")) {
        pararLeitura();
    } else if (texto.includes("ler")) {
        lerPagina();
    } else if (texto.includes("inicio") || texto.includes("voltar")) {
        if (typeof mostrarTelaPrincipal === "function") {
            mostrarTelaPrincipal("inicio");
        } else {
            window.location.href = "index.html";
        }
    } else if (texto.includes("materias")) {
        if (typeof mostrarTelaPrincipal === "function") {
            mostrarTelaPrincipal("materias");
        } else {
            window.location.href = "index.html#materias";
        }
    } else if (texto.includes("quiz")) {
        if (typeof abrirAreaQuiz === "function") {
            abrirAreaQuiz();
        } else {
            window.location.href = "index.html?abrirQuiz=1";
        }
    } else if (texto.includes("inteligencia artificial") ||
               texto.includes("educaia") ||
               texto.includes("ia") ||
               texto.includes("chat")) {
        if (typeof alternarIA === "function") alternarIA(true);
    } else {
        falar("Não entendi o comando. Diga ajuda para ouvir as opções.");
    }
}

function iniciarVoz() {
    escutarMicrofoneUnico(
        "pt-BR",
        () => atualizarStatus("🎤 Estou ouvindo! Diga um comando..."),
        (comando) => {
            atualizarStatus("Você disse: " + comando);
            executarComando(comando);
        },
        () => atualizarStatus("Não consegui ouvir. Clique em Comando de Voz e tente novamente.")
    );
}

document.addEventListener("keydown", event => {
    if (document.body.classList.contains("bloqueado")) return;
    if (event.altKey && event.key === "1") {
        if (typeof mostrarTelaPrincipal === "function") mostrarTelaPrincipal("inicio");
    }
    if (event.altKey && event.key === "2") {
        if (typeof mostrarTelaPrincipal === "function") mostrarTelaPrincipal("materias");
    }
    if (event.altKey && event.key === "0") iniciarVoz();
});