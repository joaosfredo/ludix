const games = [
  {
    id: 1,
    name: "Catan",
    category: "Estratégia",
    players: 4,
    duration: 90,
    rating: 4.7,
    image: "img/games/catan.jpg",
    description: "Um clássico jogo de negociação, construção de rotas e disputa por recursos.",
    reviews: [
      "Ótimo para jogar com amigos. A negociação deixa cada partida diferente.",
      "Muito estratégico, mas ainda acessível para iniciantes."
    ]
  },
  {
    id: 2,
    name: "Ticket to Ride",
    category: "Família",
    players: 5,
    duration: 60,
    rating: 4.5,
    image: "img/games/ticket-to-ride.jpg",
    description: "Jogo de construção de rotas ferroviárias simples, competitivo e muito divertido.",
    reviews: [
      "Fácil de aprender e excelente para apresentar jogos modernos para novos jogadores.",
      "As partidas são leves, rápidas e sempre disputadas."
    ]
  },
  {
    id: 3,
    name: "Azul",
    category: "Abstrato",
    players: 4,
    duration: 45,
    rating: 4.8,
    image: "img/games/azul.jpeg",
    description: "Um jogo visualmente bonito de padrões, peças coloridas e decisões táticas.",
    reviews: [
      "Bonito, elegante e com bastante profundidade.",
      "Parece simples no começo, mas exige muito planejamento."
    ]
  },
  {
    id: 4,
    name: "Dixit",
    category: "Criativo",
    players: 6,
    duration: 30,
    rating: 4.3,
    image: "img/games/dixit.jpg",
    description: "Jogo de imaginação, interpretação de imagens e criatividade.",
    reviews: [
      "Perfeito para grupos grandes e momentos mais descontraídos.",
      "As cartas são lindas e estimulam muita conversa."
    ]
  },
  {
    id: 5,
    name: "Pandemic",
    category: "Cooperativo",
    players: 4,
    duration: 60,
    rating: 4.6,
    image: "img/games/pandemic.jpeg",
    description: "Jogo cooperativo em que os jogadores precisam salvar o mundo de doenças globais.",
    reviews: [
      "A cooperação deixa o jogo tenso e envolvente.",
      "Muito bom para quem gosta de trabalhar em equipe."
    ]
  },
  {
    id: 6,
    name: "Carcassonne",
    category: "Estratégia leve",
    players: 5,
    duration: 45,
    rating: 4.4,
    image: "img/games/carcassonne.jpg",
    description: "Jogo de colocação de peças para construir cidades, estradas e campos.",
    reviews: [
      "Simples, rápido e cheio de possibilidades.",
      "Excelente jogo de entrada para novos jogadores."
    ]
  }
];

let matches = [
  {
    user: "João",
    game: "Catan",
    action: "registrou uma partida",
    result: "João venceu com 10 pontos.",
    rating: 5,
    notes: "Partida muito disputada, com bastante negociação por madeira e tijolo."
  },
  {
    user: "Lara",
    game: "Azul",
    action: "avaliou um jogo",
    result: "Avaliação: 5 estrelas.",
    rating: 5,
    notes: "Jogo lindo, rápido e muito estratégico."
  },
  {
    user: "Ana",
    game: "Dixit",
    action: "escreveu uma review",
    result: "Review publicada.",
    rating: 4,
    notes: "Muito divertido para jogar em grupo. As cartas geram interpretações engraçadas."
  }
];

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

const totalPartidas = document.getElementById("total-partidas");
const totalReviews = document.getElementById("total-reviews");
const profileGames = document.getElementById("profile-games");
const profileReviews = document.getElementById("profile-reviews");

const tabButtons = document.querySelectorAll(".tab-btn");
const tabContents = document.querySelectorAll(".tab-content");

