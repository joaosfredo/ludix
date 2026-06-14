const express = require("express");
const path = require("path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const sqlite3 = require("sqlite3");
const { open } = require("sqlite");

const app = express();

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || "segredo-local-ludix";

let db;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

async function initDatabase() {
  db = await open({
    filename: path.join(__dirname, "ludix.sqlite"),
    driver: sqlite3.Database
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      bio TEXT DEFAULT '',
      avatar_initials TEXT DEFAULT '',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS games (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      players INTEGER NOT NULL,
      duration INTEGER NOT NULL,
      rating REAL DEFAULT 0,
      image TEXT NOT NULL,
      description TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS matches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      game_id INTEGER NOT NULL,
      players TEXT NOT NULL,
      result TEXT NOT NULL,
      rating INTEGER NOT NULL,
      notes TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (game_id) REFERENCES games(id)
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      game_id INTEGER NOT NULL,
      rating INTEGER NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (game_id) REFERENCES games(id)
    );
  `);

  await seedDatabase();
}

async function seedDatabase() {
  const gamesCount = await db.get("SELECT COUNT(*) AS total FROM games");

  if (gamesCount.total === 0) {
    const games = [
      ["Catan", "Estratégia", 4, 90, 4.7, "/img/games/catan.jpg", "Um clássico jogo de negociação, construção de rotas e disputa por recursos."],
      ["Ticket to Ride", "Família", 5, 60, 4.5, "/img/games/ticket-to-ride.jpg", "Jogo de construção de rotas ferroviárias simples, competitivo e muito divertido."],
      ["Azul", "Abstrato", 4, 45, 4.8, "/img/games/azul.jpeg", "Um jogo visualmente bonito de padrões, peças coloridas e decisões táticas."],
      ["Dixit", "Criativo", 6, 30, 4.3, "/img/games/dixit.jpg", "Jogo de imaginação, interpretação de imagens e criatividade."],
      ["Pandemic", "Cooperativo", 4, 60, 4.6, "/img/games/pandemic.jpeg", "Jogo cooperativo em que os jogadores precisam salvar o mundo de doenças globais."],
      ["Carcassonne", "Estratégia leve", 5, 45, 4.4, "/img/games/carcassonne.jpg", "Jogo de colocação de peças para construir cidades, estradas e campos."]
    ];

    for (const game of games) {
      await db.run(
        `INSERT INTO games 
        (name, category, players, duration, rating, image, description) 
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        game
      );
    }
  }

  const usersCount = await db.get("SELECT COUNT(*) AS total FROM users");

  if (usersCount.total === 0) {
    const passwordHash = await bcrypt.hash("123456", 10);

    await db.run(
      `INSERT INTO users (name, username, email, password_hash, bio, avatar_initials)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        "João Victor Sfredo de Castro",
        "joao.joga",
        "joao@ludix.com",
        passwordHash,
        "Entusiasta de jogos estratégicos e partidas competitivas.",
        "JS"
      ]
    );

    await db.run(
      `INSERT INTO users (name, username, email, password_hash, bio, avatar_initials)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        "Lara Santos Rossetti",
        "lara.joga",
        "lara@ludix.com",
        passwordHash,
        "Gosta de jogos criativos, party games e noites de tabuleiro com amigos.",
        "LR"
      ]
    );

    await db.run(
      `INSERT INTO users (name, username, email, password_hash, bio, avatar_initials)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        "Ana Clara",
        "ana.board",
        "ana@ludix.com",
        passwordHash,
        "Jogadora casual e fã de jogos cooperativos.",
        "AC"
      ]
    );
  }

  const matchesCount = await db.get("SELECT COUNT(*) AS total FROM matches");

  if (matchesCount.total === 0) {
    await db.run(
      `INSERT INTO matches (user_id, game_id, players, result, rating, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [1, 1, "João, Lara, Ana", "João venceu com 10 pontos.", 5, "Partida muito disputada, com bastante negociação por madeira e tijolo."]
    );

    await db.run(
      `INSERT INTO matches (user_id, game_id, players, result, rating, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [2, 3, "Lara, João", "Lara venceu a partida.", 5, "Jogo lindo, rápido e muito estratégico."]
    );

    await db.run(
      `INSERT INTO matches (user_id, game_id, players, result, rating, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [3, 4, "Ana, João, Lara", "Review publicada após a partida.", 4, "Muito divertido para jogar em grupo. As cartas geram interpretações engraçadas."]
    );
  }

  const reviewsCount = await db.get("SELECT COUNT(*) AS total FROM reviews");

  if (reviewsCount.total === 0) {
    await db.run(
      `INSERT INTO reviews (user_id, game_id, rating, content)
       VALUES (?, ?, ?, ?)`,
      [1, 1, 5, "Ótimo para jogar com amigos. A negociação deixa cada partida diferente."]
    );

    await db.run(
      `INSERT INTO reviews (user_id, game_id, rating, content)
       VALUES (?, ?, ?, ?)`,
      [2, 3, 5, "Azul é bonito, elegante e tem bastante profundidade mesmo sendo simples de aprender."]
    );

    await db.run(
      `INSERT INTO reviews (user_id, game_id, rating, content)
       VALUES (?, ?, ?, ?)`,
      [3, 4, 4, "Dixit é perfeito para grupos grandes e momentos mais descontraídos."]
    );
  }
}

function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      name: user.name
    },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: "Usuário não autenticado." });
  }

  const [, token] = authHeader.split(" ");

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ message: "Token inválido ou expirado." });
  }
}

