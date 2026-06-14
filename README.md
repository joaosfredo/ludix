# Ludix

Ludix é uma rede social voltada para jogadores de jogos de tabuleiro, onde usuários podem registrar partidas, avaliar jogos, escrever reviews e acompanhar a atividade de outros jogadores.

## Integrantes

- João Victor Sfredo de Castro
- Lara Santos Rossetti

## Descrição

A proposta do Ludix é transformar o hábito de jogar jogos de tabuleiro em uma experiência social, organizada e compartilhável. A aplicação permite que usuários criem conta, façam login, registrem partidas, escrevam reviews, consultem uma biblioteca de jogos e acompanhem o feed da comunidade.

## Funcionalidades implementadas

- Cadastro de usuários
- Login de usuários
- Senhas armazenadas com criptografia de via única usando bcrypt
- Feed com partidas e reviews da comunidade
- Biblioteca de jogos
- Filtros por nome, quantidade de jogadores e duração
- Detalhes dos jogos
- Registro de partidas por usuários autenticados
- Criação de reviews por usuários autenticados
- Perfil do usuário com partidas, reviews e estatísticas
- API REST com Node.js e Express
- Banco de dados SQLite
- Layout responsivo

## Tecnologias utilizadas

- HTML
- CSS
- JavaScript
- Node.js
- Express
- SQLite
- bcryptjs
- jsonwebtoken

## Como executar localmente

Instale as dependências:

```bash
npm install