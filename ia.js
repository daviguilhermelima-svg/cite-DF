let carregandoIA = false;

// =========================================================
// BASE DIDÁTICA RÁPIDA DAS MATÉRIAS ESCOLARES
// =========================================================
const baseConhecimento = {
    "Matemática": {
        geral: "Na Matemática, posso ajudar com as 4 operações, frações, porcentagem, equações e geometria. Também resolvo contas se você digitar (ex: 125 * 4)!",
        palavras: {
            "fracao": "Fração representa uma parte de um todo. Exemplo: se você dividir uma pizza em 4 fatias iguais e comer 1, você comeu 1/4 (um quarto) da pizza!",
            "porcentagem": "Porcentagem (%) é uma divisão por 100. Para calcular 10% de qualquer valor, basta dividir o número por 10. Ex: 10% de 50 é 5.",
            "equacao": "Uma equação é uma balança em equilíbrio com um valor desconhecido (geralmente o X). Ex: x + 2 = 5. Passando o 2 para o outro lado subtraindo, descobrimos que x = 3.",
            "geometria": "Geometria estuda as formas! Quadrado tem 4 lados iguais, triângulo tem 3 lados e o círculo não tem pontas.",
            "multiplicacao": "Multiplicar é somar parcelas iguais. Ex: 3 x 4 é a mesma coisa que somar 4 + 4 + 4, que dá 12!"
        }
    },
    "Português": {
        geral: "Em Português, posso explicar classes de palavras (substantivo, adjetivo, verbo), ortografia, acentuação ou qualquer conceito gramatical que você perguntar!",
        palavras: {
            "substantivo": "Substantivo é a palavra que dá nome a tudo que existe: pessoas, objetos, lugares e sentimentos (ex: escola, Brasil, alegria, caderno).",
            "verbo": "Verbo indica ação, estado ou fenômeno da natureza (ex: estudar, correr, ser, chover). Eles mudam conforme o tempo: passado, presente e futuro.",
            "adjetivo": "Adjetivo é a palavra que dá uma característica ou qualidade ao substantivo (ex: aluno dedicado, livro interessante).",
            "ortografia": "Dica rápida: usamos 'M' apenas antes de P e B (ex: campo, tambor). Antes das outras consoantes, usamos 'N' (ex: dente, mundo)."
        }
    },
    "Ciências": {
        geral: "Em Ciências, posso explicar o corpo humano, animais, plantas, água, sistema solar, átomos e muito mais. Pergunte qualquer tema!",
        palavras: {
            "agua": "O ciclo da água tem 3 fases principais: evaporação (o sol aquece a água e ela sobe), condensação (formação das nuvens) e precipitação (chuva).",
            "corpo": "O corpo humano é dividido em sistemas, como o digestório (transforma alimentos em energia), respiratório (leva oxigênio ao sangue) e circulatório (coração e veias).",
            "fotossintese": "Fotossíntese é como as plantas produzem seu próprio alimento usando a luz do sol, água e gás carbônico, liberando oxigênio para nós!"
        }
    },
    "História": {
        geral: "Em História, posso pesquisar sobre qualquer época, civilização, guerra ou personagem histórico. O que você quer descobrir?",
        palavras: {
            "independencia": "A Independência do Brasil aconteceu em 7 de setembro de 1822, marcando o fim do domínio de Portugal sobre o país."
        }
    },
    "Geografia": {
        geral: "Em Geografia, posso explicar sobre países, capitais, climas, relevos, biomas e o planeta Terra. Qual é a sua dúvida?",
        palavras: {
            "regioes": "O Brasil é dividido em 5 grandes regiões: Norte, Nordeste, Centro-Oeste, Sudeste e Sul."
        }
    },
    "Inglês": {
        geral: "Em Inglês, podemos treinar saudações, verbo To Be, vocabulário e expressões. Como posso ajudar?",
        palavras: {
            "to be": "O verbo 'To Be' significa 'ser' ou 'estar'. No presente usamos: I am (eu sou/estou), You are (você é/está), He/She/It is (ele/ela é/está).",
            "saudacoes": "Saudações básicas: Hello (Olá), Good morning (Bom dia), Good afternoon (Boa tarde), Good evening (Boa noite) e How are you? (Como você está?)."
        }
    },
    "Arte": {
        geral: "Em Arte, podemos falar sobre pinturas, música, teatro, dança, cores e artistas famosos. Sobre o que quer saber?",
        palavras: {
            "cores": "As cores primárias são: vermelho, amarelo e azul. Misturando elas, criamos as cores secundárias: laranja, verde e roxo!"
        }
    },
    "Educação Física": {
        geral: "Em Educação Física, podemos conversar sobre esportes, saúde, músculos, alongamento e regras de jogos. Qual esporte você quer conhecer?",
        palavras: {
            "alongamento": "Alongar antes e depois dos exercícios prepara os músculos, melhora a flexibilidade e ajuda a evitar lesões."
        }
    }
};