// AUTH

app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, username, email, password } = req.body;

    if (!name || !username || !email || !password) {
      return res.status(400).json({ message: "Preencha todos os campos." });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "A senha deve ter pelo menos 6 caracteres." });
    }

    const existingUser = await db.get(
      "SELECT * FROM users WHERE email = ? OR username = ?",
      [email, username]
    );

    if (existingUser) {
      return res.status(400).json({ message: "E-mail ou usuário já cadastrado." });
    }

    const initials = name
      .split(" ")
      .slice(0, 2)
      .map(part => part.charAt(0).toUpperCase())
      .join("");

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await db.run(
      `INSERT INTO users (name, username, email, password_hash, bio, avatar_initials)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        name,
        username,
        email,
        passwordHash,
        "Novo jogador na comunidade Ludix.",
        initials
      ]
    );

    const user = await db.get(
      "SELECT id, name, username, email, bio, avatar_initials FROM users WHERE id = ?",
      [result.lastID]
    );

    const token = generateToken(user);

    return res.status(201).json({ user, token });
  } catch (error) {
    return res.status(500).json({ message: "Erro ao cadastrar usuário." });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { login, password } = req.body;

    if (!login || !password) {
      return res.status(400).json({ message: "Informe usuário/e-mail e senha." });
    }

    const user = await db.get(
      "SELECT * FROM users WHERE email = ? OR username = ?",
      [login, login]
    );

    if (!user) {
      return res.status(400).json({ message: "Usuário não encontrado." });
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatches) {
      return res.status(400).json({ message: "Senha incorreta." });
    }

    const safeUser = {
      id: user.id,
      name: user.name,
      username: user.username,
      email: user.email,
      bio: user.bio,
      avatar_initials: user.avatar_initials
    };

    const token = generateToken(safeUser);

    return res.json({ user: safeUser, token });
  } catch {
    return res.status(500).json({ message: "Erro ao fazer login." });
  }
});

app.get("/api/me", authMiddleware, async (req, res) => {
  const user = await db.get(
    "SELECT id, name, username, email, bio, avatar_initials FROM users WHERE id = ?",
    [req.user.id]
  );

  return res.json(user);
});

// GAMES

app.get("/api/games", async (req, res) => {
  const { search = "", players = "", duration = "" } = req.query;

  let query = "SELECT * FROM games WHERE name LIKE ?";
  const params = [`%${search}%`];

  if (players) {
    query += " AND players <= ?";
    params.push(Number(players));
  }

  if (duration) {
    query += " AND duration <= ?";
    params.push(Number(duration));
  }

  query += " ORDER BY name ASC";

  const games = await db.all(query, params);

  return res.json(games);
});

app.get("/api/games/:id", async (req, res) => {
  const game = await db.get("SELECT * FROM games WHERE id = ?", [req.params.id]);

  if (!game) {
    return res.status(404).json({ message: "Jogo não encontrado." });
  }

  const reviews = await db.all(
    `SELECT 
      reviews.id,
      reviews.rating,
      reviews.content,
      reviews.created_at,
      users.name AS user_name,
      users.username AS username,
      users.id AS user_id
     FROM reviews
     JOIN users ON users.id = reviews.user_id
     WHERE reviews.game_id = ?
     ORDER BY reviews.created_at DESC`,
    [req.params.id]
  );

  const matches = await db.all(
    `SELECT 
      matches.id,
      matches.players,
      matches.result,
      matches.rating,
      matches.notes,
      matches.created_at,
      users.name AS user_name,
      users.username AS username,
      users.id AS user_id
     FROM matches
     JOIN users ON users.id = matches.user_id
     WHERE matches.game_id = ?
     ORDER BY matches.created_at DESC`,
    [req.params.id]
  );

  return res.json({
    ...game,
    reviews,
    matches
  });
});

// FEED

app.get("/api/feed", async (req, res) => {
  const matches = await db.all(`
    SELECT
      matches.id,
      'match' AS type,
      matches.rating,
      matches.result,
      matches.notes,
      matches.created_at,
      users.id AS user_id,
      users.name AS user_name,
      users.username,
      games.id AS game_id,
      games.name AS game_name,
      games.image AS game_image
    FROM matches
    JOIN users ON users.id = matches.user_id
    JOIN games ON games.id = matches.game_id
  `);

  const reviews = await db.all(`
    SELECT
      reviews.id,
      'review' AS type,
      reviews.rating,
      'Review publicada' AS result,
      reviews.content AS notes,
      reviews.created_at,
      users.id AS user_id,
      users.name AS user_name,
      users.username,
      games.id AS game_id,
      games.name AS game_name,
      games.image AS game_image
    FROM reviews
    JOIN users ON users.id = reviews.user_id
    JOIN games ON games.id = reviews.game_id
  `);

  const feed = [...matches, ...reviews].sort((a, b) => {
    return new Date(b.created_at) - new Date(a.created_at);
  });

  return res.json(feed);
});

// MATCHES

app.post("/api/matches", authMiddleware, async (req, res) => {
  const { gameId, players, result, rating, notes } = req.body;

  if (!gameId || !players || !result || !rating) {
    return res.status(400).json({ message: "Preencha os campos obrigatórios." });
  }

  const created = await db.run(
    `INSERT INTO matches (user_id, game_id, players, result, rating, notes)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [req.user.id, gameId, players, result, Number(rating), notes || ""]
  );

  const match = await db.get("SELECT * FROM matches WHERE id = ?", [created.lastID]);

  return res.status(201).json(match);
});

