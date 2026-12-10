// Lista inicial de jogos (sem plataformas)
const jogosPadrao = [
    { id: 1, titulo: "Dark Souls III", categoria: "Souls-like", trofeus: 15, maxTrofeus: 43, favorito: false, feedback: "" },
    { id: 2, titulo: "Elden Ring", categoria: "Souls-like", trofeus: 42, maxTrofeus: 42, favorito: true, feedback: "Obra-prima!" },
    { id: 3, titulo: "The Witcher 3", categoria: "RPG", trofeus: 20, maxTrofeus: 53, favorito: false, feedback: "" },
    { id: 4, titulo: "God of War", categoria: "Ação", trofeus: 36, maxTrofeus: 36, favorito: false, feedback: "" },
    { id: 5, titulo: "Resident Evil 4", categoria: "Terror", trofeus: 10, maxTrofeus: 40, favorito: false, feedback: "" }
];

let jogos = JSON.parse(localStorage.getItem("bonfire_simples_jogos")) || jogosPadrao;
let categoriaAtiva = "todos";
let apenasFavoritos = false;

// Elementos da página
const formulario = document.getElementById("visitor-form");
const campoNome = document.getElementById("visitor-name");
const campoJogo = document.getElementById("favorite-game");
const mensagem = document.getElementById("welcome-message");
const bannerViajante = document.getElementById("traveler-banner");
const secaoJogos = document.getElementById("jogos");

const gamesGrid = document.getElementById("games-grid");
const inputBusca = document.getElementById("search-input");
const botoesCategoria = document.querySelectorAll(".cat-btn[data-category]");
const btnFavoritos = document.getElementById("btn-favoritos");

function salvarDados() {
    localStorage.setItem("bonfire_simples_jogos", JSON.stringify(jogos));
}

function escaparHTML(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
}

// Renderiza os cards na tela
function mostrarJogos() {
    const busca = inputBusca.value.trim().toLowerCase();
    gamesGrid.innerHTML = "";

    const filtrados = jogos.filter(jogo => {
        if (busca !== "" && !jogo.titulo.toLowerCase().includes(busca)) return false;
        if (categoriaAtiva !== "todos" && jogo.categoria !== categoriaAtiva) return false;
        if (apenasFavoritos && !jogo.favorito) return false;
        return true;
    });

    if (filtrados.length === 0) {
        gamesGrid.innerHTML = `<p class="empty-state">Nenhum jogo encontrado, viajante.</p>`;
        return;
    }

    filtrados.forEach(jogo => {
        const porcentagem = Math.round((jogo.trofeus / jogo.maxTrofeus) * 100);

        const card = document.createElement("article");
        card.className = "game-card";
        card.innerHTML = `
            <div class="card-top">
                <h3>${escaparHTML(jogo.titulo)}</h3>
                <span class="badge-cat">${escaparHTML(jogo.categoria)}</span>
            </div>

            <p class="card-meta">Troféus: ${jogo.trofeus}/${jogo.maxTrofeus} (${porcentagem}%)</p>

            <div class="progress-bar">
                <div class="progress-fill" style="width: ${porcentagem}%"></div>
            </div>

            <div class="card-buttons">
                <button type="button" class="card-btn" onclick="alterarTrofeu(${jogo.id}, -1)">-1</button>
                <button type="button" class="card-btn" onclick="alterarTrofeu(${jogo.id}, 1)">+1 Troféu</button>
                <button type="button" class="card-btn ${jogo.favorito ? "favorito-ativo" : ""}" onclick="alternarFavorito(${jogo.id})">
                    ${jogo.favorito ? "♥ Favorito" : "♡ Favoritar"}
                </button>
                <button type="button" class="card-btn" onclick="deixarFeedback(${jogo.id})">Feedback</button>
            </div>

            ${jogo.feedback ? `<p class="card-feedback">"${escaparHTML(jogo.feedback)}"</p>` : ""}
        `;

        gamesGrid.appendChild(card);
    });
}

// Ações dos botões
function alterarTrofeu(id, mudanca) {
    const jogo = jogos.find(j => j.id === id);
    if (!jogo) return;

    const novoTotal = jogo.trofeus + mudanca;
    if (novoTotal >= 0 && novoTotal <= jogo.maxTrofeus) {
        jogo.trofeus = novoTotal;
        salvarDados();
        mostrarJogos();
    }
}

function alternarFavorito(id) {
    const jogo = jogos.find(j => j.id === id);
    if (!jogo) return;

    jogo.favorito = !jogo.favorito;
    salvarDados();
    mostrarJogos();
}

function deixarFeedback(id) {
    const jogo = jogos.find(j => j.id === id);
    if (!jogo) return;

    const texto = prompt(`Escreva seu feedback para ${jogo.titulo}:`, jogo.feedback);
    if (texto !== null) {
        jogo.feedback = texto.trim();
        salvarDados();
        mostrarJogos();
    }
}

// Formulário de boas-vindas
formulario.addEventListener("submit", function (event) {
    event.preventDefault();

    const nome = campoNome.value.trim();
    const jogoFav = campoJogo.value.trim();

    if (nome === "" || jogoFav === "") {
        mensagem.textContent = "Preencha com seu nome e seu jogo favorito.";
        return;
    }

    localStorage.setItem("bonfire_simples_usuario", JSON.stringify({ nome, jogoFav }));
    mensagem.textContent = `Bem-vindo, ${nome}. Que a chama guie vossa jornada em ${jogoFav}!`;
    bannerViajante.textContent = `Viajante: ${nome} | Jogo favorito: ${jogoFav}`;

    const jaExiste = jogos.find(j => j.titulo.toLowerCase() === jogoFav.toLowerCase());
    if (jaExiste) {
        jaExiste.favorito = true;
    } else {
        jogos.unshift({
            id: Date.now(),
            titulo: jogoFav,
            categoria: "RPG",
            trofeus: 0,
            maxTrofeus: 20,
            favorito: true,
            feedback: ""
        });
    }

    salvarDados();
    mostrarJogos();
    secaoJogos.scrollIntoView({ behavior: "smooth" });
});

// Busca e filtros
inputBusca.addEventListener("input", mostrarJogos);

botoesCategoria.forEach(btn => {
    btn.addEventListener("click", function () {
        botoesCategoria.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        categoriaAtiva = btn.dataset.category;
        mostrarJogos();
    });
});

btnFavoritos.addEventListener("click", function () {
    apenasFavoritos = !apenasFavoritos;
    btnFavoritos.classList.toggle("active", apenasFavoritos);
    mostrarJogos();
});

// Inicialização
const usuarioSalvo = JSON.parse(localStorage.getItem("bonfire_simples_usuario"));
if (usuarioSalvo) {
    mensagem.textContent = `Bem-vindo de volta, ${usuarioSalvo.nome}.`;
    bannerViajante.textContent = `Viajante: ${usuarioSalvo.nome} | Jogo favorito: ${usuarioSalvo.jogoFav}`;
}

mostrarJogos();