// =========================================================
// CONTROLES DA JANELA E VOZ
// =========================================================

function alternarIA(forcarAbrir = false) {
    const janela = document.getElementById("janelaIA");
    if (!janela) return;

    if (forcarAbrir === true) {
        janela.hidden = false;
        janela.classList.add("aberta");
    } else {
        const estaAberta = janela.classList.contains("aberta");
        janela.hidden = estaAberta;
        janela.classList.toggle("aberta");
    }

    if (janela.classList.contains("aberta")) {
        const campo = document.getElementById("perguntaIA");
        if (campo) campo.focus();
    } else if (typeof pararLeitura === "function") {
        pararLeitura();
    }
}

function falarDiretoComIA() {
    alternarIA(true);
    setTimeout(() => {
        perguntarPorVoz();
    }, 150);
}

function adicionarMensagem(texto, tipo) {
    const mensagens = document.getElementById("mensagensIA");

    const mensagem = document.createElement("div");
    mensagem.className = "mensagem " + tipo;
    mensagem.textContent = texto;

    mensagens.appendChild(mensagem);
    mensagens.scrollTop = mensagens.scrollHeight;

    return mensagem;
}

function normalizarTextoIA(texto) {
    return texto.toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

// =========================================================
// CALCULADORA INTELIGENTE
// =========================================================

function tentarResolverConta(texto) {
    const adaptado = texto
        .replace(/(\d)\s*[xX]\s*(\d)/g, "$1*$2")
        .replace(/[÷:]/g, "/")
        .replace(/,/g, ".");

    const match = adaptado.match(/[\d\s+\-*/().]+/);
    if (!match) return null;

    const expressao = match[0].trim();
    if (!/\d\s*[+\-*/]\s*\d/.test(expressao)) return null;

    try {
        const resultado = Function('"use strict"; return (' + expressao + ')')();
        if (typeof resultado === "number" && isFinite(resultado)) {
            const formatado = Number.isInteger(resultado)
                ? resultado
                : Number(resultado.toFixed(4));
            return `🧮 O resultado de ${expressao.replace(/\*/g, "x")} é ${formatado}!`;
        }
    } catch (e) {
        return null;
    }
    return null;
}

// =========================================================
// BUSCA UNIVERSAL NA WIKIPÉDIA (SABER SOBRE TUDO)
// =========================================================

function extrairTermoBusca(pergunta) {
    let termo = pergunta
        .replace(/[?!.]/g, "")
        .replace(/^(o que e|o que sao|quem foi|quem e|como funciona|como foi|me explique sobre|me explique|me fale sobre|fale sobre|pesquise sobre|pesquise|defina|qual a historia de|qual a historia do|qual a historia da|onde fica|quando foi)\s+/i, "")
        .trim();

    termo = termo.replace(/^(a|o|os|as|um|uma)\s+/i, "").trim();
    return termo;
}

async function pesquisarConhecimentoGeral(pergunta) {
    const termo = extrairTermoBusca(pergunta);
    if (!termo || termo.length < 2) return null;

    try {
        const urlBusca = `https://pt.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(termo)}&utf8=&format=json&origin=*&srlimit=1`;
        const respBusca = await fetch(urlBusca);
        const dadosBusca = await respBusca.json();

        const resultados = dadosBusca?.query?.search;
        if (!resultados || resultados.length === 0) return null;

        const tituloArtigo = resultados[0].title;

        const urlResumo = `https://pt.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(tituloArtigo)}`;
        const respResumo = await fetch(urlResumo);
        if (!respResumo.ok) return null;

        const dadosResumo = await respResumo.json();
        if (!dadosResumo.extract) return null;

        const frases = dadosResumo.extract.split(". ");
        const resumoCurto = frases.slice(0, 3).join(". ") + (frases.length > 3 ? "." : "");

        return `🌍 Sobre "${dadosResumo.title}":\n\n${resumoCurto}\n\nQuer saber mais detalhes ou perguntar sobre outro assunto?`;
    } catch (erro) {
        console.error("Erro na busca de conhecimento:", erro);
        return null;
    }
}

// =========================================================
// CÉREBRO CENTRAL DA EDUCAIA
// =========================================================

async function gerarRespostaCompleta(pergunta, ano, materiaAtual) {
    const textoLimpo = normalizarTextoIA(pergunta).trim();
    const salvo = localStorage.getItem("estudafacil_usuario");
    const nomeAluno = salvo ? JSON.parse(salvo).nome : "";

    // 1. Abre a Área Exclusiva de Quizzes integrada na tela
    if (textoLimpo.includes("quiz") || textoLimpo.includes("exercicio")) {
        setTimeout(() => {
            if (typeof abrirAreaQuiz === "function") {
                abrirAreaQuiz();
            } else {
                window.location.href = "index.html?abrirQuiz=1";
            }
        }, 700);
        return "🎯 Abrindo a Área Exclusiva de Quizzes para você escolher o idioma e praticar!";
    }

    // 2. Resolve contas matemáticas
    const resultadoConta = tentarResolverConta(pergunta);
    if (resultadoConta) {
        return `${resultadoConta}\n\nQuer fazer outro cálculo ou perguntar algo?`;
    }

    // 3. Saudações
    if (/^(oi|ola|bom dia|boa tarde|boa noite|e ai|tudo bem|quem e voce|o que voce faz)[?!.]*$/.test(textoLimpo)) {
        return `Olá${nomeAluno ? ", " + nomeAluno : ""}! 💙 Eu sou a EducaIA e posso ajudar você com praticamente qualquer assunto! ${ano !== "Não informado" ? `(Nível: ${ano}). ` : ""}Me pergunte sobre ciências, história, pessoas famosas, curiosidades, peça uma conta ou acesse a Área de Quizzes!`;
    }

    // 4. Visão geral de uma matéria
    for (const [nomeMateria, dados] of Object.entries(baseConhecimento)) {
        const matNorm = normalizarTextoIA(nomeMateria);
        if (
            textoLimpo === matNorm ||
            textoLimpo === `me ensine ${matNorm}` ||
            textoLimpo === `me ajude com ${matNorm}` ||
            textoLimpo === `me explique ${matNorm}` ||
            textoLimpo === `quero aprender ${matNorm}`
        ) {
            const topicos = Object.keys(dados.palavras).join(", ");
            return `📚 ${dados.geral}\n\n💡 Exemplos de temas: ${topicos} (ou pergunte qualquer outro assunto!).`;
        }
    }

    // 5. Dicas rápidas escolares exatas
    for (const [nomeMateria, dados] of Object.entries(baseConhecimento)) {
        for (const [chave, explicacao] of Object.entries(dados.palavras)) {
            if (textoLimpo.includes(chave) && textoLimpo.split(" ").length <= 5) {
                return `📚 [${nomeMateria}] ${explicacao}\n\nQuer praticar? Acesse a Área de Quizzes!`;
            }
        }
    }

    // 6. Busca universal na enciclopédia
    const respostaEnciclopedia = await pesquisarConhecimentoGeral(pergunta);
    if (respostaEnciclopedia) {
        return respostaEnciclopedia;
    }

    // 7. Resposta padrão
    return "Não encontrei uma resposta exata para esse termo. 💙 Tente reformular a pergunta (ex: 'O que é sistema solar?' ou 'Quem foi Santos Dumont?'), digite uma conta matemática ou abra a Área de Quizzes!";
}

function lerRespostaIA(texto) {
    if (typeof falar === "function") {
        const textoSemEmojis = texto.replace(/[\u{1F300}-\u{1FAFF}]/gu, "");
        falar(textoSemEmojis);
    }
}

async function enviarPergunta(event) {
    if (event) event.preventDefault();
    if (carregandoIA) return;

    const campo = document.getElementById("perguntaIA");
    const pergunta = campo.value.trim();

    if (!pergunta) return;

    campo.value = "";
    adicionarMensagem(pergunta, "aluno");

    const ano = document.getElementById("anoAluno").value;
    const materiaAtual = new URLSearchParams(window.location.search).get("materia") || "";

    carregandoIA = true;

    const digitando = adicionarMensagem(
        "A EducaIA está pensando... 💭",
        "bot"
    );

    const resposta = await gerarRespostaCompleta(pergunta, ano, materiaAtual);
    digitando.textContent = resposta;
    lerRespostaIA(resposta);

    carregandoIA = false;
    campo.focus();
}

function perguntarRapido(texto) {
    document.getElementById("perguntaIA").value = texto;
    enviarPergunta();
}

function perguntarPorVoz() {
    const campo = document.getElementById("perguntaIA");
    const placeholderOriginal = campo.placeholder;

    escutarMicrofoneUnico(
        "pt-BR",
        () => {
            campo.placeholder = "🎤 Ouvindo sua dúvida...";
        },
        (transcricao) => {
            campo.placeholder = placeholderOriginal;
            campo.value = transcricao;
            enviarPergunta();
        },
        () => {
            campo.placeholder = placeholderOriginal;
            adicionarMensagem(
                "Não consegui ouvir. Tente novamente ou digite.",
                "bot"
            );
        }
    );
}