app.delete("/api/matches/:id", authMiddleware, async (req, res) => {
  const match = await db.get("SELECT * FROM matches WHERE id = ?", [req.params.id]);

  if (!match) {
    return res.status(404).json({ message: "Partida não encontrada." });
  }

  if (match.user_id !== req.user.id) {
    return res.status(403).json({ message: "Você não pode excluir partidas de outro usuário." });
  }

  await db.run("DELETE FROM matches WHERE id = ?", [req.params.id]);

  return res.json({ message: "Partida excluída com sucesso." });
});

// REVIEWS

app.post("/api/reviews", authMiddleware, async (req, res) => {
  const { gameId, rating, content } = req.body;

  if (!gameId || !rating || !content) {
    return res.status(400).json({ message: "Preencha todos os campos da review." });
  }

  const created = await db.run(
    `INSERT INTO reviews (user_id, game_id, rating, content)
     VALUES (?, ?, ?, ?)`,
    [req.user.id, gameId, Number(rating), content]
  );

  const review = await db.get("SELECT * FROM reviews WHERE id = ?", [created.lastID]);

  return res.status(201).json(review);
});

app.delete("/api/reviews/:id", authMiddleware, async (req, res) => {
  const review = await db.get("SELECT * FROM reviews WHERE id = ?", [req.params.id]);

  if (!review) {
    return res.status(404).json({ message: "Review não encontrada." });
  }

  if (review.user_id !== req.user.id) {
    return res.status(403).json({ message: "Você não pode excluir reviews de outro usuário." });
  }

  await db.run("DELETE FROM reviews WHERE id = ?", [req.params.id]);

  return res.json({ message: "Review excluída com sucesso." });
});

// USERS

app.get("/api/users/:username", async (req, res) => {
  const user = await db.get(
    "SELECT id, name, username, email, bio, avatar_initials, created_at FROM users WHERE username = ?",
    [req.params.username]
  );

  if (!user) {
    return res.status(404).json({ message: "Usuário não encontrado." });
  }

  const matches = await db.all(
    `SELECT
      matches.id,
      matches.players,
      matches.result,
      matches.rating,
      matches.notes,
      matches.created_at,
      games.name AS game_name,
      games.image AS game_image,
      games.category AS game_category
     FROM matches
     JOIN games ON games.id = matches.game_id
     WHERE matches.user_id = ?
     ORDER BY matches.created_at DESC`,
    [user.id]
  );

  const reviews = await db.all(
    `SELECT
      reviews.id,
      reviews.rating,
      reviews.content,
      reviews.created_at,
      games.name AS game_name,
      games.image AS game_image,
      games.category AS game_category
     FROM reviews
     JOIN games ON games.id = reviews.game_id
     WHERE reviews.user_id = ?
     ORDER BY reviews.created_at DESC`,
    [user.id]
  );

  return res.json({
    user,
    matches,
    reviews,
    stats: {
      totalMatches: matches.length,
      totalReviews: reviews.length,
      favoriteCategory: matches[0]?.game_category || "Estratégia",
      mostPlayedGame: matches[0]?.game_name || "Catan"
    }
  });
});

// FRONT-END ESTÁTICO

app.use(express.static(path.join(__dirname)));

initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Ludix rodando em http://localhost:${PORT}`);
  });
});