function showSection(sectionId) {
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

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

navButtons.forEach(button => {
  button.addEventListener("click", () => {
    const sectionId = button.dataset.section;
    showSection(sectionId);
  });
});

backButtons.forEach(button => {
  button.addEventListener("click", () => {
    const sectionId = button.dataset.section;
    showSection(sectionId);
  });
});

function createStars(rating) {
  let stars = "";

  for (let i = 1; i <= 5; i++) {
    stars += i <= rating ? "★" : "☆";
  }

  return stars;
}

function findGameByName(gameName) {
  return games.find(game => game.name === gameName);
}

function renderFeed() {
  feedList.innerHTML = "";

  matches.forEach(match => {
    const gameInfo = findGameByName(match.game);

    const card = document.createElement("article");
    card.classList.add("card", "feed-card");

    card.innerHTML = `
      <img 
        src="${gameInfo ? gameInfo.image : 'img/games/catan.jpg'}" 
        alt="Capa do jogo ${match.game}" 
        class="feed-image"
      >

      <div class="feed-content">
        <div class="card-header">
          <div>
            <h3>${match.user} ${match.action}</h3>
            <p><strong>Jogo:</strong> ${match.game}</p>
          </div>
          <span class="badge">${match.game}</span>
        </div>

        <p>${match.result}</p>
        <p>${match.notes}</p>
        <div class="rating">${createStars(match.rating)}</div>
      </div>
    `;

    feedList.appendChild(card);
  });
}

function renderGames(gamesToRender = games) {
  gamesList.innerHTML = "";

  if (gamesToRender.length === 0) {
    gamesList.innerHTML = `
      <div class="card">
        <h3>Nenhum jogo encontrado</h3>
        <p>Tente alterar os filtros ou buscar por outro nome.</p>
      </div>
    `;
    return;
  }

  gamesToRender.forEach(game => {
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
        <span class="badge">${game.players} jogadores</span>
        <span class="badge">${game.duration} min</span>
      </div>

      <p class="rating">★ ${game.rating}</p>
    `;

    card.addEventListener("click", () => {
      showGameDetails(game.id);
    });

    gamesList.appendChild(card);
  });
}

function renderGameOptions() {
  gameSelect.innerHTML = `<option value="">Selecione um jogo</option>`;

  games.forEach(game => {
    const option = document.createElement("option");
    option.value = game.name;
    option.textContent = game.name;

    gameSelect.appendChild(option);
  });
}

function filterGames() {
  const searchText = searchGame.value.toLowerCase();
  const playersValue = filterPlayers.value;
  const durationValue = filterDuration.value;

  const filteredGames = games.filter(game => {
    const matchesSearch = game.name.toLowerCase().includes(searchText);
    const matchesPlayers = playersValue === "" || game.players <= Number(playersValue);
    const matchesDuration = durationValue === "" || game.duration <= Number(durationValue);

    return matchesSearch && matchesPlayers && matchesDuration;
  });

  renderGames(filteredGames);
}

searchGame.addEventListener("input", filterGames);
filterPlayers.addEventListener("change", filterGames);
filterDuration.addEventListener("change", filterGames);

function showGameDetails(gameId) {
  const game = games.find(item => item.id === gameId);

  if (!game) {
    return;
  }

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

    <h3>Avaliações e reviews</h3>

    ${game.reviews.map(review => `
      <div class="review-box">
        <p>${review}</p>
      </div>
    `).join("")}
  `;

  showSection("detalhes");
}

matchForm.addEventListener("submit", event => {
  event.preventDefault();

  const game = document.getElementById("game-select").value;
  const players = document.getElementById("players-input").value;
  const winner = document.getElementById("winner-input").value;
  const rating = Number(document.getElementById("rating-input").value);
  const notes = document.getElementById("notes-input").value;

  const newMatch = {
    user: "Lara",
    game: game,
    action: "registrou uma nova partida",
    result: winner,
    rating: rating,
    notes: `Jogadores: ${players}. ${notes}`
  };

  matches.unshift(newMatch);

  renderFeed();
  renderProfile();
  matchForm.reset();

  alert("Partida registrada com sucesso!");
  showSection("home");
});

function renderProfile() {
  totalPartidas.textContent = matches.length;
  totalReviews.textContent = games.reduce((total, game) => {
    return total + game.reviews.length;
  }, 0);

  profileGames.innerHTML = "";

  matches.slice(0, 3).forEach(match => {
    const gameInfo = findGameByName(match.game);

    const card = document.createElement("article");
    card.classList.add("card", "feed-card");

    card.innerHTML = `
      <img 
        src="${gameInfo ? gameInfo.image : 'img/games/catan.jpg'}" 
        alt="Capa do jogo ${match.game}" 
        class="feed-image"
      >

      <div class="feed-content">
        <h3>${match.game}</h3>
        <p>${match.result}</p>
        <p>${match.notes}</p>
        <div class="rating">${createStars(match.rating)}</div>
      </div>
    `;

    profileGames.appendChild(card);
  });

  profileReviews.innerHTML = "";

  games.slice(0, 3).forEach(game => {
    const card = document.createElement("article");
    card.classList.add("card", "feed-card");

    card.innerHTML = `
      <img 
        src="${game.image}" 
        alt="Capa do jogo ${game.name}" 
        class="feed-image"
      >

      <div class="feed-content">
        <h3>${game.name}</h3>
        <p>${game.reviews[0]}</p>
        <div class="rating">★ ${game.rating}</div>
      </div>
    `;

    profileReviews.appendChild(card);
  });
}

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

function initializeApp() {
  renderFeed();
  renderGames();
  renderGameOptions();
  renderProfile();
}

initializeApp();