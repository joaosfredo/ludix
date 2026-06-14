const API_URL = "";

let games = [];
let currentUser = null;
let selectedGameId = null;

const sections = document.querySelectorAll(".section");
const navButtons = document.querySelectorAll(".nav-btn");
const backButtons = document.querySelectorAll(".back-btn");

const feedList = document.getElementById("feed-list");
const gamesList = document.getElementById("games-list");
const gameSelect = document.getElementById("game-select");
const matchForm = document.getElementById("match-form");

const searchGame = document.getElementById("search-game");
const filterPlayers = document.getElementById("filter-players");
const filterDuration = document.getElementById("filter-duration");

const gameDetails = document.getElementById("game-details");
const profileContainer = document.getElementById("profile-container");

const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const authNavBtn = document.getElementById("auth-nav-btn");
const logoutBtn = document.getElementById("logout-btn");

function getToken() {
  return localStorage.getItem("ludixToken");
}

function setToken(token) {
  localStorage.setItem("ludixToken", token);
}

function removeToken() {
  localStorage.removeItem("ludixToken");
}

async function apiRequest(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  const token = getToken();

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || "Erro na requisição.");
  }

  return data;
}

function showSection(sectionId) {
  if (sectionId === "perfil" && !currentUser) {
    alert("Faça login para acessar seu perfil.");
    sectionId = "auth";
  }

  if (sectionId === "registro" && !currentUser) {
    alert("Faça login para registrar uma partida.");
    sectionId = "auth";
  }

  sections.forEach(section => {
    section.classList.remove("active");
  });

  document.getElementById(sectionId).classList.add("active");

  navButtons.forEach(button => {
    button.classList.remove("active");

    if (button.dataset.section === sectionId) {
      button.classList.add("active");
    }
  });

  if (sectionId === "perfil" && currentUser) {
    renderProfile(currentUser.username);
  }

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

navButtons.forEach(button => {
  if (button.id !== "logout-btn") {
    button.addEventListener("click", () => {
      showSection(button.dataset.section);
    });
  }
});

backButtons.forEach(button => {
  button.addEventListener("click", () => {
    showSection(button.dataset.section);
  });
});

function createStars(rating) {
  let stars = "";

  for (let i = 1; i <= 5; i++) {
    stars += i <= rating ? "★" : "☆";
  }

  return stars;
}

function updateAuthUi() {
  if (currentUser) {
    authNavBtn.textContent = `Olá, ${currentUser.name.split(" ")[0]}`;
    logoutBtn.classList.remove("hidden");
  } else {
    authNavBtn.textContent = "Entrar";
    logoutBtn.classList.add("hidden");
  }
}

async function loadCurrentUser() {
  const token = getToken();

  if (!token) {
    updateAuthUi();
    return;
  }

  try {
    currentUser = await apiRequest("/api/me");
  } catch {
    currentUser = null;
    removeToken();
  }

  updateAuthUi();
}

async function renderFeed() {
  feedList.innerHTML = `
    <div class="card">
      <p>Carregando feed...</p>
    </div>
  `;

  try {
    const feed = await apiRequest("/api/feed");

    if (feed.length === 0) {
      feedList.innerHTML = `
        <div class="card">
          <h3>Nenhuma atividade ainda</h3>
          <p>Seja o primeiro a registrar uma partida no Ludix.</p>
        </div>
      `;
      return;
    }

    feedList.innerHTML = "";

    feed.forEach(item => {
      const card = document.createElement("article");
      card.classList.add("card", "feed-card");

      const action = item.type === "match" ? "registrou uma partida" : "escreveu uma review";

      card.innerHTML = `
        <img 
          src="${item.game_image}" 
          alt="Capa do jogo ${item.game_name}" 
          class="feed-image"
        >

        <div class="feed-content">
          <div class="card-header">
            <div>
              <h3>${item.user_name} ${action}</h3>
              <p><strong>Jogo:</strong> ${item.game_name}</p>
            </div>

            <span class="badge">@${item.username}</span>
          </div>

          <p>${item.result}</p>
          <p>${item.notes || ""}</p>

          <div class="rating">${createStars(item.rating)}</div>

          <button class="small-btn" onclick="showGameDetails(${item.game_id})">
            Ver jogo
          </button>
        </div>
      `;

      feedList.appendChild(card);
    });
  } catch (error) {
    feedList.innerHTML = `
      <div class="card">
        <h3>Erro ao carregar feed</h3>
        <p>${error.message}</p>
      </div>
    `;
  }
}

async function renderGames() {
  const search = searchGame.value;
  const players = filterPlayers.value;
  const duration = filterDuration.value;

  const params = new URLSearchParams();

  if (search) params.append("search", search);
  if (players) params.append("players", players);
  if (duration) params.append("duration", duration);

  gamesList.innerHTML = `
    <div class="card">
      <p>Carregando jogos...</p>
    </div>
  `;

  try {
    games = await apiRequest(`/api/games?${params.toString()}`);

    gamesList.innerHTML = "";

    if (games.length === 0) {
      gamesList.innerHTML = `
        <div class="card">
          <h3>Nenhum jogo encontrado</h3>
          <p>Tente alterar os filtros ou buscar por outro nome.</p>
        </div>
      `;
      return;
    }

    games.forEach(game => {
      const card = document.createElement("article");
      card.classList.add("game-card");

      card.innerHTML = `
        <img 
          src="${game.image}" 
          alt="Capa do jogo ${game.name}" 
          class="game-image"
        >

        <h3>${game.name}</h3>
        <p>${game.description}</p>

        <div class="game-meta">
          <span class="badge">${game.category}</span>
          <span class="badge">Até ${game.players} jogadores</span>
          <span class="badge">${game.duration} min</span>
        </div>

        <p class="rating">★ ${game.rating}</p>
      `;

      card.addEventListener("click", () => {
        showGameDetails(game.id);
      });

      gamesList.appendChild(card);
    });

    renderGameOptions();
  } catch (error) {
    gamesList.innerHTML = `
      <div class="card">
        <h3>Erro ao carregar jogos</h3>
        <p>${error.message}</p>
      </div>
    `;
  }
}

function renderGameOptions() {
  gameSelect.innerHTML = `<option value="">Selecione um jogo</option>`;

  games.forEach(game => {
    const option = document.createElement("option");
    option.value = game.id;
    option.textContent = game.name;

    gameSelect.appendChild(option);
  });
}

searchGame.addEventListener("input", renderGames);
filterPlayers.addEventListener("change", renderGames);
filterDuration.addEventListener("change", renderGames);

async function showGameDetails(gameId) {
  selectedGameId = gameId;

  try {
    const game = await apiRequest(`/api/games/${gameId}`);

    const reviewForm = currentUser
      ? `
        <form id="review-form" class="review-form">
          <h3>Escrever review</h3>

          <label for="review-rating">Nota</label>
          <select id="review-rating" required>
            <option value="">Selecione</option>
            <option value="5">5 - Excelente</option>
            <option value="4">4 - Muito bom</option>
            <option value="3">3 - Bom</option>
            <option value="2">2 - Regular</option>
            <option value="1">1 - Ruim</option>
          </select>

          <label for="review-content">Comentário</label>
          <textarea id="review-content" rows="4" placeholder="Escreva sua opinião sobre o jogo..." required></textarea>

          <button type="submit">Publicar review</button>
        </form>
      `
      : `
        <div class="review-box">
          <p>Faça login para escrever uma review sobre este jogo.</p>
        </div>
      `;

    const reviewsHtml = game.reviews.length
      ? game.reviews.map(review => `
          <div class="review-box">
            <p><strong>${review.user_name}</strong> <span>@${review.username}</span></p>
            <p>${review.content}</p>
            <div class="rating">${createStars(review.rating)}</div>
          </div>
        `).join("")
      : `<p>Nenhuma review publicada ainda.</p>`;

    const matchesHtml = game.matches.length
      ? game.matches.map(match => `
          <div class="review-box">
            <p><strong>${match.user_name}</strong> registrou uma partida</p>
            <p>${match.result}</p>
            <p>${match.notes || ""}</p>
            <div class="rating">${createStars(match.rating)}</div>
          </div>
        `).join("")
      : `<p>Nenhuma partida registrada para este jogo ainda.</p>`;

    gameDetails.innerHTML = `
      <img 
        src="${game.image}" 
        alt="Capa do jogo ${game.name}" 
        class="details-image"
      >

      <h2>${game.name}</h2>
      <p>${game.description}</p>

      <div class="details-meta">
        <span class="badge">${game.category}</span>
        <span class="badge">Até ${game.players} jogadores</span>
        <span class="badge">${game.duration} minutos</span>
        <span class="badge">Nota média: ${game.rating}</span>
      </div>

      ${reviewForm}

      <h3>Avaliações e reviews</h3>
      ${reviewsHtml}

      <h3>Partidas relacionadas</h3>
      ${matchesHtml}
    `;

    const createdReviewForm = document.getElementById("review-form");

    if (createdReviewForm) {
      createdReviewForm.addEventListener("submit", handleReviewSubmit);
    }

    showSection("detalhes");
  } catch (error) {
    alert(error.message);
  }
}

async function handleReviewSubmit(event) {
  event.preventDefault();

  const rating = document.getElementById("review-rating").value;
  const content = document.getElementById("review-content").value;

  try {
    await apiRequest("/api/reviews", {
      method: "POST",
      body: JSON.stringify({
        gameId: selectedGameId,
        rating,
        content
      })
    });

    alert("Review publicada com sucesso!");
    await showGameDetails(selectedGameId);
    await renderFeed();
  } catch (error) {
    alert(error.message);
  }
}

matchForm.addEventListener("submit", async event => {
  event.preventDefault();

  if (!currentUser) {
    alert("Faça login para registrar uma partida.");
    showSection("auth");
    return;
  }

  const gameId = document.getElementById("game-select").value;
  const players = document.getElementById("players-input").value;
  const result = document.getElementById("winner-input").value;
  const rating = document.getElementById("rating-input").value;
  const notes = document.getElementById("notes-input").value;

  try {
    await apiRequest("/api/matches", {
      method: "POST",
      body: JSON.stringify({
        gameId,
        players,
        result,
        rating,
        notes
      })
    });

    matchForm.reset();

    alert("Partida registrada com sucesso!");

    await renderFeed();
    showSection("home");
  } catch (error) {
    alert(error.message);
  }
});

async function renderProfile(username) {
  profileContainer.innerHTML = `
    <div class="card">
      <p>Carregando perfil...</p>
    </div>
  `;

  try {
    const data = await apiRequest(`/api/users/${username}`);

    const matchesHtml = data.matches.length
      ? data.matches.map(match => `
          <article class="card feed-card">
            <img src="${match.game_image}" alt="${match.game_name}" class="feed-image">

            <div class="feed-content">
              <h3>${match.game_name}</h3>
              <p>${match.result}</p>
              <p>${match.notes || ""}</p>
              <p><strong>Jogadores:</strong> ${match.players}</p>
              <div class="rating">${createStars(match.rating)}</div>
            </div>
          </article>
        `).join("")
      : `<div class="card"><p>Este usuário ainda não registrou partidas.</p></div>`;

    const reviewsHtml = data.reviews.length
      ? data.reviews.map(review => `
          <article class="card feed-card">
            <img src="${review.game_image}" alt="${review.game_name}" class="feed-image">

            <div class="feed-content">
              <h3>${review.game_name}</h3>
              <p>${review.content}</p>
              <div class="rating">${createStars(review.rating)}</div>
            </div>
          </article>
        `).join("")
      : `<div class="card"><p>Este usuário ainda não escreveu reviews.</p></div>`;

    profileContainer.innerHTML = `
      <div class="profile-card">
        <div class="avatar">${data.user.avatar_initials}</div>

        <div class="profile-info">
          <h2>${data.user.name}</h2>
          <p>@${data.user.username}</p>
          <span>${data.user.bio}</span>
        </div>
      </div>

      <div class="stats">
        <div class="stat-card">
          <strong>${data.stats.totalMatches}</strong>
          <span>Partidas</span>
        </div>

        <div class="stat-card">
          <strong>${data.stats.totalReviews}</strong>
          <span>Reviews</span>
        </div>

        <div class="stat-card">
          <strong>${data.stats.favoriteCategory}</strong>
          <span>Categoria favorita</span>
        </div>
      </div>

      <div class="tabs">
        <button class="tab-btn active" data-tab="tab-jogos">Jogos</button>
        <button class="tab-btn" data-tab="tab-reviews">Reviews</button>
        <button class="tab-btn" data-tab="tab-estatisticas">Estatísticas</button>
      </div>

      <div id="tab-jogos" class="tab-content active">
        <h3>Partidas recentes</h3>
        <div class="cards-list">${matchesHtml}</div>
      </div>

      <div id="tab-reviews" class="tab-content">
        <h3>Reviews escritas</h3>
        <div class="cards-list">${reviewsHtml}</div>
      </div>

      <div id="tab-estatisticas" class="tab-content">
        <h3>Estatísticas gerais</h3>

        <div class="statistics-box">
          <p><strong>Jogo mais recente:</strong> ${data.stats.mostPlayedGame}</p>
          <p><strong>Categoria favorita:</strong> ${data.stats.favoriteCategory}</p>
          <p><strong>Total de partidas:</strong> ${data.stats.totalMatches}</p>
          <p><strong>Total de reviews:</strong> ${data.stats.totalReviews}</p>
        </div>
      </div>
    `;

    activateTabs();
  } catch (error) {
    profileContainer.innerHTML = `
      <div class="card">
        <h3>Erro ao carregar perfil</h3>
        <p>${error.message}</p>
      </div>
    `;
  }
}

function activateTabs() {
  const tabButtons = document.querySelectorAll(".tab-btn");
  const tabContents = document.querySelectorAll(".tab-content");

  tabButtons.forEach(button => {
    button.addEventListener("click", () => {
      const selectedTab = button.dataset.tab;

      tabButtons.forEach(tab => {
        tab.classList.remove("active");
      });

      tabContents.forEach(content => {
        content.classList.remove("active");
      });

      button.classList.add("active");
      document.getElementById(selectedTab).classList.add("active");
    });
  });
}

loginForm.addEventListener("submit", async event => {
  event.preventDefault();

  const login = document.getElementById("login-input").value;
  const password = document.getElementById("login-password").value;

  try {
    const data = await apiRequest("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        login,
        password
      })
    });

    currentUser = data.user;
    setToken(data.token);
    updateAuthUi();

    loginForm.reset();

    alert("Login realizado com sucesso!");
    showSection("home");
  } catch (error) {
    alert(error.message);
  }
});

registerForm.addEventListener("submit", async event => {
  event.preventDefault();

  const name = document.getElementById("register-name").value;
  const username = document.getElementById("register-username").value;
  const email = document.getElementById("register-email").value;
  const password = document.getElementById("register-password").value;

  try {
    const data = await apiRequest("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name,
        username,
        email,
        password
      })
    });

    currentUser = data.user;
    setToken(data.token);
    updateAuthUi();

    registerForm.reset();

    alert("Cadastro realizado com sucesso!");
    showSection("home");
  } catch (error) {
    alert(error.message);
  }
});

logoutBtn.addEventListener("click", () => {
  currentUser = null;
  removeToken();
  updateAuthUi();

  alert("Você saiu da conta.");
  showSection("home");
});

async function initializeApp() {
  await loadCurrentUser();
  await renderGames();
  await renderFeed();
}

initializeApp();